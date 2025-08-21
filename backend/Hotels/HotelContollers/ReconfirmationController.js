const { agentsequelize, HotelsBookings, Bookings, Agents } = require('../../models/index');
const axios = require('axios');
const crypto = require('crypto');

// Hotelbeds API config
const HOTELBEDS_API_KEY = process.env.HOTELBEDS_API_KEY;
const HOTELBEDS_SECRET = process.env.HOTELBEDS_SECRET;
const HOTELBEDS_API_URL = 'https://api.test.hotelbeds.com/hotel-api/1.0/bookings';

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 10 * 60 * 1000; // 10 minutes between retries

// Helper: Generate Hotelbeds signature
const generateSignature = () => {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = crypto
    .createHash('sha256')
    .update(HOTELBEDS_API_KEY + HOTELBEDS_SECRET + timestamp.toString())
    .digest('hex');
  console.log('Generated Signature:', { signature, timestamp });
  return { signature, timestamp };
};

// Helper: Make Hotelbeds API request
const makeHotelbedsRequest = async (method, url, config) => {
  try {
    console.log(`Making ${method} request to ${url}`);
    const response = await axios({ method, url, ...config });
    console.log(`Hotelbeds response for ${url}:`, response.data);
    return response;
  } catch (err) {
    console.error(`Error in ${method} ${url}:`, err.response?.data || err.message);
    throw err;
  }
};

// Fetch Reconfirmation Numbers from Hotelbeds API
const fetchReconfirmationNumbers = async (bookingId) => {
  try {
    const { signature } = generateSignature();
    const from = 1;
    const to = 2;
    const references = bookingId;
    const url = `${HOTELBEDS_API_URL}/reconfirmations?from=${from}&to=${to}&references=${references}`;
    console.log(`Fetching reconfirmation numbers from: ${url}`);

    const response = await makeHotelbedsRequest('GET', url, {
      headers: {
        'Api-key': HOTELBEDS_API_KEY,
        'X-Signature': signature,
        'Accept': 'application/json',
      },
    });

    const reconfirmationData = response.data.bookings?.[0] || {};
    if (!reconfirmationData.reconfirmationNumber) {
      console.log(`No reconconfirmation number found for booking ${bookingId}`);
      return null;
    }

    return {
      bookingId: reconfirmationData.reference,
      reconfirmationNumber: reconfirmationData.reconfirmationNumber,
      supplierReconfirmationNumber: reconfirmationData.supplierReconfirmationNumber || null,
      receivedAt: reconfirmationData.receivedDate || new Date().toISOString(),
    };
  } catch (err) {
    console.error(`Error fetching reconfirmation numbers for booking ${bookingId}:`, {
      message: err.message,
      stack: err.stack,
      response: err.response?.data,
    });
    return null;
  }
};

// Helper: Retry fetching reconfirmation numbers
const retryFetchReconfirmation = async (bookingId, checkIn, checkOut, retriesLeft = MAX_RETRIES) => {
  if (retriesLeft <= 0) {
    console.log(`Max retries reached for booking ${bookingId}. Giving up.`);
    return;
  }

  const reconfirmationData = await fetchReconfirmationNumbers(bookingId);
  if (reconfirmationData) {
    await updateReconfirmationNumbers(
      reconfirmationData.bookingId,
      reconfirmationData.reconfirmationNumber,
      reconfirmationData.supplierReconfirmationNumber,
      reconfirmationData.receivedAt
    );
    console.log(`Successfully processed reconfirmation for booking ${bookingId}`);
  } else {
    console.log(`No reconfirmation data available for booking ${bookingId}. Retrying in ${RETRY_DELAY_MS / 1000} seconds (${retriesLeft - 1} retries left).`);
    setTimeout(() => {
      retryFetchReconfirmation(bookingId, checkIn, checkOut, retriesLeft - 1);
    }, RETRY_DELAY_MS);
  }
};

// Internal Trigger for Reconfirmation
const triggerReconfirmation = async (bookingId, clientReference, agentId) => {
  try {
    console.log(`Reconfirmation check triggered for booking ${bookingId}, clientReference ${clientReference}, agentId ${agentId}`);

    if (!agentId) {
      console.error('Authentication failed: No agentId provided');
      throw new Error('Agent ID is required');
    }

    const agent = await Agents.findOne({ where: { agentId: agentId }, attributes: ['username'] });
    if (!agent) {
      console.log(`Agent ${agentId} not found`);
      throw new Error(`Agent ${agentId} not found`);
    }

    const booking = await HotelsBookings.findOne({
      where: { booking_id: bookingId, client_reference: clientReference, agent_id: agentId },
      attributes: ['booking_id', 'check_in', 'check_out'],
      logging: console.log,
    });

    if (!booking) {
      console.log(`Booking ${bookingId} not found for clientReference ${clientReference} and agentId ${agentId}`);
      throw new Error(`Booking ${bookingId} not found`);
    }

    const { check_in, check_out } = booking;
    await retryFetchReconfirmation(bookingId, check_in, check_out);
  } catch (err) {
    console.error(`Error in triggerReconfirmation for booking ${bookingId}:`, {
      message: err.message,
      stack: err.stack,
    });
    throw err;
  }
};

