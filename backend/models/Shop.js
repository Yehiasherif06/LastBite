const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['bakery', 'cafe', 'restaurant', 'supermarket'], required: true },
    area: { type: String, required: true },
    address: { type: String, required: true },
    closingTime: { type: String, required: true }, // e.g. "23:00"
  },
  { timestamps: true }
);

module.exports = mongoose.model('Shop', shopSchema);
