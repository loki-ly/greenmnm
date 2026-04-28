/**
 * Test script to verify posts are working
 */
const mongoose = require('mongoose');
require('dotenv').config();

async function testPostAPI() {
	try {
		await mongoose.connect(process.env.MONGODB_URI);
		console.log('✓ Connected to MongoDB');

		// Check existing posts
		const Post = require('./backend/models/postModel').Model;
		const count = await Post.countDocuments();
		console.log(`✓ Found ${count} posts in database`);

		// List all posts
		const posts = await Post.find().select('caption authorName createdAt').lean();
		console.log('✓ Posts:');
		posts.forEach(p => {
			console.log(`  - ${p.authorName}: "${p.caption.substring(0, 50)}..." (${new Date(p.createdAt).toLocaleDateString()})`);
		});

		// Test post creation
		const User = require('./backend/models/userModel').Model || require('./backend/models/userModel');
		const users = await User.find().select('_id name role').limit(1).lean();
		
		if (users.length > 0) {
			const testUser = users[0];
			console.log(`\n✓ Found test user: ${testUser.name} (${testUser.role})`);

			if (['investor', 'designer'].includes(testUser.role)) {
				const newPost = await Post.create({
					authorId: testUser._id,
					authorName: testUser.name,
					authorRole: testUser.role,
					caption: '🚀 Test post - ' + new Date().toLocaleTimeString(),
					likes: [],
					comments: [],
					ratings: [],
				});
				console.log(`✓ Created test post: ${newPost._id}`);
			}
		}

		process.exit(0);
	} catch (err) {
		console.error('✗ Error:', err.message);
		process.exit(1);
	}
}

testPostAPI();
