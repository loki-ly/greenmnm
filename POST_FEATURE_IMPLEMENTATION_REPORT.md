# Post Feature Implementation Report
**Generated:** April 28, 2026  
**Scope:** Implement social feed feature using GetStream.io Activity Feeds API  
**Target Audience:** AI code generation and implementation

---

## 📋 EXECUTIVE SUMMARY

Implement a **social feed feature** allowing investors and designers to create and share posts with pictures and captions. All users can view the feed, like, and comment on posts. Only investors and designers can rate posts. The feature integrates with GetStream.io for real-time feed updates and uses MongoDB for post storage.

---

## 🎯 FEATURE SPECIFICATIONS

### User Permissions
- **All Users (Consumers, Investors, Designers):**
  - View all posts in the feed
  - Like/unlike posts
  - Comment on posts
  - View average ratings

- **Investors & Designers Only:**
  - Create posts (with picture optional + caption)
  - Rate posts (1-5 star scale)
  - Edit/delete their own posts
  - Delete their own comments

### Feed Behavior
- **Sorting:** Most recent posts first (newest at top)
- **Visibility:** All posts visible to all users
- **Comments:** Flat structure (no nested reply threads)
- **Pagination:** Implement pagination (suggest 10-20 posts per page)

### Content Limits & Specs
- **Caption:** Max 500 characters
- **Picture:** Max 10MB, any common image format (JPEG, PNG, WebP, GIF)
- **Optional Picture:** Posts can be created without pictures
- **Rating Scale:** 1-5 stars (numeric)
- **Notifications:** Notify users when someone likes/comments/rates their post

---

## 🏗️ ARCHITECTURE OVERVIEW

### Database Models Required

#### 1. Post Model (`backend/models/postModel.js`)
```
PostSchema:
  - _id: MongoDB ObjectId (auto)
  - authorId: ObjectId (ref: User, required)
  - authorName: String (denormalized for display)
  - authorRole: String (enum: investor, designer)
  - caption: String (max 500 chars, required)
  - pictureUrl: String (optional, S3 URL or local path)
  - pictureMetadata: Object (optional)
    - fileName: String
    - fileSize: Number
    - uploadedAt: Date
  - likes: Array of ObjectId (user IDs who liked)
  - likeCount: Number (denormalized for quick access)
  - comments: Array (see Comment Schema below)
  - commentCount: Number (denormalized)
  - ratings: Array (see Rating Schema below)
  - averageRating: Number (cached, 0-5)
  - ratingCount: Number (denormalized)
  - getStreamActivityId: String (ref to GetStream activity)
  - createdAt: Date (auto)
  - updatedAt: Date (auto)
  - deletedAt: Date (soft delete, optional)

RatingSchema (sub-document):
  - userId: ObjectId (ref: User, required)
  - userName: String (denormalized)
  - userRole: String
  - rating: Number (1-5)
  - createdAt: Date

CommentSchema (sub-document):
  - _id: ObjectId (auto)
  - userId: ObjectId (ref: User, required)
  - userName: String (denormalized)
  - userRole: String
  - text: String (required)
  - createdAt: Date
  - updatedAt: Date

Indexes:
  - { createdAt: -1 } (for sorting by newest)
  - { authorId: 1 } (for fetching user's posts)
  - { likes: 1 } (for finding posts liked by user)
```

#### 2. Notification Model (`backend/models/notificationModel.js`) - OPTIONAL BUT RECOMMENDED
```
NotificationSchema:
  - _id: MongoDB ObjectId
  - recipientId: ObjectId (ref: User, who receives notification)
  - senderId: ObjectId (ref: User, who triggered it)
  - postId: ObjectId (ref: Post)
  - type: String (enum: like, comment, rate)
  - message: String
  - read: Boolean (default: false)
  - createdAt: Date

Indexes:
  - { recipientId: 1, read: 1 } (for fetching unread notifications)
```

---

## 🔌 API ENDPOINTS REQUIRED

### Post Management Endpoints

#### 1. Create Post
```
POST /api/posts
Authentication: Required (JWT)
Authorization: Investors & Designers only

Request Body:
{
  "caption": "String (required, max 500 chars)",
  "picture": "File (optional, multipart/form-data)"
}

Response (201):
{
  "post": {
    "_id": "ObjectId",
    "authorId": "UserId",
    "authorName": "String",
    "authorRole": "String",
    "caption": "String",
    "pictureUrl": "String or null",
    "likes": [],
    "likeCount": 0,
    "comments": [],
    "commentCount": 0,
    "ratings": [],
    "averageRating": 0,
    "ratingCount": 0,
    "createdAt": "ISO Date"
  }
}

Errors:
- 400: Invalid caption length
- 400: Invalid picture file
- 413: Picture exceeds 10MB
- 403: Forbidden - role must be investor or designer
```

