const express = require('express');
const { protect, ownerOnly } = require('../middleware/authMiddleware');
const {
  getShopReservations,
  markPickedUp,
  markNoShow,
} = require('../controllers/pickupController');

const router = express.Router();

// Use case 4: Reserve and cancel a deal (customer) — Omar adds his routes here

// Use case 5: Confirm pickups (shop owner)
router.get('/shop', protect, ownerOnly, getShopReservations);
router.patch('/:id/picked-up', protect, ownerOnly, markPickedUp);
router.patch('/:id/no-show', protect, ownerOnly, markNoShow);

module.exports = router;
