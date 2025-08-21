const { google } = require('googleapis');
const { adminsequelize, agentsequelize, HotelsBookings, Bookings, HotelsUsers, HotelsRates, Agents, AgentRegistrations } = require('../../models/index');
const { triggerReconfirmationCheck, triggerReconfirmation } = require('./ReconfirmationController');

// Hotelbeds API config
const HOTELBEDS_API_KEY = process.env.HOTELBEDS_API_KEY;
const HOTELBEDS_SECRET = process.env.HOTELBEDS_API_SECRET;
const HOTELBEDS_API_URL = 'https://api.test.hotelbeds.com/hotel-api/1.0/bookings';
const HOTELBEDS_CONTENT_API_URL = 'https://api.test.hotelbeds.com/hotel-content-api/1.0/hotels';

const axios = require('axios');
const crypto = require('crypto');

// Google Sheets API setup
const sheets = google.sheets('v4');
const GOOGLE_CREDS = process.env.GOOGLE_SERVICE_ACCOUNT;

const auth = new google.auth.GoogleAuth({
  credentials: JSON.parse(GOOGLE_CREDS),
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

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

// Helper: Convert currency to INR
const convertToINR = (amount, sourceCurrency) => {
  const rates = { USD: 83.5, EUR: 90.0, GBP: 108.0, INR: 1.0 };
  const rate = rates[sourceCurrency] || 1;
  return (amount * rate).toFixed(2);
};

// Helper: Fetch room images
const fetchRoomImages = async (hotelCode, roomCode, signature, bookingId) => {
  try {
    console.log(`Fetching images for hotel ${hotelCode}, room ${roomCode}, booking ${bookingId}`);
    const response = await makeHotelbedsRequest(
      'GET',
      `${HOTELBEDS_CONTENT_API_URL}?codes=${hotelCode}&fields=images`,
      {
        headers: {
          'Api-key': HOTELBEDS_API_KEY,
          'X-Signature': signature,
          'Accept': 'application/json',
        },
      }
    );

    const hotels = response.data.hotels || [];
    const hotel = hotels.find(h => h.code == hotelCode) || {};
    console.log('Content API images:', JSON.stringify(hotel.images || [], null, 2));

    const roomImages = (hotel.images || []).filter(img => img.roomCode === roomCode);

    if (!roomImages.length) {
      console.warn(`No images found for hotel ${hotelCode}, room ${roomCode}`);
    }

    return roomImages.map((img, index) => ({
      id: index + 1,
      booking_id: bookingId,
      hotel_code: hotelCode,
      room_code: img.roomCode,
      image_path: img.path.startsWith('http') ? img.path : `https://photos.hotelbeds.com/giata/${img.path}`,
      image_type: img.imageTypeCode || 'HAB',
    }));
  } catch (err) {
    console.error(`Error fetching images for hotel ${hotelCode}, room ${roomCode}:`, err.message);
    return [];
  }
};

// Helper: Append booking data to Google Sheet
const appendToGoogleSheet = async (booking) => {
  try {
    console.log('Attempting to append booking data to Google Sheet:', {
      bookingId: booking.reference || 'N/A',
      spreadsheetId: process.env.GOOGLE_SHEET_ID || 'Not set',
      keyFilePath: process.env.GOOGLE_SERVICE_ACCOUNT || 'Not set',
    });

    if (!process.env.GOOGLE_SHEET_ID || !process.env.GOOGLE_SERVICE_ACCOUNT) {
      console.error('Missing Google Sheets API credentials:', {
        GOOGLE_SHEET_ID: process.env.GOOGLE_SHEET_ID ? 'Set' : 'Not set',
        GOOGLE_SERVICE_ACCOUNT: process.env.GOOGLE_SERVICE_ACCOUNT ? 'Set' : 'Not set',
      });
      return;
    }

    const spreadsheetId = process.env.GOOGLE_SHEET_ID;
    const sheetName = 'Sheet1';
    const range = `${sheetName}!A1:X1`;

    const columnNames = [
      'Reference',
      'Client Reference',
      'Creation Date',
      'Creation User',
      'Status',
      'Holder Name',
      'Holder Surname',
      'Holder Email',
      'Holder Phone',
      'Hotel Name',
      'Hotel Code',
      'Check In',
      'Check Out',
      'Category Name',
      'Destination Name',
      'Total Net',
      'Pending Amount',
      'Amount',
      'Discounted Amount',
      'Taxes',
      'Currency',
      'Remark',
      'Reconfirmation Number',
      'Payment Details',
    ];

    let headersExist = false;
    try {
      const response = await sheets.spreadsheets.values.get({
        auth: auth,
        spreadsheetId: spreadsheetId,
        range: range,
      });
      const data = response.data.values ? response.data.values[0] : [];
      headersExist = data && data.join(',') === columnNames.join(',');
      console.log('Header check:', { headersExist });
    } catch (error) {
      console.log('Error checking headers exist:', error.message);
    }

    if (!headersExist) {
      console.log('Adding column headers to Google Sheet:', columnNames.join(','));
      await sheets.spreadsheets.values.update({
        auth: auth,
        spreadsheetId: spreadsheetId,
        range: range,
        valueInputOption: 'RAW',
        resource: {
          values: [columnNames],
        },
      });
      console.log('Column headers written successfully');
    }

    const rowData = [
      booking.reference || 'N/A',
      booking.clientReference || 'N/A',
      booking.creationDate || new Date().toISOString().split('T')[0],
      booking.creationUser || 'N/A',
      booking.status || 'CONFIRMED',
      booking.holder?.name || 'N/A',
      booking.holder?.surname || 'N/A',
      booking.holder?.email || 'N/A',
      booking.holder?.phone || 'N/A',
      booking.hotel?.name || 'N/A',
      booking.hotel?.code || 'N/A',
      booking.hotel?.checkIn || 'N/A',
      booking.hotel?.checkOut || 'N/A',
      booking.hotel?.categoryName || 'N/A',
      booking.hotel?.destinationName || 'N/A',
      booking.totalNet?.toString() || '0.0',
      booking.pendingAmount?.toString() || '0.0',
      booking.amount?.toString() || '0.0',
      booking.discounted_amount?.toString() || '0.0',
      booking.taxes ? JSON.stringify(booking.taxes) : '0.0',
      booking.currency || 'INR',
      booking.remark || 'N/A',
      booking.reconfirmationNumber || 'N/A',
      booking.paymentDetails?.payment_id || 'N/A',
    ];

    console.log('Prepared rowData for Google Sheet:', rowData);

    const appendRange = `${sheetName}!A2:X`;
    const response = await sheets.spreadsheets.values.append({
      auth,
      spreadsheetId,
      range: appendRange,
      valueInputOption: 'RAW',
      resource: {
        values: [rowData],
      },
    });

    console.log('Successfully appended booking data to Google Sheet:', {
      bookingId: booking.reference,
      spreadsheetId,
      response: response.data?.updates || 'No update details',
    });
  } catch (err) {
    console.error('Error appending to Google Sheet:', {
      errorMessage: err.message,
      errorStack: err.stack,
      bookingId: booking.reference || 'N/A',
      spreadsheetId: process.env.GOOGLE_SHEET_ID || 'Not set',
    });
  }
};

// Create Booking
const createBooking = async (req, res) => {
  await adminsequelize.transaction(async (t1) => {
    await agentsequelize.transaction(async (t2) => {
      try {
        console.log('Booking Request Body:', JSON.stringify(req.body, null, 2));
        const { holder, rooms, clientReference, netAmount, discountedAmount, totalAmount, taxes } = req.body;
        const agentId = req.user?.id;
        const agentUniqueKey = req.user?.agentUniqueKey;

        if (!agentId || !agentUniqueKey) {
          console.error('Authentication failed: No agentId or agentUniqueKey in req.user');
          return res.status(401).json({ error: 'User not authenticated' });
        }

        // Fetch agent from Agents table
        const agent = await Agents.findOne({
          where: { agentId: agentId },
          attributes: ['agentId', 'username', 'amount', 'email'],
          transaction: t2,
        });
        console.log('Agent instance:', agent?.toJSON());
        if (!agent || !agent.id) {
          console.error('Agent not found or missing id for ID:', agentId);
          return res.status(404).json({ error: 'Agent not found' });
        }
        const agentUsername = agent.username;
        const agentBalance = parseFloat(agent.amount) || 0;
        const agentEmail = agent.email;

        // Fetch agent from AgentRegistrations table
        const agentRegistration = await AgentRegistrations.findOne({
          where: { email: agentEmail },
          attributes: ['id', 'amount'],
          transaction: t1,
        });
        if (!agentRegistration) {
          console.error('AgentRegistration not found for email:', agentEmail);
          return res.status(404).json({ error: 'Agent registration not found' });
        }
        const agentRegistrationBalance = parseFloat(agentRegistration.amount) || 0;

        // Check balances
        if (agentBalance === 0 || agentRegistrationBalance === 0) {
          return res.status(400).json({ error: 'Insufficient balance in one or both accounts. Please add funds to proceed.' });
        }
        if (agentBalance < totalAmount || agentRegistrationBalance < totalAmount) {
          const remainingAgent = totalAmount - agentBalance;
          const remainingRegistration = totalAmount - agentRegistrationBalance;
          return res.status(400).json({
            error: `Insufficient balance. Add ${Math.max(remainingAgent, remainingRegistration)} INR more to both accounts to proceed.`,
          });
        }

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

        let updatedRooms = [...rooms];
        const { signature } = generateSignature();
        const hasRecheck = rooms.some((room) => !room.rateType || room.rateType === 'RECHECK');
        if (hasRecheck) {
          console.log('Performing rate recheck for rooms with rateType: RECHECK or missing rateType');
          const recheckPayload = {
            rooms: rooms.map((room) => ({
              rateKey: room.rateKey,
            })),
          };

          const recheckResponse = await makeHotelbedsRequest(
            'POST',
            'https://api.test.hotelbeds.com/hotel-api/1.0/checkrates',
            {
              headers: {
                'Api-key': process.env.HOTELBEDS_API_KEY,
                'X-Signature': signature,
                'Accept': 'application/json',
                'Content-Type': 'application/json',
              },
              data: recheckPayload,
            }
          );

          if (!recheckResponse.data?.hotel?.rooms || !Array.isArray(recheckResponse.data.hotel.rooms)) {
            throw new Error('Invalid recheck response: No rooms data in hotel object');
          }

          updatedRooms = rooms.map((room, index) => {
            const recheckRoom = recheckResponse.data.hotel.rooms[index];
            if (!recheckRoom || !recheckRoom.rates || !recheckRoom.rates[0]?.rateKey) {
              throw new Error(`No valid rateKey for room at index ${index}`);
            }
            const newRate = recheckRoom.rates[0];
            const newAmount = parseFloat(newRate.net);
            const newAmountINR = convertToINR(newAmount, recheckResponse.data.hotel.currency || 'EUR');
            if (room.originalPrice && Math.abs(newAmountINR - room.originalPrice) / room.originalPrice > 0.02) {
              throw new Error(`Price for room at index ${index} has changed significantly: ${room.originalPrice} INR to ${newAmountINR} INR`);
            }
            return {
              ...room,
              rateKey: newRate.rateKey,
              originalPrice: newAmountINR,
              rateType: newRate.rateType || 'BOOKABLE',
            };
          });
        }

        const payload = {
          holder,
          rooms: updatedRooms.map((room) => ({
            rateKey: room.rateKey,
            paxes: room.paxes,
          })),
          clientReference: clientReference || agentUniqueKey,
          remark: 'Payment deducted from agent balance',
        };

        console.log('Booking Payload for Hotelbeds:', JSON.stringify(payload, null, 2));

        const response = await makeHotelbedsRequest(
          'POST',
          'https://api.test.hotelbeds.com/hotel-api/1.0/bookings',
          {
            headers: {
              'Api-key': process.env.HOTELBEDS_API_KEY,
              'X-Signature': signature,
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
            data: payload,
          }
        );

        const booking = response.data.booking;
        const bookingId = booking.reference || `1-${Date.now()}`;
        const sourceCurrency = booking.currency || 'EUR';
        const totalNet = parseFloat(booking.totalNet) || 0;
        const totalNetINR = parseFloat(convertToINR(totalNet, sourceCurrency));
        const hotelCode = booking.hotel?.code || 'UNKNOWN';
        const roomCode = booking.hotel?.rooms?.[0]?.code || 'DBL.ST';

        const images = await fetchRoomImages(hotelCode, roomCode, signature, bookingId);

        if (Math.abs(totalNetINR - netAmount) / netAmount > 0.02) {
          throw new Error(`Hotelbeds totalNet (${totalNetINR} INR) differs significantly from netAmount (${netAmount} INR)`);
        }

        const totalDiscount = rooms.reduce((sum, room) => sum + parseFloat(room.discount || 0), 0);
        const expectedDiscountedAmount = totalNetINR - totalDiscount;

        if (Math.abs(expectedDiscountedAmount - discountedAmount) / discountedAmount > 0.02) {
          throw new Error(`Discounted amount (${discountedAmount} INR) differs significantly from expected (${expectedDiscountedAmount} INR)`);
        }

        const convertedGuests = rooms.flatMap((room, roomIndex) =>
          room.paxes.map((pax, paxIndex) => ({
            type: pax.type || 'AD',
            name: pax.name || 'N/A',
            surname: pax.surname || 'N/A',
            age: pax.age || null,
            room_id: pax.roomId || roomIndex + 1,
          }))
        );

        const convertedRates = booking.hotel?.rooms?.flatMap((room, roomIndex) =>
          room.rates?.map((rate, rateIndex) => ({
            booking_id: bookingId,
            agent_id: agentId,
            room_id: room.id || roomIndex + 1,
            rate_class: rate.rateClass || 'NOR',
            net: rate.net ? parseFloat(convertToINR(rate.net, sourceCurrency)) : 0,
            selling_rate: rate.sellingRate ? parseFloat(convertToINR(rate.sellingRate, sourceCurrency)) : null,
            board_code: rate.boardCode || 'RO',
          })) || []
        );

        const convertedTaxes = convertedRates.flatMap((rate, rateIndex) =>
          rate.taxes?.taxes?.map((tax, taxIndex) => ({
            id: rateIndex * 100 + taxIndex + 1,
            booking_id: bookingId,
            room_id: rate.room_id,
            rate_id: rateIndex + 1,
            included: tax.included ? 1 : 0,
            amount: tax.amount ? parseFloat(convertToINR(tax.amount, sourceCurrency)) : 0,
            currency: 'INR',
          })) || []
        );

        const convertedBooking = {
          agent_id: agentId,
          booking_id: bookingId,
          client_reference: clientReference || agentUniqueKey,
          creation_date: booking.creationDate || new Date().toISOString().split('T')[0],
          creation_user: agentUsername,
          status: booking.status || 'CONFIRMED',
          hotel_name: booking.hotel?.name || 'Unknown Hotel',
          hotel_code: hotelCode,
          category_code: booking.hotel?.categoryCode || '3EST',
          category_name: booking.hotel?.categoryName || '3 STARS',
          destination_code: booking.hotel?.destinationCode || 'DEL',
          destination_name: booking.hotel?.destinationName || 'Delhi and NCR',
          zone_code: booking.hotel?.zoneCode || '1',
          zone_name: booking.hotel?.zoneName || 'Delhi',
          latitude: booking.hotel?.latitude || '28.545078',
          longitude: booking.hotel?.longitude || '77.123244',
          check_in: booking.hotel?.checkIn || null,
          check_out: booking.hotel?.checkOut || null,
          total_net: totalNetINR,
          pending_amount: parseFloat(convertToINR(booking.pendingAmount || totalNet, sourceCurrency)),
          currency: 'INR',
          source_currency: sourceCurrency,
          remark: booking.remark || 'Booking created successfully.',
          modification_cancellation: booking.modificationPolicies?.cancellation ? 1 : 0,
          modification_modification: booking.modificationPolicies?.modification ? 1 : 0,
          invoice_company_code: booking.invoiceCompany?.code || 'E14',
          invoice_company_name: booking.invoiceCompany?.company || 'HOTELBEDS S.L.U.',
          invoice_registration_number: booking.invoiceCompany?.registrationNumber || 'ESB57218372',
          supplier_name: booking.supplier?.name || 'HOTELBEDS DMCC',
          supplier_vat_number: booking.supplier?.vatNumber || '100035906500003',
          amount: totalAmount,
          discounted_amount: discountedAmount,
          taxes: convertedTaxes,
          update_count: 0,
          booking_updates: [],
          payments: [],
          images: images,
          remarketing_amount: 0,
        };

        const dbBooking = await HotelsBookings.create(convertedBooking, { transaction: t2 });

        // Deduct amount from both Agents and AgentRegistrations
        const newAgentBalance = agentBalance - totalAmount;
        const newAgentRegistrationBalance = agentRegistrationBalance - totalAmount;
        await agent.update({ amount: newAgentBalance }, { transaction: t2 });
        await agentRegistration.update({ amount: newAgentRegistrationBalance }, { transaction: t1 });

        // Insert holder and guests into HotelsUsers
        await HotelsUsers.create({
          booking_id: bookingId,
          agent_id: agentId,
          holder_name: holder.name || 'N/A',
          holder_surname: holder.surname || 'N/A',
          holder_email: holder.email || 'N/A',
          guests: convertedGuests,
        }, { transaction: t2 });

        // Insert rates into HotelsRates
        await HotelsRates.bulkCreate(convertedRates, { transaction: t2 });

        // Insert into Bookings table
        await Bookings.create({
          booking_id: bookingId,
          type_of_booking: 'HOTEL',
          reference_id: bookingId,
          reference_table: 'hotels_bookings',
          agent_id: agentId,
          amount: totalAmount,
        }, { transaction: t2 });

        await appendToGoogleSheet({
          ...convertedBooking,
          reference: convertedBooking.booking_id,
          paymentDetails: null,
          discounted_amount: convertedBooking.discounted_amount,
        });

        // Trigger reconfirmation with correct parameters
        await triggerReconfirmation(bookingId, clientReference || agentUniqueKey, agentId);

        console.log('Booking Response with Database Save:', JSON.stringify(convertedBooking, null, 2));
        return res.status(200).json({ booking: { ...convertedBooking, dbId: dbBooking.id } });
      } catch (err) {
        console.error('Error in createBooking:', err.message, err.stack);
        throw err;
      }
    });
  }).catch((err) => {
    console.error('Transaction rollback in createBooking:', err.message);
    res.status(err.status || 500).json({
      error: err.response?.data?.error?.message || `Failed to create booking: ${err.message}`,
    });
  });
};

// Cancel Booking
const cancelBooking = async (req, res) => {
  await agentsequelize.transaction(async (t) => {
    try {
      const { booking_id } = req.params;
      const agentId = req.user?.id;
      const agentUniqueKey = req.user?.agentUniqueKey;

      if (!agentId || !agentUniqueKey) {
        console.error('Authentication failed: No agentId or agentUniqueKey in req.user');
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const dbBooking = await HotelsBookings.findOne({
        where: { booking_id, agent_id: agentId },
        transaction: t,
      });

      if (!dbBooking) return res.status(404).json({ error: `Booking ${booking_id} not found` });

      if (!dbBooking.modification_cancellation) {
        return res.status(403).json({ error: 'Cancellation not allowed' });
      }

      const { signature } = generateSignature();
      await makeHotelbedsRequest(
        'DELETE',
        `${HOTELBEDS_API_URL}/${booking_id}?cancellationFlag=CANCELLATION`,
        {
          headers: {
            'Api-key': HOTELBEDS_API_KEY,
            'X-Signature': signature,
            'Accept': 'application/json',
          },
        }
      );

      await dbBooking.update({ status: 'CANCELLED' }, { transaction: t });

      // Update Bookings table to reflect cancellation
      await Bookings.update(
        { amount: 0 },
        { where: { booking_id, reference_table: 'hotels_bookings' }, transaction: t }
      );

      res.json({ message: `Booking ${booking_id} cancelled successfully` });
    } catch (err) {
      console.error('Error in cancelBooking:', err.message);
      throw err;
    }
  }).catch((err) => {
    console.error('Transaction rollback in cancelBooking:', err.message);
    res.status(err.response?.status || 500).json({ error: err.response?.data?.error || 'Failed to cancel booking' });
  });
};

// Update Booking
const updateBooking = async (req, res) => {
  await adminsequelize.transaction(async (t1) => {
    await agentsequelize.transaction(async (t2) => {
      try {
        const { booking_id } = req.params;
        const { holder, checkIn, checkOut, paxes, remark, rooms, netAmount, discountedAmount, totalAmount, taxes } = req.body;
        const agentId = req.user?.id;
        const agentUniqueKey = req.user?.agentUniqueKey;

        if (!agentId || !agentUniqueKey) {
          console.error('Authentication failed: No agentId or agentUniqueKey in req.user');
          return res.status(401).json({ error: 'User not authenticated' });
        }
        if (!holder || !holder.name || !holder.surname) return res.status(400).json({ error: 'Missing holder details' });
        if (!checkIn || !checkOut) return res.status(400).json({ error: 'Missing dates' });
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

        // Fetch agent from Agents table
        const agent = await Agents.findOne({
          where: { id: agentId },
          attributes: ['username', 'amount', 'email'],
          transaction: t2,
        });
        if (!agent) {
          console.error('Agent not found for ID:', agentId);
          return res.status(404).json({ error: 'Agent not found' });
        }
        const agentUsername = agent.username;
        const agentBalance = parseFloat(agent.amount) || 0;
        const agentEmail = agent.email;

        // Fetch agent from AgentRegistrations table
        const agentRegistration = await AgentRegistrations.findOne({
          where: { email: agentEmail },
          attributes: ['id', 'amount'],
          transaction: t1,
        });
        if (!agentRegistration) {
          console.error('AgentRegistration not found for email:', agentEmail);
          return res.status(404).json({ error: 'Agent registration not found' });
        }
        const agentRegistrationBalance = parseFloat(agentRegistration.amount) || 0;

        // Check balances
        if (agentBalance === 0 || agentRegistrationBalance === 0) {
          return res.status(400).json({ error: 'Insufficient balance in one or both accounts. Please add funds to proceed.' });
        }
        if (agentBalance < totalAmount || agentRegistrationBalance < totalAmount) {
          const remainingAgent = totalAmount - agentBalance;
          const remainingRegistration = totalAmount - agentRegistrationBalance;
          return res.status(400).json({
            error: `Insufficient balance. Add ${Math.max(remainingAgent, remainingRegistration)} INR more to both accounts to proceed.`,
          });
        }

        const dbBooking = await HotelsBookings.findOne({
          where: { booking_id, agent_id: agentId },
          transaction: t2,
        });

        if (!dbBooking) return res.status(404).json({ error: `Booking ${booking_id} not found` });
        if (!dbBooking.modification_modification) {
          return res.status(403).json({ error: 'Modification not allowed' });
        }

        const { signature } = generateSignature();
        let hotelbedsBooking = {};
        try {
          const response = await makeHotelbedsRequest(
            'GET',
            `${HOTELBEDS_API_URL}/${booking_id}`,
            {
              headers: {
                'Api-key': HOTELBEDS_API_KEY,
                'X-Signature': signature,
                'Accept': 'application/json',
              },
            }
          );
          hotelbedsBooking = response.data.booking || {};
        } catch (err) {
          console.error('Error fetching booking for update:', err.message);
        }

        const sourceCurrency = hotelbedsBooking.currency || dbBooking.source_currency || 'EUR';

        const updatePayload = {
          mode: 'UPDATE',
          booking: {
            reference: booking_id,
            clientReference: clientReference || agentUniqueKey,
            creationDate: hotelbedsBooking.creationDate || dbBooking.creation_date,
            creationUser: agentUsername,
            status: hotelbedsBooking.status || dbBooking.status,
            modificationPolicies: {
              cancellation: dbBooking.modification_cancellation,
              modification: dbBooking.modification_modification,
            },
            holder: {
              name: holder.name,
              surname: holder.surname,
              email: holder.email || 'N/A',
              phone: holder.phone || 'N/A',
            },
            hotel: {
              code: hotelbedsBooking.hotel?.code || dbBooking.hotel_code,
              name: hotelbedsBooking.hotel?.name || dbBooking.hotel_name,
              categoryCode: hotelbedsBooking.hotel?.categoryCode || dbBooking.category_code,
              categoryName: hotelbedsBooking.hotel?.categoryName || dbBooking.category_name,
              destinationCode: hotelbedsBooking.hotel?.destinationCode || dbBooking.destination_code,
              destinationName: hotelbedsBooking.hotel?.destinationName || dbBooking.destination_name,
              zoneCode: hotelbedsBooking.hotel?.zoneCode || dbBooking.zone_code,
              zoneName: hotelbedsBooking.hotel?.zoneName || dbBooking.zone_name,
              latitude: hotelbedsBooking.hotel?.latitude || dbBooking.latitude,
              longitude: hotelbedsBooking.hotel?.longitude || dbBooking.longitude,
              checkIn,
              checkOut,
              rooms: rooms.map((room, index) => ({
                rateKey: room.rateKey,
                paxes: room.paxes,
              })),
            },
            remark: remark || dbBooking.remark,
            invoiceCompany: {
              code: dbBooking.invoice_company_code,
              company: dbBooking.invoice_company_name,
              registrationNumber: dbBooking.invoice_company_registration_number,
            },
            totalNet: parseFloat(hotelbedsBooking.totalNet || dbBooking.total_net || 0),
            pendingAmount: parseFloat(hotelbedsBooking.pendingAmount || dbBooking.pending_amount || 0),
            currency: sourceCurrency,
          },
        };

        const response = await makeHotelbedsRequest(
          'PUT',
          `${HOTELBEDS_API_URL}/${booking_id}`,
          {
            headers: {
              'Api-key': HOTELBEDS_API_KEY,
              'X-Signature': signature,
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
            data: updatePayload,
          }
        );

        const updatedBooking = response.data.booking || {};
        const updatedSourceCurrency = updatedBooking.currency || sourceCurrency;
        const totalDiscount = rooms.reduce((sum, room) => sum + parseFloat(room.discount || 0), 0);
        const expectedDiscountedAmount = parseFloat((parseFloat(updatedBooking.totalNet || dbBooking.total_net || 0)) - totalDiscount);

        if (Math.abs(expectedDiscountedAmount - discountedAmount) / discountedAmount > 0.02) {
          throw new Error(`Discounted amount (${discountedAmount} INR) differs significantly from expected (${expectedDiscountedAmount} INR)`);
        }

        const newUpdateCount = dbBooking.update_count + 1;
        const bookingUpdates = dbBooking.booking_updates || [];
        bookingUpdates.push({
          id: newUpdateCount,
          booking_id: booking_id,
          update_count: newUpdateCount,
          check_in: dbBooking.check_in,
          check_out: dbBooking.check_out,
          status: dbBooking.status,
          remarketing_amount: dbBooking.remarketing_amount,
          taxes: dbBooking.taxes || [],
          total_net: dbBooking.total_net,
          currency: dbBooking.currency,
        });

        const convertedGuests = rooms.flatMap((room, roomIndex) =>
          room.paxes.map((pax, paxIndex) => ({
            type: pax.type || 'AD',
            name: pax.name || 'N/A',
            surname: pax.surname || 'N/A',
            age: pax.age || null,
            room_id: pax.roomId || roomIndex + 1,
          }))
        );

        const convertedRates = updatedBooking.hotel?.rooms?.flatMap((room, roomIndex) =>
          room.rates?.map((rate, rateIndex) => ({
            booking_id: booking_id,
            agent_id: agentId,
            room_id: room.id || roomIndex + 1,
            rate_class: rate.rateClass || 'NOR',
            net: rate.net ? parseFloat(convertToINR(rate.net, updatedSourceCurrency)) : 0,
            selling_rate: rate.sellingRate ? parseFloat(convertToINR(rate.sellingRate, updatedSourceCurrency)) : null,
            board_code: rate.boardCode || 'RO',
          })) || []
        );

        const convertedTaxes = convertedRates.flatMap((rate, rateIndex) =>
          rate.taxes?.taxes?.map((tax, taxIndex) => ({
            id: rateIndex * 100 + taxIndex + 1,
            booking_id: booking_id,
            room_id: rate.room_id,
            rate_id: rateIndex + 1,
            included: tax.included ? 1 : 0,
            amount: tax.amount ? parseFloat(convertToINR(tax.amount, updatedSourceCurrency)) : 0,
            currency: 'INR',
          })) || []
        );

        const hotelCode = updatedBooking.hotel?.code || dbBooking.hotel_code;
        const roomCode = updatedBooking.hotel?.rooms?.[0]?.code || 'DBL.ST';
        const images = await fetchRoomImages(hotelCode, roomCode, signature, booking_id);

        // Delete existing guests for this booking
        await HotelsUsers.destroy({
          where: { booking_id, agent_id: agentId },
          transaction: t2,
        });

        // Insert new holder and guests into HotelsUsers
        await HotelsUsers.create({
          booking_id: booking_id,
          agent_id: agentId,
          holder_name: holder.name || 'N/A',
          holder_surname: holder.surname || 'N/A',
          holder_email: holder.email || 'N/A',
          guests: convertedGuests,
        }, { transaction: t2 });

        // Delete existing rates for this booking
        await HotelsRates.destroy({
          where: { booking_id, agent_id: agentId },
          transaction: t2,
        });

        // Insert new rates into HotelsRates
        await HotelsRates.bulkCreate(convertedRates, { transaction: t2 });

        // Deduct updated amount from both Agents and AgentRegistrations
        const newAgentBalance = agentBalance - totalAmount;
        const newAgentRegistrationBalance = agentRegistrationBalance - totalAmount;
        await agent.update({ amount: newAgentBalance }, { transaction: t2 });
        await agentRegistration.update({ amount: newAgentRegistrationBalance }, { transaction: t1 });

        await dbBooking.update(
          {
            check_in: checkIn,
            check_out: checkOut,
            status: updatedBooking.status || dbBooking.status,
            remark: remark || dbBooking.remark,
            total_net: parseFloat(convertToINR(updatedBooking.totalNet || dbBooking.total_net || 0, updatedSourceCurrency)),
            pending_amount: parseFloat(convertToINR(updatedBooking.pendingAmount || dbBooking.pending_amount || 0, updatedSourceCurrency)),
            currency: 'INR',
            amount: totalAmount,
            discounted_amount: discountedAmount,
            taxes: convertedTaxes,
            update_count: newUpdateCount,
            booking_updates: bookingUpdates,
            payments: dbBooking.payments || [],
            images: images,
          },
          { transaction: t2 }
        );

        // Upsert into Bookings table
        await Bookings.upsert(
          {
            booking_id: booking_id,
            type_of_booking: 'HOTEL',
            reference_id: booking_id,
            reference_table: 'hotels_bookings',
            agent_id: agentId,
            amount: totalAmount,
          },
          { transaction: t2 }
        );

        const formattedBooking = {
          reference: updatedBooking.reference || booking_id,
          clientReference: clientReference || agentUniqueKey,
          creationDate: updatedBooking.creationDate || dbBooking.creation_date,
          creationUser: agentUsername,
          status: updatedBooking.status || dbBooking.status,
          modificationPolicies: {
            cancellation: updatedBooking.modificationPolicies?.cancellation ?? dbBooking.modification_cancellation,
            modification: updatedBooking.modificationPolicies?.modification ?? dbBooking.modification_modification,
          },
          holder: {
            name: holder.name,
            surname: holder.surname,
            email: holder.email || 'N/A',
            phone: holder.phone || 'N/A',
          },
          hotel: {
            checkOut,
            checkIn,
            code: hotelCode,
            name: updatedBooking.hotel?.name || dbBooking.hotel_name,
            categoryCode: updatedBooking.hotel?.categoryCode || dbBooking.category_code,
            categoryName: updatedBooking.hotel?.categoryName || dbBooking.category_name,
            destinationCode: updatedBooking.hotel?.destinationCode || dbBooking.destination_code,
            destinationName: updatedBooking.hotel?.destinationName || dbBooking.destination_name,
            zoneCode: updatedBooking.hotel?.zoneCode || dbBooking.zone_code,
            zoneName: updatedBooking.hotel?.zoneName || dbBooking.zone_name,
            latitude: updatedBooking.hotel?.latitude || dbBooking.latitude,
            longitude: updatedBooking.hotel?.longitude || dbBooking.longitude,
            rooms: (updatedBooking.hotel?.rooms || []).map((room, index) => ({
              status: room.status || 'CONFIRMED',
              id: room.id || index + 1,
              code: room.code || roomCode,
              name: room.name || 'Standard Room',
              paxes: rooms[index]?.paxes || [],
              rates: convertedRates.filter(r => r.room_id === (room.id || index + 1)),
            })),
            totalNet: parseFloat(convertToINR(updatedBooking.totalNet || dbBooking.total_net, updatedSourceCurrency)),
            amount: totalAmount,
            taxes: convertedTaxes,
            currency: 'INR',
            supplier: {
              name: updatedBooking.supplier?.name || dbBooking.supplier_name,
              vatNumber: updatedBooking.supplier?.vatNumber || dbBooking.supplier_vat_number,
            },
            images,
          },
          remark: remark || updatedBooking.remark || dbBooking.remark,
          invoiceCompany: {
            code: updatedBooking.invoiceCompany?.code || dbBooking.invoice_company_code,
            company: updatedBooking.invoiceCompany?.company || dbBooking.invoice_company_name,
            registrationNumber: updatedBooking.invoiceCompany?.registrationNumber || dbBooking.invoice_company_registration_number,
          },
          totalNet: parseFloat(convertToINR(updatedBooking.totalNet || dbBooking.total_net, updatedSourceCurrency)),
          pendingAmount: parseFloat(convertToINR(updatedBooking.pendingAmount || dbBooking.pending_amount, updatedSourceCurrency)),
          amount: totalAmount,
          taxes: convertedTaxes,
          currency: 'INR',
          apiStatus: 'success',
          rates: convertedRates,
          paymentDetails: null,
          updateCount: newUpdateCount,
        };

        await appendToGoogleSheet({
          ...formattedBooking,
          paymentDetails: null,
        });

        // Trigger reconfirmation check with single booking_id
        triggerReconfirmationCheck({ body: { booking_ids: [formattedBooking.reference] } }, { json: () => {} });

        console.log('Booking Update Response:', JSON.stringify(formattedBooking, null, 2));
        res.status(200).json({ booking: formattedBooking });
      } catch (err) {
        console.error('Error in updateBooking:', err.message, err.stack);
        throw err;
      }
    });
  }).catch((err) => {
    console.error('Transaction rollback in updateBooking:', err.message);
    res.status(err.response?.status || 500).json({
      error: err.response?.data?.error?.message || `Failed to update booking: ${err.message}`,
    });
  });
};

module.exports = { createBooking, cancelBooking, updateBooking };