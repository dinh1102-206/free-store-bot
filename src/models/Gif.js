const { Schema, model } = require('mongoose');

const gifSchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    url: { type: String, required: true },
    addedBy: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = model('Gif', gifSchema);
