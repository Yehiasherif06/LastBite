const express = require('express');
const { protect, ownerOnly } = require('../middleware/authMiddleware');
const {
  getShops,
  getMyShop,
  createShop,
  updateMyShop,
  deleteMyShop,
} = require('../controllers/shopController');

const router = express.Router();

// Use case 2: Manage my shop
router.get('/', getShops);
router.get('/mine', protect, ownerOnly, getMyShop);
router.post('/', protect, ownerOnly, createShop);
router.put('/mine', protect, ownerOnly, updateMyShop);
router.delete('/mine', protect, ownerOnly, deleteMyShop);

module.exports = router;
