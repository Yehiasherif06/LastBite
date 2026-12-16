const Deal = require('../models/Deal');
const Shop = require('../models/Shop');

// Use case 3: Post a deal (shop owner)

// The same checks for a new deal and for an edit. Gives back an error message, or null.
const checkDeal = ({ title, originalPrice, discountedPrice, quantity, pickupFrom, pickupTo }) => {
  const missing = (value) => value === undefined || value === null || value === '';
  if (!title || missing(originalPrice) || missing(discountedPrice) || missing(quantity) || !pickupFrom || !pickupTo) {
    return 'Please fill in every field';
  }
  if (Number(discountedPrice) >= Number(originalPrice)) {
    return 'The discounted price must be lower than the original price';
  }
  if (Number(quantity) < 1) {
    return 'The quantity must be at least 1';
  }
  if (new Date(pickupTo) <= new Date(pickupFrom)) {
    return 'The pickup window must end after it starts';
  }
  return null;
};

// GET /api/deals — today's deals: the pickup window has not ended and portions are left
const getTodaysDeals = async (req, res) => {
  try {
    const deals = await Deal.find({ pickupTo: { $gte: new Date() }, quantityLeft: { $gt: 0 } })
      .populate('shop', 'name type area address')
      .sort({ pickupTo: 1 });

    // A deal whose shop was deleted has no shop left to show
    res.status(200).json(deals.filter((deal) => deal.shop));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/deals/mine — every deal of the logged-in owner's shop
const getMyDeals = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) {
      return res.status(200).json([]);
    }

    const deals = await Deal.find({ shop: shop._id }).sort({ createdAt: -1 });
    res.status(200).json(deals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/deals/:id — one deal, with its shop
const getDeal = async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id).populate('shop', 'name type area address');
    if (!deal || !deal.shop) {
      return res.status(404).json({ message: 'Deal not found' });
    }
    res.status(200).json(deal);
  } catch (error) {
    res.status(404).json({ message: 'Deal not found' });
  }
};

// POST /api/deals
const createDeal = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) {
      return res.status(400).json({ message: 'Create your shop first' });
    }

    const problem = checkDeal(req.body);
    if (problem) {
      return res.status(400).json({ message: problem });
    }

    const { title, description, originalPrice, discountedPrice, quantity, pickupFrom, pickupTo } = req.body;

    const deal = await Deal.create({
      shop: shop._id,
      title,
      description,
      originalPrice,
      discountedPrice,
      quantity,
      quantityLeft: quantity, // starts equal to the quantity
      pickupFrom,
      pickupTo,
    });

    res.status(201).json(deal);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Finds a deal and checks that it belongs to this owner's shop
const findOwnDeal = async (dealId, ownerId) => {
  const shop = await Shop.findOne({ owner: ownerId });
  const deal = await Deal.findById(dealId);
  if (!deal || !shop || !deal.shop.equals(shop._id)) {
    return null;
  }
  return deal;
};

// PUT /api/deals/:id
const updateDeal = async (req, res) => {
  try {
    const deal = await findOwnDeal(req.params.id, req.user.id);
    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    const problem = checkDeal(req.body);
    if (problem) {
      return res.status(400).json({ message: problem });
    }

    const { title, description, originalPrice, discountedPrice, quantity, pickupFrom, pickupTo } = req.body;

    // Portions already reserved stay reserved: only the difference changes what is left
    const reserved = deal.quantity - deal.quantityLeft;
    if (Number(quantity) < reserved) {
      return res.status(400).json({ message: `${reserved} portions are already reserved` });
    }

    deal.title = title;
    deal.description = description;
    deal.originalPrice = originalPrice;
    deal.discountedPrice = discountedPrice;
    deal.quantity = quantity;
    deal.quantityLeft = Number(quantity) - reserved;
    deal.pickupFrom = pickupFrom;
    deal.pickupTo = pickupTo;
    await deal.save();

    res.status(200).json(deal);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/deals/:id
const deleteDeal = async (req, res) => {
  try {
    const deal = await findOwnDeal(req.params.id, req.user.id);
    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    await deal.deleteOne();
    res.status(200).json({ message: 'Deal deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTodaysDeals, getMyDeals, getDeal, createDeal, updateDeal, deleteDeal };
