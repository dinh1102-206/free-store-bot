const { Schema, model } = require('mongoose');

const shiftSchema = new Schema(
  {
    guildId: { type: String, required: true, index: true },
    shiftId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    members: { type: [String], default: [] },
    createdBy: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = model('Shift', shiftSchema);
