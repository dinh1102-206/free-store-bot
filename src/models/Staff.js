const { Schema, model } = require('mongoose');

const staffSchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    position: { type: String, default: 'Nhân viên' },
    addedBy: { type: String, required: true },
  },
  { timestamps: true }
);

staffSchema.index({ guildId: 1, userId: 1 }, { unique: true });

module.exports = model('Staff', staffSchema);
