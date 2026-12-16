const Shop = require('../models/Shop');
const Deal = require('../models/Deal');

// Use case 2: Manage my shop (shop owner)

// GET /api/shops — the public list of shops
const getShops = async (req, res) => {
  try {
    const shops = await Shop.find().sort({ name: 1 });
    res.status(200).json(shops);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/shops/mine — the logged-in owner's shop, or null if they have none yet
const getMyShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    res.status(200).json(shop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/shops — each owner has one shop
const createShop = async (req, res) => {
  try {
    const { name, type, area, address, closingTime } = req.body;

    if (!name || !type || !area || !address || !closingTime) {
      return res.status(400).json({ message: 'Please fill in every field' });
    }

    const existing = await Shop.findOne({ owner: req.user.id });
    if (existing) {
      return res.status(400).json({ message: 'You already have a shop' });
    }

    const shop = await Shop.create({
      owner: req.user.id,
      name,
      type,
      area,
      address,
      closingTime,
    });

    res.status(201).json(shop);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// PUT /api/shops/mine
const updateMyShop = async (req, res) => {
  try {
    const { name, type, area, address, closingTime } = req.body;

    const shop = await Shop.findOneAndUpdate(
      { owner: req.user.id },
      { name, type, area, address, closingTime },
      { returnDocument: 'after', runValidators: true }
    );

    if (!shop) {
      return res.status(404).json({ message: 'You do not have a shop yet' });
    }

    res.status(200).json(shop);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/shops/mine — removes the shop and all of its deals
const deleteMyShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) {
      return res.status(404).json({ message: 'You do not have a shop yet' });
    }

    await Deal.deleteMany({ shop: shop._id });
    await shop.deleteOne();

    res.status(200).json({ message: 'Shop deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getShops, getMyShop, createShop, updateMyShop, deleteMyShop };
