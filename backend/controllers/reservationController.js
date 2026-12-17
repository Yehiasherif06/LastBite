const Reservation = require('../models/Reservation');
const Deal = require('../models/Deal');

// Use case 4: Reserve and cancel a deal (customer)

// A pickup code like LB-4821 that no other reservation is using
const newPickupCode = async () => {
  while (true) {
    const code = `LB-${Math.floor(1000 + Math.random() * 9000)}`;
    const taken = await Reservation.exists({ pickupCode: code });
    if (!taken) return code;
  }
};

// POST /api/reservations   body: { dealId, quantity }
const reserveDeal = async (req, res) => {
  try {
    if (req.user.role !== 'customer') {
      return res.status(403).json({ message: 'Only customers can reserve deals' });
    }

    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'Choose at least 1 portion' });
    }

    const deal = await Deal.findById(req.body.dealId).populate('shop', 'name address');
    if (!deal || !deal.shop) {
      return res.status(404).json({ message: 'Deal not found' });
    }
    if (new Date(deal.pickupTo) < new Date()) {
      return res.status(400).json({ message: 'The pickup window for this deal has ended' });
    }

    // Take the portions only if enough are still left. Doing the check and the
    // change in one step stops two customers from taking the last portion.
    const updated = await Deal.findOneAndUpdate(
      { _id: deal._id, quantityLeft: { $gte: quantity } },
      { $inc: { quantityLeft: -quantity } },
      { returnDocument: 'after' }
    );
    if (!updated) {
      const fresh = await Deal.findById(deal._id);
      const quantityLeft = fresh?.quantityLeft ?? 0;
      return res.status(400).json({ message: `Only ${quantityLeft} left`, quantityLeft });
    }

    const reservation = await Reservation.create({
      customer: req.user.id,
      deal: deal._id,
      shop: deal.shop._id,
      quantity,
      pickupCode: await newPickupCode(),
    });

    res.status(201).json({
      _id: reservation._id,
      pickupCode: reservation.pickupCode,
      quantity: reservation.quantity,
      totalPrice: Number((quantity * updated.discountedPrice).toLocaleString('en-US', {
        maximumFractionDigits: 2,
        useGrouping: false,
      })),
      status: reservation.status,
      dealTitle: deal.title,
      shopName: deal.shop.name,
      shopAddress: deal.shop.address,
      pickupFrom: deal.pickupFrom,
      pickupTo: deal.pickupTo,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/reservations/mine — the logged-in customer's reservations
const getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ customer: req.user.id })
      .populate('deal', 'title pickupFrom pickupTo')
      .populate('shop', 'name address')
      .sort({ createdAt: -1 });

    res.status(200).json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/reservations/:id/cancel — only while it is still "reserved"
const cancelReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation || !reservation.customer.equals(req.user.id)) {
      return res.status(404).json({ message: 'Reservation not found' });
    }
    if (reservation.status !== 'reserved') {
      return res.status(400).json({ message: 'Only a reservation that is still waiting can be cancelled' });
    }

    reservation.status = 'cancelled';
    reservation.statusChangedAt = new Date();
    await reservation.save();

    // The portions go back to the deal
    await Deal.findByIdAndUpdate(reservation.deal, { $inc: { quantityLeft: reservation.quantity } });

    res.status(200).json(reservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { reserveDeal, getMyReservations, cancelReservation };
