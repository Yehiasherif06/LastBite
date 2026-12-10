// models/Reservation.js
const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    deal: { type: mongoose.Schema.Types.ObjectId, ref: 'Deal', required: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
    quantity: { type: Number, required: true, min: 1 },
    pickupCode: { type: String, required: true },
    status: {
      type: String,
      enum: ['reserved', 'cancelled', 'picked_up', 'no_show'],
      default: 'reserved',
    },
    statusChangedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reservation', reservationSchema);
