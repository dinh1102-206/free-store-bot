const { Schema, model } = require('mongoose');

const blacklistSchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    reason: { type: String, default: 'Không rõ lý do' },
    blacklistedBy: { type: String, required: true },
  },
  { timestamps: true }
);

blacklistSchema.index({ guildId: 1, userId: 1 }, { unique: true });

module.exports = model('Blacklist', blacklistSchema);