#### 2. Get Feed (Paginated)
```
GET /api/posts/feed?page=1&limit=10
Authentication: Not required
Authorization: All users

Query Params:
- page: Number (default: 1)
- limit: Number (default: 10, max: 50)

Response (200):
{
  "posts": [
    {
      "_id": "ObjectId",
      "authorId": "UserId",
      "authorName": "String",
      "authorRole": "String",
      "caption": "String",
      "pictureUrl": "String or null",
      "likes": [],
      "likeCount": Number,
      "comments": [
        {
          "_id": "CommentId",
          "userId": "UserId",
          "userName": "String",
          "userRole": "String",
          "text": "String",
          "createdAt": "ISO Date"
        }
      ],
      "commentCount": Number,
      "ratings": [],
      "averageRating": Number,
      "ratingCount": Number,
      "createdAt": "ISO Date"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```

#### 3. Get Single Post
```
GET /api/posts/:postId
Authentication: Not required
Authorization: All users

Response (200):
{
  "post": { ...full post object... }
}

Errors:
- 404: Post not found
```

#### 4. Update Post
```
PUT /api/posts/:postId
Authentication: Required (JWT)
Authorization: Post author only

Request Body:
{
  "caption": "String (optional, max 500 chars)"
}

Response (200):
{
  "post": { ...updated post object... }
}

Errors:
- 403: Forbidden - not post author
- 404: Post not found
- 400: Invalid caption
```

#### 5. Delete Post
```
DELETE /api/posts/:postId
Authentication: Required (JWT)
Authorization: Post author or admin

Response (204): No content

Errors:
- 403: Forbidden
- 404: Post not found
```

#### 6. Get User's Posts
```
GET /api/posts/user/:userId?page=1&limit=10
Authentication: Not required
Authorization: All users

Response (200):
{
  "posts": [ ...array of posts by user... ],
  "pagination": { ...pagination info... },
  "userInfo": {
    "userId": "String",
    "userName": "String",
    "userRole": "String"
  }
}
```

---

### Like/Unlike Endpoints

#### 7. Like Post
```
POST /api/posts/:postId/like
Authentication: Required (JWT)
Authorization: All authenticated users

Request Body: {} (empty)

Response (200):
{
  "success": true,
  "likeCount": Number,
  "liked": true
}

Errors:
- 404: Post not found
```

#### 8. Unlike Post
```
DELETE /api/posts/:postId/like
Authentication: Required (JWT)
Authorization: All authenticated users

Response (200):
{
  "success": true,
  "likeCount": Number,
  "liked": false
}

Errors:
- 404: Post not found
- 400: User hasn't liked this post
```

---

### Comment Endpoints

#### 9. Add Comment
```
POST /api/posts/:postId/comments
Authentication: Required (JWT)
Authorization: All authenticated users

Request Body:
{
  "text": "String (required, max 500 chars)"
}

Response (201):
{
  "comment": {
    "_id": "CommentId",
    "userId": "UserId",
    "userName": "String",
    "userRole": "String",
    "text": "String",
    "createdAt": "ISO Date"
  },
  "commentCount": Number
}

Errors:
- 404: Post not found
- 400: Invalid comment text
```

#### 10. Delete Comment
```
DELETE /api/posts/:postId/comments/:commentId
Authentication: Required (JWT)
Authorization: Comment author or admin

Response (204): No content

Errors:
- 404: Post or comment not found
- 403: Forbidden
```

---

### Rating Endpoints

#### 11. Rate Post
```
POST /api/posts/:postId/rate
Authentication: Required (JWT)
Authorization: Investors & Designers only

Request Body:
{
  "rating": Number (required, 1-5)
}

Response (200):
{
  "success": true,
  "averageRating": Number,
  "ratingCount": Number,
  "userRating": Number
}

Errors:
- 404: Post not found
- 403: Forbidden - only investors/designers can rate
- 400: Invalid rating (not 1-5)
```

#### 12. Get Post Ratings
```
GET /api/posts/:postId/ratings
Authentication: Not required
Authorization: All users

Response (200):
{
  "ratings": [
    {
      "userId": "UserId",
      "userName": "String",
      "userRole": "String",
      "rating": Number,
      "createdAt": "ISO Date"
    }
  ],
  "averageRating": Number,
  "ratingCount": Number
}

Errors:
- 404: Post not found
```

---

### Notification Endpoints (Optional)

#### 13. Get User Notifications
```
GET /api/notifications?read=false&page=1&limit=20
Authentication: Required (JWT)
Authorization: Own notifications only

Query Params:
- read: Boolean (filter by read status, optional)
- page: Number (default: 1)
- limit: Number (default: 20)

Response (200):
{
  "notifications": [
    {
      "_id": "NotificationId",
      "type": "like|comment|rate",
      "senderId": "UserId",
      "senderName": "String",
      "postId": "PostId",
      "message": "String",
      "read": Boolean,
      "createdAt": "ISO Date"
    }
  ],
  "unreadCount": Number,
  "pagination": { ...pagination info... }
}
```

