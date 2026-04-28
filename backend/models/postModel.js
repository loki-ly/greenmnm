/**
 * Post Model
 * - Stores social feed posts created by investors and designers
 * - Includes likes, comments, and ratings from all users
 * - Integrates with GetStream Activity Feeds for real-time updates
 */
const mongoose = require('mongoose');
const { Schema } = mongoose;

// Rating sub-schema
const RatingSchema = new Schema(
	{
		userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
		userName: { type: String },
		userRole: { type: String, enum: ['investor', 'designer', 'consumer'] },
		rating: { type: Number, min: 1, max: 5, required: true },
		createdAt: { type: Date, default: Date.now },
	},
	{ _id: true }
);

// Comment sub-schema
const CommentSchema = new Schema(
	{
		userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
		userName: { type: String, required: true },
		userRole: { type: String, enum: ['investor', 'designer', 'consumer'] },
		text: { type: String, required: true, maxlength: 500 },
		createdAt: { type: Date, default: Date.now },
		updatedAt: { type: Date, default: Date.now },
	},
	{ _id: true }
);

// Picture metadata sub-schema
const PictureMetadataSchema = new Schema(
	{
		fileName: { type: String },
		fileSize: { type: Number },
		mimeType: { type: String },
		uploadedAt: { type: Date, default: Date.now },
	},
	{ _id: false }
);

// Main Post schema
const PostSchema = new Schema(
	{
		// Author information
		authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
		authorName: { type: String, required: true },
		authorRole: { type: String, enum: ['investor', 'designer'], required: true },

		// Content
		caption: { type: String, required: true, maxlength: 500 },
		pictureUrl: { type: String }, // Optional - S3 URL or local path
		pictureMetadata: { type: PictureMetadataSchema },

		// Engagement
		likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
		likeCount: { type: Number, default: 0 },
		comments: [CommentSchema],
		commentCount: { type: Number, default: 0 },

		// Ratings (only by investors/designers)
		ratings: [RatingSchema],
		averageRating: { type: Number, default: 0, min: 0, max: 5 },
		ratingCount: { type: Number, default: 0 },

		// GetStream integration
		getStreamActivityId: { type: String },

		// Soft delete
		deletedAt: { type: Date },
	},
	{ timestamps: true }
);

// Indexes for performance
PostSchema.index({ createdAt: -1 }); // For feed sorting (newest first)
PostSchema.index({ authorId: 1 }); // For fetching user's posts
PostSchema.index({ likes: 1 }); // For finding liked posts
PostSchema.index({ deletedAt: 1 }); // For soft delete queries

// Static method to calculate average rating
PostSchema.statics.calculateAverageRating = function(ratings) {
	if (ratings.length === 0) return 0;
	const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
	return Math.round((sum / ratings.length) * 10) / 10; // Round to 1 decimal
};

// Pre-save middleware to recalculate average rating
PostSchema.pre('save', function(next) {
	if (this.ratings && this.ratings.length > 0) {
		this.averageRating = this.constructor.calculateAverageRating(this.ratings);
		this.ratingCount = this.ratings.length;
	} else {
		this.averageRating = 0;
		this.ratingCount = 0;
	}

	// Update counts
	this.likeCount = this.likes ? this.likes.length : 0;
	this.commentCount = this.comments ? this.comments.length : 0;

	next();
});

// Exclude soft-deleted posts from queries by default
PostSchema.query.active = function() {
	return this.where({ deletedAt: { $in: [null, undefined] } });
};

const Post = mongoose.models.Post || mongoose.model('Post', PostSchema);

module.exports = {
	Model: Post,
	findAll: async (limit = 10, skip = 0) =>
		Post.find().active().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
	findById: async (id) => Post.findById(id).active().lean(),
	findByAuthor: async (authorId, limit = 10, skip = 0) =>
		Post.find({ authorId }).active().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
	create: async (data) => Post.create(data),
	updateById: async (id, data) =>
		Post.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean(),
	deleteById: async (id) =>
		Post.findByIdAndUpdate(id, { deletedAt: new Date() }, { new: true }).lean(),
	getTotalCount: async () => Post.countDocuments().active(),
};
