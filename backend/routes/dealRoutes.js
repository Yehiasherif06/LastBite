const express = require('express');
const { protect, ownerOnly } = require('../middleware/authMiddleware');
const {
  getTodaysDeals,
  getMyDeals,
  getDeal,
  createDeal,
  updateDeal,
  deleteDeal,
} = require('../controllers/dealController');

const router = express.Router();

// Use case 3: Post a deal
router.get('/', getTodaysDeals);
router.get('/mine', protect, ownerOnly, getMyDeals); // before /:id, or "mine" is read as an id
router.get('/:id', getDeal);
router.post('/', protect, ownerOnly, createDeal);
router.put('/:id', protect, ownerOnly, updateDeal);
router.delete('/:id', protect, ownerOnly, deleteDeal);

module.exports = router;
