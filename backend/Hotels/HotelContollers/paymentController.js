const { createBooking } = require('./bookingController');

// Create Booking with Balance Deduction
const createBookingWithDeduction = async (req, res) => {
  try {
    const { holder, rooms, clientReference, netAmount, discountedAmount, totalAmount, taxes } = req.body;
    const agentId = req.agent?.id;

    if (!agentId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Validate required fields
    if (!holder || !holder.name || !holder.surname || !holder.email || !holder.phone) {
      return res.status(400).json({ error: 'Missing or incomplete holder details' });
    }

    if (!rooms || !Array.isArray(rooms) || rooms.length === 0 || !rooms[0].rateKey) {
      return res.status(400).json({ error: 'Missing or invalid rooms data' });
    }

    if (typeof netAmount !== 'number' || netAmount <= 0) {
      return res.status(400).json({ error: 'Invalid or missing netAmount' });
    }
    if (typeof discountedAmount !== 'number' || discountedAmount < 0) {
      return res.status(400).json({ error: 'Invalid or missing discountedAmount' });
    }
    if (typeof totalAmount !== 'number' || totalAmount <= 0) {
      return res.status(400).json({ error: 'Invalid or missing totalAmount' });
    }
    if (typeof taxes !== 'number' || taxes < 0) {
      return res.status(400).json({ error: 'Invalid or missing taxes' });
    }

    for (const room of rooms) {
      if (!room.paxes || !Array.isArray(room.paxes) || room.paxes.length === 0) {
        return res.status(400).json({ error: 'Missing paxes data for room' });
      }
      for (const pax of room.paxes) {
        if (!pax.name || !pax.type || !pax.roomId || (pax.type === 'CH' && !pax.age)) {
          return res.status(400).json({ error: 'Invalid pax data' });
        }
      }
    }

    // Prepare request for createBooking
    const bookingReq = {
      auth: req.auth,
      agent: req.agent,
      body: {
        holder,
        rooms,
        clientReference,
        netAmount,
        discountedAmount,
        totalAmount,
        taxes,
      },
    };

    const bookingRes = {
      status: (code) => ({
        json: (data) => {
          if (code !== 200) throw new Error(data.error || 'Booking creation failed');
          res.json(data);
        },
      }),
    };

    await createBooking(bookingReq, bookingRes);
  } catch (err) {
    console.error('Error creating booking with deduction:', err.message, err.stack);
    res.status(500).json({
      error: `Failed to create booking: ${err.message}`,
    });
  }
};

module.exports = { createBookingWithDeduction };