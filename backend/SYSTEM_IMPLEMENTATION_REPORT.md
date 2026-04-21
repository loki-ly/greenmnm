# Detailed Report: Chat System & Post Sharing System Implementation

## Table of Contents
1. [Chat System Architecture](#1-chat-system-architecture)
2. [Post Sharing System Architecture](#2-post-sharing-system-architecture)
3. [Key Differences & Design Patterns](#3-key-differences--design-patterns)
4. [Security Features](#4-security-features)
5. [Summary](#5-summary)

---

## 1. CHAT SYSTEM ARCHITECTURE

### 1.1 Data Model

**Chat Model** (`chatModel.js`):
- **participants**: Array of user references (direct or group chats)
- **type**: "direct" or "group" (auto-determined by number of participants)
- **createdBy**: User who initiated the chat
- **lastMessage**: Reference to the most recent message
- **timestamps**: createdAt, updatedAt

**Message Model** (`messageModel.js`):
- **chat**: Reference to parent Chat
- **sender**: User who sent the message
- **content**: Message text
- **messageType**: "text" or "image"
- **readBy**: Array of users who read the message
- **timestamps**: createdAt, updatedAt

### 1.2 API Routes & Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/chats` | List all chats for authenticated user |
| POST | `/api/chats` | Create new direct/group chat |
| GET | `/api/chats/:id/messages` | Retrieve all messages in a chat |
| POST | `/api/chats/:id/messages` | Send new message to chat |

### 1.3 Business Logic (ChatService)

**listChats(userId)**: 
- Fetches all chats where user is a participant
- Populates participant details and last message info

**createChat(participants, createdBy)**:
- Deduplicates participant list
- Auto-determines type: "group" if >2 participants, else "direct"
- Creates new Chat document

**sendMessage(chatId, sender, content, messageType)**:
- Validates sender is chat participant (authorization check)
- Creates message document
- Updates chat's lastMessage reference
- Returns populated message with sender info

### 1.4 Real-Time Chat: Socket.io Integration

**Location**: `socket.js`

**Authentication**:
- Extracts JWT token from cookies during Socket handshake
- Verifies token using JWT_SECRET from .env
- Rejects unauthorized connections

**Key Events**:
1. **joinChat** - User subscribes to specific chat room
2. **sendMessage** - Broadcasts new message to all users in chat
   - Validates user is chat participant
   - Saves to database
   - Emits "newMessage" event to room

**Real-time Flow**:
```
Client sends sendMessage via Socket
    ↓
Server validates authorization
    ↓
Creates message in DB
    ↓
Updates chat.lastMessage
    ↓
Broadcasts newMessage to all clients in room
```

---

## 2. POST SHARING SYSTEM ARCHITECTURE

### 2.1 Data Models

**Post Model** (`postModel.js`):
- **author**: User who created the post
- **title**: Post title (required)
- **content**: Post body text (optional)
- **images**: Array of image paths (max 4 per post)
- **likes**: Array of user IDs who liked the post
- **stars**: Array of rating objects `{user, rating: 1-5}`
- **commentCount**: Denormalized comment counter
- **timestamps**: createdAt, updatedAt

**Comment Model** (`commentModel.js`):
- **post**: Reference to parent Post
- **author**: User who commented
- **content**: Comment text (max 200 words)
- **timestamps**: createdAt, updatedAt

### 2.2 API Routes & Endpoints

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| GET | `/api/posts` | List all posts | No |
| GET | `/api/posts/:id` | Get single post details | No |
| POST | `/api/posts` | Create new post with images | Yes |
| POST | `/api/posts/:id/like` | Like a post | Yes |
| POST | `/api/posts/:id/star` | Rate post (1-5 stars) | Yes |
| POST | `/api/posts/:id/comment` | Add comment to post | Yes |
| GET | `/api/posts/:id/comments` | Get post comments | No |

### 2.3 Image Upload Configuration

**Multer Middleware**:
```javascript
- Destination: backend/uploads/
- Max file size: 5MB per file
- Max files: 4 per request
- Allowed types: image/* only
- File validation: Rejects non-image files
```

### 2.4 Business Logic (PostService)

**createPost(userId, data)**:
- Creates post with author, title, content, images
- Images are uploaded via multer and stored as paths

**likePost(postId, userId)**:
- Toggle-like: Adds userId to likes array if not already present
- Returns updated post with like count

**starPost(postId, userId, rating)**:
- Validates rating: 1-5
- Updates existing rating or creates new rating entry
- Returns post with star count and average

**addComment(postId, userId, content)**:
- **Validations**:
  - Content must be ≤200 words
  - User can only comment 3 times per post (limit)
  - Rejects if either constraint violated
- Increments post's commentCount
- Returns created comment with author info

**getAllPosts()**:
- Fetches all posts sorted by creation date (newest first)
- Calculates & returns: likesCount, starAverage for each

### 2.5 Data Flow: Creating a Post

```
Frontend: User selects images + enters title/content
                         ↓
POST /api/posts (multipart/form-data)
                         ↓
Multer validates & saves images to /uploads
                         ↓
postController.createPost extracts file paths
                         ↓
postService.createPost saves post document
                         ↓
Response: Post object with author, title, images[], etc.
```

### 2.6 Data Flow: Commenting with Validation

```
Frontend: User submits comment (max 200 words)
                         ↓
Backend validates: word count ≤ 200
                         ↓
Check: user's comment count < 3 on this post
                         ↓
If both pass → Save comment, increment post.commentCount
                         ↓
If fail → Return 400 error with message
```

---

## 3. KEY DIFFERENCES & DESIGN PATTERNS

| Feature | Chat System | Post System |
|---------|-------------|------------|
| **Real-time** | Yes (Socket.io) | No (HTTP only) |
| **User Interaction** | Messaging | Like/Rate/Comment |
| **Media** | Text + Images (via Socket) | Images (via Multer) |
| **Validation** | Participant check | Comment limits, word count |
| **Data Denormalization** | lastMessage on Chat | commentCount on Post |
| **Authorization** | Per-chat participant check | Public read, auth-required write |

---

## 4. SECURITY FEATURES

✅ **JWT Authentication**: All write operations require valid JWT token  
✅ **Participant Validation**: Users can only message/receive in chats they're part of  
✅ **File Type Validation**: Only images allowed in posts  
✅ **File Size Limits**: Max 5MB per image  
✅ **Comment Limits**: Prevents spam (max 3 per user per post)  
✅ **Socket Auth**: JWT verification on Socket connection  

---

## 5. SUMMARY

**Chat System**: Implements real-time messaging with Socket.io for instant delivery, supports direct and group chats, and maintains message history with participant access control.

**Post System**: Implements social sharing with multi-media support (images), user engagement features (likes, star ratings), commenting with intelligent rate-limiting, and public read access for feed browsing.

Both systems follow **MVC architecture** with clear separation: Models (persistence), Controllers (HTTP endpoints), Services (business logic), and Routes (API definitions).

---

## File Structure Reference

### Chat System Files
- `backend/models/chatModel.js` - Chat & Message database schemas
- `backend/models/messageModel.js` - Message persistence helpers
- `backend/controllers/chatController.js` - HTTP request handlers
- `backend/services/chatService.js` - Business logic
- `backend/routes/chatRoutes.js` - API endpoint definitions
- `backend/socket.js` - Real-time Socket.io configuration

### Post Sharing System Files
- `backend/models/postModel.js` - Post database schema
- `backend/models/commentModel.js` - Comment persistence helpers
- `backend/controllers/postController.js` - HTTP request handlers
- `backend/services/postService.js` - Business logic
- `backend/routes/postRoutes.js` - API endpoint definitions
- `backend/uploads/` - Image storage directory
