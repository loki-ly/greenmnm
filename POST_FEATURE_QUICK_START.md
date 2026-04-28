# Post Feature - Quick Start Guide

## 🚀 Quick Setup & Testing

### Step 1: Start the Servers

**Backend:**
```bash
cd backend
npm install  # if not already done
npm run dev
# Should start on http://localhost:3000
```

**Frontend:**
```bash
cd frontend
npm install  # if not already done
npm run dev
# Should start on http://localhost:3001
```

### Step 2: Create Test Users

1. Navigate to http://localhost:3001/register
2. Create 3 accounts:
   - **Investor Account:** name="John Investor", role=investor
   - **Designer Account:** name="Sarah Designer", role=designer
   - **Consumer Account:** name="Mike Consumer", role=consumer

### Step 3: Test the Feature

#### Test Post Creation (Investor)
1. Login as John Investor
2. Go to `/feeds` (click "📰 Community Feed")
3. See the PostForm at the top
4. Enter caption: "My first post about investments!"
5. Optionally upload a picture (JPEG, PNG, WebP, GIF)
6. Click "📤 Share Post"
7. Post appears at top of feed instantly

#### Test Post Creation (Consumer - Should Fail)
1. Logout and login as Mike Consumer
2. Go to `/feeds`
3. PostForm should NOT be visible (hidden by role check)
4. Try to access POST /api/posts directly → 403 Forbidden

#### Test Feed Display
1. Login as any user
2. Go to `/feeds`
3. See all posts from newest first
4. Try pagination: click page numbers, next/previous

#### Test Likes
1. Go to `/feeds`
2. Click ❤️ "Like" button on any post
3. Button turns red, like count increments
4. Click again → button turns white, count decrements

#### Test Comments
1. Click 💬 "Comment" button on a post
2. Comment section expands
3. Type a comment (max 500 chars)
4. Click "Post" button
5. Comment appears in list immediately
6. See author, role, date, text
7. Your own comments show delete option

#### Test Ratings (Investor/Designer Only)
1. Login as Sarah Designer or John Investor
2. Go to `/feeds`
3. Click ⭐ "Rate" button on a post
4. Star picker appears
5. Click on star rating (1-5)
6. Post updates with your rating
7. See average rating calculated

#### Test Ratings (Consumer - Should Not See)
1. Login as Mike Consumer
2. Go to `/feeds`
3. Posts show ratings, but NO "⭐ Rate" button
4. Try POST /api/posts/{postId}/rate → 403 Forbidden

#### Test Post Edit/Delete
1. Login as post author (John Investor if you created post as investor)
2. See 🗑️ "Delete" button on your post
3. Click delete → post removed from feed
4. Check feed pagination updated

#### Test User Posts Page
1. Go to `/feeds`
2. Click author name on any post
3. Navigate to `/feeds/[userId]`
4. See only that user's posts
5. See user profile card with post count
6. Pagination works for user's posts

#### Test Notifications Bell
1. Login as post author
2. Have another user like/comment/rate your post
3. Check header notification bell icon
4. Should show unread count badge (if > 0)
5. Click bell → navigate to feeds page

---

## 📡 API Endpoints Quick Reference

### Post Endpoints

**Create Post** (Investors/Designers only)
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "caption=My first post!" \
  -F "picture=@path/to/image.jpg"
```

**Get Feed** (All users)
```bash
curl http://localhost:3000/api/posts/feed?page=1&limit=10
```

**Like Post**
```bash
curl -X POST http://localhost:3000/api/posts/POST_ID/like \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Add Comment**
```bash
curl -X POST http://localhost:3000/api/posts/POST_ID/comments \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"text":"Great post!"}'
```

**Rate Post** (Investors/Designers only)
```bash
curl -X POST http://localhost:3000/api/posts/POST_ID/rate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rating":5}'
```

### Notification Endpoints

**Get Notifications**
```bash
curl http://localhost:3000/api/notifications?page=1&limit=20 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Get Unread Count**
```bash
curl http://localhost:3000/api/notifications/unread/count \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🔍 Testing with Postman

### 1. Setup Bearer Token
1. Get your JWT token from login response
2. In Postman, set Authorization tab:
   - Type: Bearer Token
   - Token: paste_your_jwt_token_here

### 2. Create Post
```
POST http://localhost:3000/api/posts
- Body: form-data
- caption: "Hello community!"
- picture: [select image file]
```

### 3. Get Feed
```
GET http://localhost:3000/api/posts/feed?page=1&limit=10
```

### 4. Test Like
```
POST http://localhost:3000/api/posts/[POST_ID]/like
- Body: raw JSON {}
```

### 5. Test Comment
```
POST http://localhost:3000/api/posts/[POST_ID]/comments
- Body: raw JSON
- {"text":"Love this!"}
```

### 6. Test Rate
```
POST http://localhost:3000/api/posts/[POST_ID]/rate
- Body: raw JSON
- {"rating":5}
```

---

## 🐛 Debugging Tips

### Check Backend Logs
```bash
cd backend
npm run dev
# Look for console.log or error messages
```

### Check Frontend Errors
```bash
# Open browser DevTools (F12)
# Check Console tab for JavaScript errors
# Check Network tab for failed API calls
```