#### 14. Mark Notification as Read
```
PUT /api/notifications/:notificationId/read
Authentication: Required (JWT)
Authorization: Notification recipient only

Response (200):
{
  "success": true
}
```

---

## 🚀 BACKEND IMPLEMENTATION CHECKLIST

### Phase 1: Database & Models
- [ ] Create `backend/models/postModel.js` with all schemas and indexes
- [ ] Create `backend/models/notificationModel.js` (optional but recommended)
- [ ] Add proper indexes for performance

### Phase 2: Service Layer
- [ ] Create `backend/services/postService.js` with methods:
  - `createPost(authorId, caption, pictureUrl)`
  - `getFeed(page, limit)`
  - `getUserPosts(userId, page, limit)`
  - `getPostById(postId)`
  - `updatePost(postId, userId, caption)`
  - `deletePost(postId, userId)`
  - `likePost(postId, userId)`
  - `unlikePost(postId, userId)`
  - `addComment(postId, userId, userName, userRole, text)`
  - `deleteComment(postId, commentId, userId)`
  - `ratePost(postId, userId, rating)`
  - `getPostRatings(postId)`
  - `calculateAverageRating(ratings)`
  - `isPostAuthor(postId, userId)`
  - `isCommentAuthor(postId, commentId, userId)`

- [ ] Create `backend/services/notificationService.js` with methods:
  - `createNotification(recipientId, senderId, postId, type, message)`
  - `getUserNotifications(userId, page, limit, read)`
  - `markAsRead(notificationId, userId)`
  - `getUnreadCount(userId)`

### Phase 3: Validators
- [ ] Add to `backend/src/validators/schema.js`:
  - `createPostSchema` - validate caption (required, max 500)
  - `updatePostSchema` - validate caption
  - `addCommentSchema` - validate comment text
  - `ratePostSchema` - validate rating (1-5)

### Phase 4: Controllers
- [ ] Create `backend/controllers/postController.js` with handlers:
  - `createPost` - handle file upload to S3 or local storage
  - `getFeed` - with pagination
  - `getUserPosts` - with pagination
  - `getPost` - fetch single post
  - `updatePost` - update caption, validate author
  - `deletePost` - soft or hard delete, validate author
  - `likePost` - add user to likes array
  - `unlikePost` - remove user from likes array
  - `addComment` - add comment to post
  - `deleteComment` - remove comment, validate author
  - `ratePost` - add/update rating, validate role (investor/designer)
  - `getRatings` - fetch all ratings for post

- [ ] Create `backend/controllers/notificationController.js` with handlers:
  - `getNotifications`
  - `markAsRead`

### Phase 5: Routes
- [ ] Create `backend/routes/postRoutes.js` with:
  ```
  POST   /api/posts                    (create post - investors/designers)
  GET    /api/posts/feed              (get feed - all users)
  GET    /api/posts/user/:userId      (get user posts - all users)
  GET    /api/posts/:postId           (get single post - all users)
  PUT    /api/posts/:postId           (update post - author only)
  DELETE /api/posts/:postId           (delete post - author/admin)
  POST   /api/posts/:postId/like      (like post - all users)
  DELETE /api/posts/:postId/like      (unlike post - all users)
  POST   /api/posts/:postId/comments  (add comment - all users)
  DELETE /api/posts/:postId/comments/:commentId (delete comment)
  POST   /api/posts/:postId/rate      (rate post - investors/designers)
  GET    /api/posts/:postId/ratings   (get ratings - all users)
  ```

- [ ] Create `backend/routes/notificationRoutes.js` with:
  ```
  GET /api/notifications              (get notifications - authenticated)
  PUT /api/notifications/:id/read     (mark as read - authenticated)
  ```

- [ ] Update `backend/routes/index.js` to mount post and notification routes

### Phase 6: File Upload Handler
- [ ] Implement file upload middleware in `backend/middlewares/uploadFile.js`:
  - Use `multer` (already in package.json)
  - Validate file type (JPEG, PNG, WebP, GIF)
  - Validate file size (max 10MB)
  - Upload to S3 or save locally to `backend/uploads/posts/`
  - Return uploaded file metadata and URL

### Phase 7: GetStream Integration
- [ ] Update `backend/src/config/getstream.js` to add Activity Feeds methods:
  - `createActivity(userId, postId, caption, pictureUrl)` - Create activity in GetStream
  - `addActivityReaction(activityId, userId, type)` - Add like/comment/rate reaction
  - `removeActivityReaction(reactionId)` - Remove reaction
  - `getFeed(userId, page, limit)` - Get user's personalized feed
  - `getActivityFeed(page, limit)` - Get global activity feed (recommended approach)

