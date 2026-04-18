/**
 * Squad model
 */
const mongoose = require('mongoose');
const { Schema } = mongoose;

const SquadSchema = new Schema(
    {
        productId: {
            type: Schema.Types.ObjectId,
            ref: 'Product',
            required: true,
            index: true,
        },
        creatorUserId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        maxSquadSize: { type: Number, required: true },
        status: {
            type: String,
            enum: ['active', 'completed', 'expired'],
            default: 'active',
        },
    },
    { timestamps: true },
);

const Squad = mongoose.models.Squad || mongoose.model('Squad', SquadSchema);

module.exports = {
    Model: Squad,
    findById: async (id) => Squad.findById(id).lean(),
    create: async (data) => Squad.create(data),
};