### Verify GetStream Integration
1. Check `.env` has GETSTREAM_* variables set
2. Activity should be created when post is created
3. Reactions should be recorded when liking/commenting/rating

### Test File Upload
- Try files < 1MB first (should succeed)
- Try 11MB file (should fail with 413 Payload Too Large)
- Try .pdf file (should fail with 400 Bad Request)
- Check `/backend/uploads/posts/` for uploaded files

---

## 📊 Expected Behavior

### Post Creation Flow
1. Fill form → Click submit
2. File uploads (if selected)
3. Post created in MongoDB
4. GetStream activity created
5. Frontend shows toast/alert
6. Post appears at top of feed
7. Like count = 0, comment count = 0
8. Average rating = 0 (not shown)

### Interaction Flow
1. User clicks like → Backend adds to likes array
2. Like count increments
3. Notification created for post author
4. All other users see updated like count

### Authorization Flow
1. Consumer tries to create post → 403 Forbidden
2. Non-author tries to delete post → 403 Forbidden
3. Consumer tries to rate post → 403 Forbidden
4. All users can like/comment → 200 OK

---

## ✅ Feature Completion Checklist

Run through this to verify everything works:

- [ ] Investor can create post with caption only
- [ ] Investor can create post with caption + picture
- [ ] Designer can create posts (same as investor)
- [ ] Consumer cannot see PostForm
- [ ] Picture validates file type (reject .exe, .pdf)
- [ ] Picture validates file size (reject > 10MB)
- [ ] All users see feed sorted newest first
- [ ] Pagination works (10 posts per page default)
- [ ] Likes work for all users
- [ ] Comments work for all users (max 500 chars)
- [ ] Comments show with author name, role, date
- [ ] Only investors/designers see Rate button
- [ ] Investors/designers can rate 1-5 stars
- [ ] Average rating updates when multiple rate
- [ ] Only post author can delete post
- [ ] Deleted post removed from feed
- [ ] User posts page shows only user's posts
- [ ] Clicking author name navigates to user page
- [ ] Notification bell shows unread count
- [ ] Header shows "Community Feed" link
- [ ] Home page shows "📰 Community Feed" button

---

## 🆘 Troubleshooting

### Issue: "Cannot GET /feeds"
**Solution:** Make sure frontend is running on http://localhost:3001

### Issue: "401 Unauthorized" on API calls
**Solution:** 
- Make sure you're logged in
- Check JWT token in Authorization header
- Token may have expired, login again

### Issue: "403 Forbidden" on post creation
**Solution:** 
- Only investors/designers can create posts
- Login with investor or designer account

### Issue: File upload shows "413 Payload Too Large"
**Solution:** 
- Image is > 10MB
- Compress or resize image and try again

### Issue: GetStream integration not working
**Solution:** 
- Check `.env` has GETSTREAM_API_KEY set
- Check GetStream dashboard for API key validity
- Check backend logs for errors

### Issue: Pictures not displaying
**Solution:** 
- Check `/backend/uploads/posts/` folder exists
- Check file permissions on uploads folder
- Check browser console for image 404 errors
- Picture URL in database might be incorrect

### Issue: Notifications not showing
**Solution:** 
- Make sure recipientId is different from senderId
- Check notifications table in MongoDB
- Try refreshing page to reload notification count
- Check if notification was marked as read

---

## 📱 Mobile Testing

The feature is responsive and works on:
- ✅ Desktop (1920x1080)
- ✅ Tablet (768x1024)
- ✅ Mobile (375x667)

Test by:
1. Opening browser DevTools (F12)
2. Clicking device toolbar icon
3. Selecting different device sizes
4. Testing touch interactions (simulate with mouse)

---

## 🎬 Demo Script

Use this script to demonstrate the feature:

**1. Show Feed (2 min)**
- Go to /feeds
- Show paginated posts
- Show like/comment counts

**2. Create Post (3 min)**
- Investor creates post with caption + picture
- Show real-time update in feed
- Explain role restrictions

**3. Interact (3 min)**
- Like a post (show count increment)
- Add comment (show in comments section)
- Rate post as investor (show rating update)

**4. User Profile (2 min)**
- Click author name
- Show user's posts page
- Show user profile card

**5. Permissions (2 min)**
- Login as consumer
- Show no post creation form
- Show no rate button
- Try Postman → 403 Forbidden

**Total Demo Time: ~12 minutes**

---

## 📞 Common Questions

**Q: Can I edit my post caption?**
A: Yes, click the edit button (pencil icon) on your post.

**Q: Can I delete someone else's comment?**
A: No, only the comment author can delete it. Post author cannot delete others' comments.

**Q: How many posts per page?**
A: Default 10 posts per page (adjustable in code).

**Q: Will pictures be stored in S3?**
A: Currently stored locally at `/backend/uploads/posts/`. Can switch to S3 for production.

**Q: Can I search for posts?**
A: Not in this MVP. Feature for future enhancement.

**Q: How do notifications work?**
A: When someone likes/comments/rates your post, you get a notification. Check the bell icon in header.

**Q: Is this feature real-time?**
A: Partial. GetStream integration is ready for real-time subscriptions. WebSocket support can be added.

---

**Need Help?** Check the full implementation guide at `POST_FEATURE_COMPLETE.md`