- [ ] OR use MongoDB with real-time WebSocket updates instead of GetStream Activity Feeds (simpler)

### Phase 8: Error Handling
- [ ] Add error classes for:
  - `PostNotFoundError`
  - `UnauthorizedError`
  - `ValidationError`
  - `FileUploadError`
- [ ] Update `backend/middlewares/errorHandler.js` to handle these errors

---

## 💻 FRONTEND IMPLEMENTATION CHECKLIST

### Phase 1: Components
- [ ] Create `frontend/components/PostCard.js`:
  - Display post author info (name, role)
  - Display picture (if exists) with responsive sizing
  - Display caption (max 500 chars, show full on click)
  - Display like count with like button (toggle on/off)
  - Display comment count with expand button
  - Display average rating (if post was rated)
  - Display created date

- [ ] Create `frontend/components/CommentSection.js`:
  - Display list of comments in chronological order
  - Show comment author, text, date
  - Show delete button for own comments
  - Input field to add new comment
  - Character count for new comments (max 500)

- [ ] Create `frontend/components/RatingSection.js`:
  - Display star rating (1-5 stars)
  - Show average rating and count
  - Show rating button only for investors/designers
  - Allow updating rating after first submission
  - Show user's current rating highlighted

- [ ] Create `frontend/components/PostForm.js` (for creating posts):
  - Text input for caption (max 500 chars, live counter)
  - File input for picture (optional, with preview)
  - Validation feedback
  - Submit button (disabled while uploading)
  - Upload progress indicator
  - Only visible to investors/designers

- [ ] Create `frontend/components/FeedList.js`:
  - Display list of posts
  - Pagination controls (previous/next/page numbers)
  - Loading state
  - Empty state if no posts

### Phase 2: Pages
- [ ] Create `frontend/pages/feeds/index.js` (main feeds page):
  - Show header "Community Feed" or "Posts"
  - Show post creation form (if user is investor/designer)
  - Show feed with pagination
  - Show current user info at top
  - Responsive layout

- [ ] Create `frontend/pages/feeds/[userId].js` (user profile posts):
  - Show user's posts only
  - Show user info (name, role)
  - Show pagination
  - Link back to main feed

### Phase 3: Utilities
- [ ] Create `frontend/utils/post.js` (API client for posts):
  - `createPost(caption, file)` - POST with multipart/form-data
  - `getFeed(page, limit)` - GET paginated feed
  - `getUserPosts(userId, page, limit)` - GET user posts
  - `getPost(postId)` - GET single post
  - `updatePost(postId, caption)` - PUT
  - `deletePost(postId)` - DELETE
  - `likePost(postId)` - POST like
  - `unlikePost(postId)` - DELETE like
  - `addComment(postId, text)` - POST comment
  - `deleteComment(postId, commentId)` - DELETE comment
  - `ratePost(postId, rating)` - POST rating
  - `getRatings(postId)` - GET ratings

- [ ] Create `frontend/utils/notification.js` (API client for notifications):
  - `getNotifications(page, limit, read)` - GET
  - `markAsRead(notificationId)` - PUT
  - `getUnreadCount()` - GET

### Phase 4: Custom Hooks
- [ ] Create `frontend/hooks/usePost.js`:
  - `useFeed(page, limit)` - Manage feed state/loading/errors
  - `useUserPosts(userId, page, limit)` - Get user's posts
  - `useCreatePost()` - Handle post creation with upload
  - `useLikePost(postId)` - Toggle like state
  - `useAddComment(postId)` - Add comment logic
  - `useRatePost(postId)` - Submit rating
  - `usePostNotifications()` - Get user notifications

### Phase 5: Navigation & Integration
- [ ] Update `frontend/components/Header.js`:
  - Add "Feed" or "Community" link (visible to all users)
  - Add notification bell icon with unread count (if authenticated)

- [ ] Update `frontend/pages/index.js` (home page):
  - Add button "View Community Feed" or "Browse Posts"
  - Link to `/feeds`

- [ ] Update `frontend/components/Layout.js`:
  - Add navigation link to feeds page

### Phase 6: Styling
- [ ] Add CSS classes to `frontend/styles/globals.css` for:
  - Post card layout
  - Like button with hover states
  - Comment section styling
  - Rating stars
  - Form inputs and buttons
  - Loading spinners
  - Pagination controls

- [ ] Use Tailwind CSS (already in project) for responsive design

---

## 🔐 Authorization & Security Checklist

### Backend Authorization
- [ ] Only investors/designers can create posts:
  ```javascript
  authorize('investor', 'designer')
  ```

- [ ] Only post author can edit/delete posts:
  ```javascript
  if (post.authorId.toString() !== req.user.id) return 403
  ```

