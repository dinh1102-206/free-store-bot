const { Schema, model } = require('mongoose');

const productSchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    description: { type: String, default: '' },
    emoji: { type: String, default: '🛒' },
  },
  { timestamps: true }
);

productSchema.index({ guildId: 1, name: 1 }, { unique: true });

module.exports = model('Product', productSchema);
