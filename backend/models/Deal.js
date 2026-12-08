
const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: true
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    originalPrice: { type: Number, required: true, min: 0 },
    discountedPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    quantityLeft: { type: Number, required: true, min: 0 },
    pickupFrom: { type: Date, required: true },
    pickupTo: { type: Date, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Deal', dealSchema);