- [ ] Only comment author can delete comments:
  ```javascript
  if (comment.userId.toString() !== req.user.id) return 403
  ```

- [ ] Only investors/designers can rate posts:
  ```javascript
  authorize('investor', 'designer')
  ```

- [ ] All authenticated users can like/comment

### Frontend Authorization
- [ ] Hide post creation form from consumers (role check)
- [ ] Hide edit/delete buttons from non-authors
- [ ] Hide rate button from consumers
- [ ] Show/hide options based on `req.user.role`

### File Upload Security
- [ ] Validate file type (whitelist: JPEG, PNG, WebP, GIF)
- [ ] Validate file size (max 10MB)
- [ ] Rename uploaded files to prevent conflicts
- [ ] Store in secure location (S3 or `backend/uploads/posts/`)
- [ ] Sanitize file names
- [ ] Consider virus scanning for production

---

## 🔄 GetStream Integration Strategy

### Option 1: Activity Feeds (Recommended for this use case)
GetStream Activity Feeds provides:
- Real-time feed updates
- Flat feed (perfect for this feature)
- Aggregation capabilities
- Like/comment/rate reactions

**Implementation:**
```javascript
// When post is created
await streamClient.activity.create({
  actor: userId,
  verb: 'post',
  object: postId,
  target: 'feeds:global', // Or 'feeds:investor' for investor-only feed
  data: {
    caption: post.caption,
    pictureUrl: post.pictureUrl,
    authorName: post.authorName
  }
});

// When user likes
await streamClient.reaction.add(
  'like',
  activityId,
  { userId: userId }
);

// When user comments
await streamClient.reaction.add(
  'comment',
  activityId,
  { userId: userId, text: commentText }
);

// Get feed
const feed = streamClient.feed('flat', userId);
const response = await feed.get({ limit: 10, offset: 0 });
```

### Option 2: Chat Channels (Simple approach)
Use a special GetStream channel called `global_feed` where all posts are sent as messages. (Similar to current chat implementation)

### Option 3: Pure MongoDB with WebSocket
Skip GetStream Activity Feeds, use MongoDB for persistence, and implement WebSocket notifications using Express/Socket.io for real-time updates.

**Recommendation:** Use **Option 1 (Activity Feeds)** as it aligns with existing GetStream setup and provides scalable real-time features.

---

## 📊 Data Flow Diagrams

### Post Creation Flow
```
1. User clicks "Create Post" button
2. Frontend shows PostForm with caption + picture inputs
3. User enters caption and selects picture
4. User clicks Submit
5. Frontend validates (caption length, file size)
6. Frontend uploads to backend with multipart/form-data
7. Backend middleware validates file
8. Backend uploads file to S3 or local storage
9. Backend creates Post document in MongoDB
10. Backend creates Activity in GetStream
11. Backend returns post object to frontend
12. Frontend adds post to top of feed
13. All other users see post in real-time via GetStream subscription
```

### Like Flow
```
1. User clicks Like button on post
2. Frontend sends POST /api/posts/:postId/like
3. Backend adds userId to post.likes array
4. Backend updates likeCount field
5. Backend adds reaction to GetStream activity
6. Backend returns updated like count
7. Frontend updates like button state (highlights it)
8. Frontend updates like count display
9. Notification sent to post author (optional)
```

### Comment Flow
```
1. User clicks "Add Comment" in CommentSection
2. User types comment text (max 500 chars)
3. User clicks Submit
4. Frontend sends POST /api/posts/:postId/comments
5. Backend validates comment text
6. Backend adds comment to post.comments array
7. Backend increments commentCount
8. Backend creates comment sub-document with metadata
9. Backend returns new comment object
10. Frontend appends comment to comment list
11. Notification sent to post author (optional)
```

### Rating Flow
```
1. User (investor/designer only) clicks star rating
2. Frontend shows star picker (1-5)
3. User selects rating
4. Frontend sends POST /api/posts/:postId/rate
5. Backend validates user role (investor/designer)
6. Backend checks if rating already exists for this user
7. Backend adds/updates rating in post.ratings array
8. Backend recalculates averageRating
9. Backend updates ratingCount
10. Backend returns updated average rating
11. Frontend updates rating display
12. Notification sent to post author (optional)
```

---

## 📱 User Interface Mockup

