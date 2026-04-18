/**
 * SquadParticipant model
 */
const mongoose = require('mongoose');
const { Schema } = mongoose;

const SquadParticipantSchema = new Schema(
    {
        squadId: {
            type: Schema.Types.ObjectId,
            ref: 'Squad',
            required: true,
            index: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        role: {
            type: String,
            enum: ['consumer'],
            required: true,
            default: 'consumer',
        },
        joinedAt: { type: Date, default: Date.now },
        purchasedAt: { type: Date },
    },
    { timestamps: true },
);

// Prevent the same user from joining a squad multiple times by enforcing a
// compound unique constraint on (squadId, userId). This avoids duplicate
// participation records at the database level.
SquadParticipantSchema.index({ squadId: 1, userId: 1 }, { unique: true });

const SquadParticipant =
    mongoose.models.SquadParticipant ||
    mongoose.model('SquadParticipant', SquadParticipantSchema);

module.exports = {
    Model: SquadParticipant,
    create: async (data) => SquadParticipant.create(data),
};
