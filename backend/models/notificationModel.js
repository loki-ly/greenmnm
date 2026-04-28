/**
 * Notification Model
 * - Stores notifications for post-related activities
 * - Types: like, comment, rate
 * - Sent to post author when someone interacts with their post
 */
const mongoose = require('mongoose');
const { Schema } = mongoose;

const NotificationSchema = new Schema(
	{
		// Who receives the notification
		recipientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },

		// Who triggered the notification
		senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
		senderName: { type: String, required: true },

		// What was the action
		postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
		type: { type: String, enum: ['like', 'comment', 'rate'], required: true },
		message: { type: String, required: true },

		// Status
		read: { type: Boolean, default: false },
	},
	{ timestamps: true }
);

// Indexes for performance
NotificationSchema.index({ recipientId: 1, read: 1 }); // For fetching unread notifications
NotificationSchema.index({ createdAt: -1 }); // For sorting by recency

const Notification =
	mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);

module.exports = {
	Model: Notification,
	findByRecipient: async (recipientId, limit = 20, skip = 0, read = null) => {
		const filter = { recipientId };
		if (read !== null) filter.read = read;
		return Notification.find(filter)
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(limit)
			.lean();
	},
	findById: async (id) => Notification.findById(id).lean(),
	create: async (data) => Notification.create(data),
	updateById: async (id, data) =>
		Notification.findByIdAndUpdate(id, data, { new: true }).lean(),
	getUnreadCount: async (recipientId) =>
		Notification.countDocuments({ recipientId, read: false }),
	getTotalCount: async (recipientId, read = null) => {
		const filter = { recipientId };
		if (read !== null) filter.read = read;
		return Notification.countDocuments(filter);
	},
};