### Feeds Page Layout (Main Feed)
```
┌─────────────────────────────────────────┐
│  GreenMart Logo    Menu    [User] [🔔]  │  ← Header with notification bell
├─────────────────────────────────────────┤
│                                         │
│         🏠 Home  > 📰 Community Feed    │  ← Breadcrumb
│                                         │
├─────────────────────────────────────────┤
│                                         │
│  ┌─ New Post Form ─────────────────────┐│  ← Only for investors/designers
│  │ [👤 Your Name]                      ││
│  │ [Text: What's new? (500 max)]       ││
│  │ [📷 Upload Picture (10MB max)] [😊] ││
│  │                    [Share Post]     ││
│  └─────────────────────────────────────┘│
│                                         │
│  ┌─ Post Card #1 ──────────────────────┐│
│  │ [👤 Investor Name]  Investor        ││
│  │ 2 hours ago                         ││
│  │                                     ││
│  │  ┌──────────────────────────────┐  ││
│  │  │                              │  ││
│  │  │      [Post Picture]          │  ││
│  │  │                              │  ││
│  │  └──────────────────────────────┘  ││
│  │                                     ││
│  │  Caption: "Amazing design for..." ││
│  │                                     ││
│  │  [❤️ 23 Likes]  [💬 5 Comments]    ││
│  │  [⭐ 4.2 Rating (18 ratings)]      ││
│  │                                     ││
│  └─────────────────────────────────────┘│
│                                         │
│  ┌─ Post Card #2 ──────────────────────┐│
│  │ [👤 Designer Name]  Designer        ││
│  │ 5 hours ago                         ││
│  │                                     ││
│  │  Caption: "New product prototype"   ││
│  │  (no picture)                       ││
│  │                                     ││
│  │  [❤️ 45 Likes]  [💬 12 Comments]   ││
│  │  [⭐ 4.8 Rating (32 ratings)]      ││
│  │                                     ││
│  └─────────────────────────────────────┘│
│                                         │
│  ┌─ Pagination ─────────────────────────┐│
│  │  [← Previous]  [1] [2] [3]  [Next →] ││
│  └─────────────────────────────────────┘│
│                                         │
└─────────────────────────────────────────┘
```

### Post Card Expanded (with Comments)
```
┌────────────────────────────────────────┐
│ [👤 Designer Name]  Designer  [⋯ Menu]│
│ 3 hours ago                            │
├────────────────────────────────────────┤
│                                        │
│  ┌──────────────────────────────────┐ │
│  │                                  │ │
│  │       [Post Picture/Image]       │ │
│  │                                  │ │
│  └──────────────────────────────────┘ │
│                                        │
│ Caption: "Excited to share our new   │
│ collection with you all! Check out   │
│ the designs and let me know your..."  │
│                                        │
├────────────────────────────────────────┤
│ [❤️ 23]  [💬 Expand Comments]          │
│ [⭐ 4.2 out of 5 (18 ratings)]         │
├────────────────────────────────────────┤
│ Comments Section (if expanded):        │
│                                        │
│ Comment #1:                            │
│ [👤 John Investor]  3 hours ago       │
│ "Love this design! 👏"                 │
│ [Delete] (if own comment)              │
│                                        │
│ Comment #2:                            │
│ [👤 You]  1 hour ago                   │
│ "Thanks for the feedback!"             │
│ [Delete]                               │
│                                        │
│ ─────────────────────────────────────  │
│ [Your Name]                            │
│ [Comment input field (500 max)]        │
│ [Post Comment]                         │
│                                        │
├────────────────────────────────────────┤
│ Rating Section (if investor/designer): │
│                                        │
│ Rate this post:                        │
│ [☆ ☆ ☆ ☆ ☆] (click to rate)          │
│ Your rating: ★★★★☆ (4 stars)          │
│                                        │
├────────────────────────────────────────┤
│ All Ratings (18 total):                │
│ • John (Investor): ★★★★★               │
│ • Sarah (Designer): ★★★★☆              │
│ • Average: ★★★★☆ (4.2)                │
│                                        │
└────────────────────────────────────────┘
```

### Notification Bell (Top Right)
```
┌─────────────────────────────────────┐
│ Notifications [3 new]               │  ← Click bell icon
├─────────────────────────────────────┤
│                                     │
│ ✓ John liked your post   5m ago    │
│ ✓ Sarah commented on post 15m ago  │
│ ✓ Mike rated your post    1h ago   │
│                                     │
│              [View All]             │
│                                     │
└─────────────────────────────────────┘
```

---

## 🧪 Testing Scenarios

### Manual Testing Checklist

**Setup:**
- [ ] Create 2 test users: 1 Investor, 1 Designer, 1 Consumer
- [ ] All users registered and logged in

**Post Creation:**
- [ ] Investor can create post with caption only
- [ ] Investor can create post with caption + picture
- [ ] Designer can create post with caption only
- [ ] Designer can create post with caption + picture
- [ ] Consumer cannot access post creation form
- [ ] Picture upload validates file type (reject .exe, .pdf)
- [ ] Picture upload validates file size (reject > 10MB)
- [ ] Caption validates max 500 characters
- [ ] Invalid caption shows error message

