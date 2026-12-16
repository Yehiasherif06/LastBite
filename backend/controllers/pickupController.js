const Reservation = require('../models/Reservation');
const Shop = require('../models/Shop');
const Deal = require('../models/Deal');

// Use case 5: Confirm pickups (shop owner)

// The ids of every shop this owner has
const ownerShopIds = async (ownerId) => {
  const shops = await Shop.find({ owner: ownerId }).select('_id');
  return shops.map((shop) => shop._id);
};

// GET /api/reservations/shop
// Every reservation for the owner's deals whose pickup window ends today or later,
// plus any that are still waiting from an earlier day.
const getShopReservations = async (req, res) => {
  try {
    const shopIds = await ownerShopIds(req.user.id);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const reservations = await Reservation.find({ shop: { $in: shopIds } })
      .populate('customer', 'name')
      .populate('deal', 'title pickupFrom pickupTo')
      .sort({ createdAt: -1 });

    const today = reservations.filter(
      (r) => r.status === 'reserved' || (r.deal && new Date(r.deal.pickupTo) >= startOfToday)
    );

    res.status(200).json(today);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Finds a reservation and checks that it belongs to one of this owner's shops
const findOwnReservation = async (reservationId, ownerId) => {
  const reservation = await Reservation.findById(reservationId).populate('deal');
  if (!reservation) {
    return { error: { status: 404, message: 'Reservation not found' } };
  }

  const shopIds = await ownerShopIds(ownerId);
  const isMine = shopIds.some((id) => id.equals(reservation.shop));
  if (!isMine) {
    return { error: { status: 403, message: 'This reservation is not for your shop' } };
  }

  if (reservation.status !== 'reserved') {
    return { error: { status: 400, message: 'This reservation is already done' } };
  }

  return { reservation };
};

// PATCH /api/reservations/:id/picked-up
const markPickedUp = async (req, res) => {
  try {
    const { reservation, error } = await findOwnReservation(req.params.id, req.user.id);
    if (error) {
      return res.status(error.status).json({ message: error.message });
    }

    reservation.status = 'picked_up';
    reservation.statusChangedAt = new Date();
    await reservation.save();

    res.status(200).json(reservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/reservations/:id/no-show
// Only after the pickup window has ended. The portions go back to the deal.
const markNoShow = async (req, res) => {
  try {
    const { reservation, error } = await findOwnReservation(req.params.id, req.user.id);
    if (error) {
      return res.status(error.status).json({ message: error.message });
    }

    if (reservation.deal && new Date(reservation.deal.pickupTo) > new Date()) {
      return res.status(400).json({ message: 'The pickup window has not ended yet' });
    }

    reservation.status = 'no_show';
    reservation.statusChangedAt = new Date();
    await reservation.save();

    if (reservation.deal) {
      await Deal.findByIdAndUpdate(reservation.deal._id, {
        $inc: { quantityLeft: reservation.quantity },
      });
    }

    res.status(200).json(reservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getShopReservations, markPickedUp, markNoShow };
