const { Schema, model } = require('mongoose');

const orderSchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    orderCode: { type: String, required: true, unique: true },
    channelId: { type: String, required: true },
    customerId: { type: String, required: true },
    staffId: { type: String, required: true },
    product: { type: String, required: true },
    price: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'paid', 'completed', 'cancelled'],
      default: 'pending',
    },
    cancelReason: { type: String, default: null },
    paidAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = model('Order', orderSchema);