**Feed Display:**
- [ ] All posts visible to all users (Investor, Designer, Consumer)
- [ ] Posts sorted by newest first
- [ ] Pagination works (next/previous buttons)
- [ ] Pagination shows correct page numbers
- [ ] 10 posts per page (or configured limit)

**Likes:**
- [ ] Consumer can like post (like button highlights)
- [ ] Like count increments when user likes
- [ ] Like count decrements when user unlikes
- [ ] User cannot like same post twice
- [ ] All users can see like count

**Comments:**
- [ ] Consumer can add comment to post
- [ ] Comment text validates max 500 characters
- [ ] Comment appears immediately after posting
- [ ] Comment author name and role displayed
- [ ] Comment creation date displayed
- [ ] Consumer can delete own comment (delete button shows only for own comments)
- [ ] Comments listed in chronological order

**Ratings:**
- [ ] Investor can see rating input (stars)
- [ ] Designer can see rating input (stars)
- [ ] Consumer does NOT see rating input (hidden)
- [ ] Investor can submit 1-5 star rating
- [ ] Designer can submit 1-5 star rating
- [ ] Average rating displays correctly
- [ ] Rating count displays correctly
- [ ] User can update their rating (replace old rating)
- [ ] Updated rating recalculates average

**Edit/Delete:**
- [ ] Post author can edit caption
- [ ] Post author can delete post
- [ ] Non-author cannot edit post
- [ ] Non-author cannot delete post
- [ ] Post deletion removes from feed

**Notifications:**
- [ ] Post author gets notified when someone likes post
- [ ] Post author gets notified when someone comments
- [ ] Post author gets notified when someone rates post
- [ ] Notification bell shows unread count
- [ ] Clicking notification opens related post
- [ ] User can mark notification as read

**Error Handling:**
- [ ] Display error when network fails
- [ ] Display error when file upload fails
- [ ] Display error when post creation fails
- [ ] Display "Post not found" if post deleted
- [ ] Display "Unauthorized" if accessing others' edit

---

## 📦 Dependencies & Setup

### Backend Dependencies (Already installed)
- `express` - API framework
- `mongoose` - MongoDB ODM
- `multer` - File upload middleware
- `stream-chat` - GetStream SDK (can extend for Activity Feeds)
- `getstream` - GetStream Activity Feeds SDK
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT auth
- `dotenv` - Environment variables
- `ioredis` - Redis client (for caching notifications)

### Frontend Dependencies (Already installed)
- `react` - UI framework
- `next` - Framework
- `axios` - HTTP client
- `stream-chat` - GetStream client SDK

### New Dependencies to Install (if needed)
**Backend:**
```bash
npm install sharp --save  # Image optimization (optional, for thumbnails)
```

**Frontend:**
```bash
# Already covered by existing dependencies
```

---

## 🔧 Configuration Required

### Environment Variables (Add to `.env`)
```
# GetStream Activity Feeds API
GETSTREAM_API_KEY=your_key_here
GETSTREAM_API_SECRET=your_secret_here
GETSTREAM_APP_ID=your_app_id_here

# AWS S3 (if using S3 for file uploads)
AWS_ACCESS_KEY_ID=your_key_here
AWS_SECRET_ACCESS_KEY=your_secret_here
AWS_S3_BUCKET=your_bucket_name
AWS_S3_REGION=us-east-1

# File upload settings
MAX_FILE_SIZE_MB=10
ALLOWED_FILE_TYPES=jpeg,png,webp,gif

# Pagination defaults
POSTS_PER_PAGE=10
COMMENTS_PER_POST=20
RATINGS_PER_PAGE=10

# Feature flags
ENABLE_NOTIFICATIONS=true
ENABLE_GETSTREAM_ACTIVITY_FEEDS=true
```

### MongoDB Connection
Already configured in `backend/db/index.js`

### Redis Connection
Already configured in `backend/src/config/redis.js` - use for notification caching

---

## 🚀 Implementation Order (Recommended)

1. **Week 1:**
   - [ ] Create Post model with all schemas
   - [ ] Create postService with all methods
   - [ ] Create validators for post-related inputs
   - [ ] Create postController with endpoints
   - [ ] Create postRoutes and mount in main router
   - [ ] Test all post endpoints with Postman

2. **Week 2:**
   - [ ] Implement file upload middleware
   - [ ] Test file upload (S3 or local)
   - [ ] Create notification model
   - [ ] Create notificationService
   - [ ] Create notificationController
   - [ ] Test notification system

3. **Week 3:**
   - [ ] Create frontend components (PostCard, CommentSection, RatingSection, PostForm)
   - [ ] Create frontend pages (/feeds, /feeds/[userId])
   - [ ] Create frontend utilities (api client, hooks)
   - [ ] Integrate with GetStream Activity Feeds

