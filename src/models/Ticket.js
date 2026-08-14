const { Schema, model } = require('mongoose');

const ticketSchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    channelId: { type: String, required: true, unique: true },
    ticketNumber: { type: Number, required: true },
    ownerId: { type: String, required: true },
    claimedBy: { type: String, default: null },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    lastActivity: { type: Date, default: Date.now },
    closedBy: { type: String, default: null },
    closedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = model('Ticket', ticketSchema);