// Express Route: Trigger Reconfirmation Check
const triggerReconfirmationCheck = async (req, res) => {
  try {
    const { booking_ids } = req.body;
    const agentId = req.user?.id;
    const agentUniqueKey = req.user?.agentUniqueKey;

    if (!agentId || !agentUniqueKey) {
      console.error('Authentication failed: No agentId or agentUniqueKey in req.user');
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const agent = await Agents.findOne({ where: { agentId: agentId }, attributes: ['username'] });
    if (!agent) {
      console.error(`Agent ${agentId} not found`);
      return res.status(404).json({ error: 'Agent not found' });
    }

    if (!Array.isArray(booking_ids) || booking_ids.length === 0) {
      console.error('Invalid or missing booking_ids in request body:', req.body);
      return res.status(400).json({ error: 'Invalid or missing booking_ids' });
    }

    console.log(`Reconfirmation check triggered for bookings: ${booking_ids.join(', ')}`);

    await new Promise(resolve => setTimeout(resolve, 1000));

    for (const bookingId of booking_ids) {
      const booking = await HotelsBookings.findOne({
        where: { booking_id: bookingId, client_reference: agentUniqueKey, agent_id: agentId },
        attributes: ['booking_id', 'check_in', 'check_out'],
        logging: console.log,
      });

      if (!booking) {
        console.error(`Booking ${bookingId} not found for agentId ${agentId} and clientReference ${agentUniqueKey}`);
        continue;
      }

      const bookingRecord = await Bookings.findOne({
        where: { booking_id: bookingId, reference_table: 'hotels_bookings' },
        attributes: ['booking_id'],
        logging: console.log,
      });

      if (!bookingRecord) {
        console.error(`Booking ${bookingId} not found in Bookings table`);
        continue;
      }

      const { check_in, check_out } = booking;
      console.log(`Booking found: ${bookingId}, check_in ${check_in}, check_out ${check_out}, client_reference ${agentUniqueKey}`);
      await retryFetchReconfirmation(bookingId, check_in, check_out);
    }

    return res.status(200).json({ message: `Reconfirmation check triggered for bookings: ${booking_ids.join(', ')}` });
  } catch (err) {
    console.error(`Error in triggerReconfirmationCheck:`, {
      message: err.message,
      stack: err.stack,
    });
    return res.status(500).json({ error: 'Failed to trigger reconfirmation check' });
  }
};

// Internal Function to Update Reconfirmation Numbers
const updateReconfirmationNumbers = async (bookingId, reconconfirmationNumber, supplierReconfirmationNumber, receivedAt) => {
  await agentsequelize.transaction(async (t) => {
    try {
      if (!bookingId || !reconfirmationNumber) {
        throw new Error('bookingId and reconfirmationNumber are required');
      }

      const booking = await HotelsBookings.findOne({
        where: { booking_id: bookingId },
        attributes: ['booking_id', 'booking_updates'],
        transaction: t,
        logging: console.log,
      });

      if (!booking) {
        console.log(`Booking ${bookingId} not found in HotelsBookings`);
        throw new Error(`Booking ${bookingId} not found`);
      }

      const bookingRecord = await Bookings.findOne({
        where: { booking_id: bookingId, reference_table: 'hotels_bookings' },
        attributes: ['booking_id'],
        transaction: t,
        logging: console.log,
      });

      if (!bookingRecord) {
        console.log(`Booking ${bookingId} not found in Bookings table`);
        throw new Error(`Booking ${bookingId} not found in Bookings table`);
      }

      const bookingUpdates = Array.isArray(booking.booking_updates) ? booking.booking_updates : [];
      bookingUpdates.push({
        reconfirmation_number: reconconfirmationNumber,
        supplier_reconfirmation_number: supplierReconfirmationNumber || null,
        received_at: receivedAt || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      await booking.update({
        reconconfirmation_number: reconconfirmationNumber,
        booking_updates: bookingUpdates,
      }, { transaction: t, logging: console.log });

      console.log(`Updated reconconfirmation for booking ${bookingId}`);
    } catch (err) {
      console.error('Error in updateReconfirmationNumbers:', {
        message: err.message,
        stack: err.stack,
        bookingId,
      });
      throw err;
    }
  });
};

// Express Route: Manual Update Reconfirmation Numbers
const manualUpdateReconfirmationNumbers = async (req, res) => {
  try {
    const { bookingId, reconfirmationNumber, supplierReconfirmationNumber, receivedAt } = req.body;
    const agentId = req.user?.id;
    const agentUniqueKey = req.user?.agentUniqueKey;

    if (!agentId || !agentUniqueKey) {
      console.error('Authentication failed: No agentId or agentUniqueKey in req.user');
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const agent = await Agents.findOne({ where: { agentId: agentId }, attributes: ['username'] });
    if (!agent) {
      console.error(`Agent ${agentId} not found`);
      return res.status(404).json({ error: 'Agent not found' });
    }

    const booking = await HotelsBookings.findOne({
      where: { booking_id: bookingId, client_reference: agentUniqueKey, agent_id: agentId },
      attributes: ['booking_id', 'client_reference'],
      logging: console.log,
    });

    if (!booking) {
      console.log(`Booking ${bookingId} not found for agentId ${agentId} and clientReference ${agentUniqueKey}`);
      return res.status(404).json({ error: `Booking ${bookingId} not found or not authorized` });
    }

    const bookingRecord = await Bookings.findOne({
      where: { booking_id: bookingId, reference_table: 'hotels_bookings' },
      attributes: ['booking_id'],
      logging: console.log,
    });

    if (!bookingRecord) {
      console.log(`Booking ${bookingId} not found in Bookings table`);
      return res.status(404).json({ error: `Booking ${bookingId} not found in Bookings table` });
    }

    await updateReconfirmationNumbers(bookingId, reconconfirmationNumber, supplierReconfirmationNumber, receivedAt);
    return res.status(200).json({ message: `Reconfirmation updated for booking ${bookingId}` });
  } catch (err) {
    console.error('Error in manualUpdateReconfirmationNumbers:', {
      message: err.message,
      stack: err.stack,
      bookingId: req.body?.bookingId,
    });
    return res.status(500).json({ error: 'Failed to update reconfirmation' });
  }
};

// Express Route: Get Reconfirmation for a Booking
const getReconfirmation = async (req, res) => {
  try {
    const { booking_id } = req.params;
    const agentId = req.user?.id;
    const agentUniqueKey = req.user?.agentUniqueKey;

    if (!agentId || !agentUniqueKey) {
      console.error('Authentication failed: No agentId or agentUniqueKey in req.user');
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const agent = await Agents.findOne({ where: { agentId: agentId }, attributes: ['username'] });
    if (!agent) {
      console.error(`Agent ${agentId} not found`);
      return res.status(404).json({ error: 'Agent not found' });
    }

    let booking = await HotelsBookings.findOne({
      where: { booking_id, client_reference: agentUniqueKey, agent_id: agentId },
      attributes: ['booking_id', 'reconfirmation_number', 'booking_updates', 'client_reference'],
      logging: console.log,
    });

    if (!booking) {
      console.log(`Booking ${booking_id} not found for agentId ${agentId} and clientReference ${agentUniqueKey}. Trying with booking_id only.`);
      booking = await HotelsBookings.findOne({
        where: { booking_id },
        attributes: ['booking_id', 'reconfirmation_number', 'booking_updates', 'client_reference'],
        logging: console.log,
      });

      if (!booking) {
        console.log(`Booking ${booking_id} not found in HotelsBookings`);
        return res.status(404).json({ error: `Booking ${booking_id} not found` });
      }

      console.log(`Found booking ${booking_id} with client_reference ${booking.client_reference}`);
    }

    const bookingRecord = await Bookings.findOne({
      where: { booking_id, reference_table: 'hotels_bookings' },
      attributes: ['booking_id'],
      logging: console.log,
    });

    if (!bookingRecord) {
      console.log(`Booking ${booking_id} not found in Bookings table`);
      return res.status(404).json({ error: `Booking ${booking_id} not found in Bookings table` });
    }

    if (booking.reconfirmation_number) {
      const latestUpdate = Array.isArray(booking.booking_updates) && booking.booking_updates.length > 0
        ? booking.booking_updates[booking.booking_updates.length - 1]
        : {};
      console.log(`Found reconfirmation for booking ${booking_id}:`, {
        reconconfirmation_number: booking.reconfirmation_number,
        client_reference: booking.client_reference,
        ...latestUpdate,
      });
      return res.status(200).json({
        reconfirmation: {
          booking_id,
          reconfirmation_number: booking.reconfirmation_number,
          supplier_reconfirmation_number: latestUpdate.supplier_reconfirmation_number || null,
          received_at: latestUpdate.received_at || null,
        },
      });
    }

    console.log(`No reconfirmation number available for booking ${booking_id}`);
    return res.status(404).json({
      error: `No reconfirmation number available for booking ${booking_id}. Awaiting Hotelbeds API response.`,
    });
  } catch (err) {
    console.error('Error in getReconfirmation:', {
      message: err.message,
      stack: err.stack,
      booking_id: req.params?.booking_id,
    });
    return res.status(500).json({ error: 'Failed to fetch reconfirmation' });
  }
};

module.exports = { triggerReconfirmationCheck, triggerReconfirmation, manualUpdateReconfirmationNumbers, getReconfirmation };