4. **Week 4:**
   - [ ] UI polish and styling
   - [ ] Real-time updates with GetStream WebSocket
   - [ ] Comprehensive testing
   - [ ] Bug fixes and optimization

---

## 🎯 Success Criteria

- ✅ All API endpoints implemented and tested
- ✅ All authorization checks in place
- ✅ File upload working (S3 or local storage)
- ✅ Feed displays posts in correct order
- ✅ Like/comment/rate functionality working
- ✅ Notifications system working
- ✅ Frontend responsive on mobile/tablet/desktop
- ✅ Performance metrics acceptable (< 2s page load)
- ✅ All tests passing
- ✅ No security vulnerabilities

---

## 📚 Additional Resources

### GetStream Documentation
- Activity Feeds: https://getstream.io/activity-feeds/
- Reactions: https://getstream.io/activity-feeds/docs/#reactions
- JavaScript SDK: https://getstream.io/activity-feeds/docs/js/

### MongoDB Schema Design
- Best practices: https://docs.mongodb.com/manual/core/data-model-design/
- Array indexing: https://docs.mongodb.com/manual/core/multikey-indexes/

### Express Best Practices
- Error handling: https://expressjs.com/en/guide/error-handling.html
- Middleware: https://expressjs.com/en/guide/using-middleware.html

### Next.js Best Practices
- Data fetching: https://nextjs.org/docs/basic-features/data-fetching
- Image optimization: https://nextjs.org/docs/api-reference/next/image

---

## 🎓 Code Examples

### Backend: Post Creation with File Upload
```javascript
// postController.js
exports.createPost = async (req, res, next) => {
  try {
    // Check authorization
    if (!['investor', 'designer'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Only investors and designers can create posts' });
    }

    // Validate caption
    const { caption } = req.body;
    if (!caption || caption.length > 500) {
      return res.status(400).json({ error: 'Caption required and max 500 chars' });
    }

    // Handle file upload if provided
    let pictureUrl = null;
    if (req.file) {
      // Upload to S3 or local storage
      pictureUrl = await uploadFile(req.file);
    }

    // Create post
    const post = await postService.createPost(
      req.user.id,
      req.user.name,
      req.user.role,
      caption,
      pictureUrl
    );

    // Create GetStream activity
    await streamClient.activity.create({
      actor: req.user.id,
      verb: 'post',
      object: post._id,
      target: 'feeds:global',
      data: {
        caption: caption,
        pictureUrl: pictureUrl,
        authorName: req.user.name
      }
    });

    res.status(201).json({ post });
  } catch (err) {
    next(err);
  }
};
```

### Frontend: Post Form Component
```javascript
// PostForm.js
import { useState } from 'react';
import { createPost } from '../utils/post';

export default function PostForm({ onPostCreated }) {
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('caption', caption);
      if (file) formData.append('picture', file);

      const post = await createPost(formData);
      setCaption('');
      setFile(null);
      onPostCreated(post);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        maxLength="500"
        placeholder="What's on your mind?"
      />
      <div>{caption.length}/500</div>
      <input type="file" onChange={(e) => setFile(e.target.files[0])} />
      <button type="submit" disabled={loading}>
        {loading ? 'Posting...' : 'Post'}
      </button>
      {error && <div style={{ color: 'red' }}>{error}</div>}
    </form>
  );
}
```

---

## 📞 Questions & Clarifications

All clarifications have been collected from the user:
- ✅ Visibility: All posts visible to all users
- ✅ Sorting: Most recent first
- ✅ Comments: Flat (no nesting)
- ✅ Edit/Delete: Allowed for post authors
- ✅ Rating Scale: 1-5 stars
- ✅ Caption Limit: 500 characters
- ✅ Picture Specs: Max 10MB, any common format
- ✅ Notifications: Yes, implement notification system

---

## 📝 Final Notes

1. **Database Indexing:** Ensure all indexes are created for optimal query performance, especially for feed sorting and filtering.

2. **Caching Strategy:** Consider caching:
   - Recent posts (with Redis)
   - User's own posts
   - Post ratings to avoid recalculating

3. **Real-time Updates:** Use GetStream Activity Feeds WebSocket subscriptions to push updates to connected clients in real-time.

4. **Pagination:** Implement cursor-based pagination for better performance with large datasets instead of offset-based.

5. **File Storage:** For production, use AWS S3. For development, local storage in `backend/uploads/posts/` is fine.

6. **Security:** 
   - Validate all inputs on both frontend and backend
   - Sanitize user content before display
   - Implement CSRF protection if needed
   - Rate-limit post creation to prevent spam

7. **Performance Optimization:**
   - Lazy load images in feed
   - Implement pagination to avoid loading all posts
   - Use CDN for image serving (S3 CloudFront)

---

**Report Version:** 1.0  
**Last Updated:** April 28, 2026  
**Status:** Ready for Implementation
