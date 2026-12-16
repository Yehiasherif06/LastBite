const express = require('express');
const { protect, ownerOnly } = require('../middleware/authMiddleware');
const {
  getShopReservations,
  markPickedUp,
  markNoShow,
} = require('../controllers/pickupController');
const {
  reserveDeal,
  getMyReservations,
  cancelReservation,
} = require('../controllers/reservationController');

const router = express.Router();

// Use case 4: Reserve and cancel a deal (customer)
router.post('/', protect, reserveDeal);
router.get('/mine', protect, getMyReservations);
router.patch('/:id/cancel', protect, cancelReservation);

// Use case 5: Confirm pickups (shop owner)
router.get('/shop', protect, ownerOnly, getShopReservations);
router.patch('/:id/picked-up', protect, ownerOnly, markPickedUp);
router.patch('/:id/no-show', protect, ownerOnly, markNoShow);

module.exports = router;
