/**
 * AdminMessageViewLog model
 * - Records when an admin views or downloads messages for auditing/monetization
 */
const mongoose = require('mongoose');
const { Schema } = mongoose;

const AdminMessageViewLogSchema = new Schema(
    {
        adminId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        messageId: {
            type: Schema.Types.ObjectId,
            ref: 'Message',
            required: true,
            index: true,
        },
        chatId: {
            type: Schema.Types.ObjectId,
            ref: 'Chat',
            required: true,
            index: true,
        },
        action: { type: String, enum: ['view', 'download'], required: true },
        reason: { type: String },
    },
    { timestamps: true },
);

const AdminMessageViewLog =
    mongoose.models.AdminMessageViewLog ||
    mongoose.model('AdminMessageViewLog', AdminMessageViewLogSchema);

module.exports = {
    Model: AdminMessageViewLog,
    log: async (data) => AdminMessageViewLog.create(data),
};
