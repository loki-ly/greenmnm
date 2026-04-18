/**
 * Chat model (1:1 chats between investor and designer)
 */
const mongoose = require('mongoose');
const { Schema } = mongoose;

const ParticipantSchema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        role: { type: String, enum: ['investor', 'designer'], required: true },
    },
    { _id: false },
);

const ChatSchema = new Schema(
    {
        participantIds: {
            type: [{ type: Schema.Types.ObjectId, ref: 'User' }],
            required: true,
            validate: {
                validator: (v) => Array.isArray(v) && v.length === 2,
                message: 'Chat must have exactly two participant ids',
            },
        },
        participants: { type: [ParticipantSchema], required: true },
        status: { type: String, enum: ['active', 'closed'], default: 'active' },
        lastMessageAt: { type: Date },
    },
    { timestamps: true },
);

// Sort participantIds deterministically so the unique index works
// (ensures [A,B] and [B,A] resolve to the same stored key pair).
ChatSchema.pre('validate', function (next) {
    if (
        Array.isArray(this.participantIds) &&
        this.participantIds.length === 2
    ) {
        this.participantIds = this.participantIds
            .map((id) => id.toString())
            .sort()
            .map((id) => mongoose.Types.ObjectId(id));
    }
    next();
});

ChatSchema.index({ participantIds: 1 }, { unique: true });

const Chat = mongoose.models.Chat || mongoose.model('Chat', ChatSchema);

module.exports = {
    Model: Chat,
    findAll: async () => Chat.find().lean(),
    findById: async (id) => Chat.findById(id).lean(),
    create: async (data) => Chat.create(data),
};
