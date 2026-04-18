/**
 * Message model
 * - Stores messages for 1:1 chats. Files are stored externally; only metadata is kept here.
 */
const mongoose = require('mongoose');
const { Schema } = mongoose;

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

// File metadata for attachments. `url` may store a full signed URL or a
// storage key (S3 key) depending on your serving strategy; prefer storing
// keys and generating short-lived download URLs when serving.
const FileSchema = new Schema(
    {
        url: { type: String, required: true },
        type: { type: String },
        name: { type: String },
        size: { type: Number, required: true, max: MAX_FILE_SIZE },
    },
    { _id: false },
);

const MessageSchema = new Schema(
    {
        chatId: {
            type: Schema.Types.ObjectId,
            ref: 'Chat',
            required: true,
            index: true,
        },
        senderId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        receiverId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        content: { type: String },
        file: FileSchema,
        deliveredAt: { type: Date },
        readAt: { type: Date },
    },
    { timestamps: true },
);

// Indexes to support timeline and unread queries
MessageSchema.index({ chatId: 1, createdAt: -1 });
MessageSchema.index({ receiverId: 1, readAt: 1 });

const Message =
    mongoose.models.Message || mongoose.model('Message', MessageSchema);

module.exports = {
    Model: Message,
    findByChat: async (chatId, limit = 50) =>
        Message.find({ chatId }).sort({ createdAt: -1 }).limit(limit).lean(),
    create: async (data) => Message.create(data),
};
