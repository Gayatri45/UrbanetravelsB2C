const axios = require('axios');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const { b2bsequelize, sequelize, HotelsBookings, Agents, AgentRegistrations, Bookings, HotelsUsers, HotelsRates } = require('../../models/index');
const { Sequelize } = require('sequelize');
const { triggerReconfirmation } = require('./ReconfirmationController');

// Hotelbeds API config
const HOTELBEDS_API_KEY = process.env.HOTELBEDS_API_KEY;
const HOTELBEDS_SECRET = process.env.HOTELBEDS_API_SECRET;
const HOTELBEDS_API_URL = 'https://api.test.hotelbeds.com/hotel-api/1.0/bookings';
const HOTELBEDS_CONTENT_API_URL = 'https://api.test.hotelbeds.com/hotel-content-api/1.0/hotels';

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
    return response;
  } catch (err) {
    console.error(`Error in ${method} ${url}:`, err.response?.data || err.message);
    throw err;
  }
};

// Helper: Convert currency to INR
const convertToINR = async (amount, sourceCurrency) => {
  const rates = { USD: 83.5, EUR: 90.0, GBP: 108.0, INR: 1.0 };
  const rate = rates[sourceCurrency] || 1;
  return (amount * rate).toFixed(2);
};

// Helper: Fetch room images
const fetchRoomImages = async (hotelCode, roomCode, signature, bookingId) => {
  try {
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
    const roomImages = (hotel.images || []).filter(img => img.roomCode === roomCode);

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

// Format Booking Response
const formatBookingResponse = async (dbBooking, hotelbedsBooking, agentId, sourceCurrency, hotelCode, roomCode, language) => {
  const agent = await Agents.findOne({ where: { agentId: agentId }, attributes: ['username'] });
  const agentUsername = agent?.username || `AGENT${agentId}`;

  const userData = await HotelsUsers.findOne({
    where: { booking_id: dbBooking.booking_id, agent_id: agentId },
    attributes: ['holder_name', 'holder_surname', 'holder_email', 'guests'],
  });

  const guests = userData ? JSON.parse(userData.guests || '[]') : [];
  const holder = userData ? {
    name: userData.holder_name || 'N/A',
    surname: userData.holder_surname || 'N/A',
    email: userData.holder_email || 'N/A',
    phone: hotelbedsBooking.holder?.phone || 'N/A',
  } : {
    name: hotelbedsBooking.holder?.name || 'N/A',
    surname: hotelbedsBooking.holder?.surname || 'N/A',
    email: hotelbedsBooking.holder?.email || 'N/A',
    phone: hotelbedsBooking.holder?.phone || 'N/A',
  };

  const dbRates = await HotelsRates.findAll({
    where: { booking_id: dbBooking.booking_id, agent_id: agentId },
    attributes: ['room_id', 'rate_class', 'net', 'selling_rate', 'board_code'],
  }).then(rates => rates.map(r => ({
    room_id: r.room_id,
    rate_class: r.rate_class,
    net: r.net,
    selling_rate: r.selling_rate,
    board_code: r.board_code,
    taxes: [],
  })));

  const hotelbedsRates = hotelbedsBooking.hotel?.rooms?.flatMap(room => room.rates || []) || [];

  const ratePromises = dbRates.map(async (rate, index) => {
    const hotelbedsRate = hotelbedsRates.find(r => r.room_id === rate.room_id) || hotelbedsRates[index] || {};
    return {
      rateClass: rate.rate_class || hotelbedsRate.rateClass || 'NOR',
      net: rate.net || (hotelbedsRate.net ? await convertToINR(parseFloat(hotelbedsRate.net), sourceCurrency) : 0),
      sellingRate: rate.selling_rate || (hotelbedsRate.sellingRate ? await convertToINR(parseFloat(hotelbedsRate.sellingRate), sourceCurrency) : null),
      boardCode: rate.board_code || hotelbedsRate.boardCode || 'RO',
      boardName: hotelbedsRate.boardName || 'ROOM ONLY',
      room_id: rate.room_id || (hotelbedsRate.room_id || index + 1),
      taxes: {
        taxes: dbBooking.taxes ? JSON.parse(dbBooking.taxes || '[]').filter(t => t.room_id === rate.room_id) : [],
        allIncluded: dbBooking.taxes ? JSON.parse(dbBooking.taxes || '[]').every(t => t.included) : true,
      },
    };
  });

  const formattedRates = await Promise.all(ratePromises);
  let images = JSON.parse(dbBooking.images || '[]');

  if (!images.length && hotelCode && roomCode) {
    const signature = generateSignature().signature;
    const newImages = await fetchRoomImages(hotelCode, roomCode, signature, dbBooking.booking_id);
    if (newImages.length) {
      await dbBooking.update({ images: JSON.stringify(newImages) });
      images = newImages;
    }
  }

  const consolidatedBooking = await Bookings.findOne({
    where: { reference_id: dbBooking.booking_id, reference_table: 'hotels_bookings' },
  });

  return {
    reference: dbBooking.booking_id,
    clientReference: dbBooking.client_reference,
    creationDate: hotelbedsBooking.creationDate || dbBooking.creation_date,
    creationUser: agentUsername,
    status: hotelbedsBooking.status || dbBooking.status,
    modificationPolicies: {
      cancellation: hotelbedsBooking.modificationPolicies?.cancellation ?? dbBooking.modification_cancellation,
      modification: hotelbedsBooking.modificationPolicies?.modification ?? dbBooking.modification_modification,
    },
    holder,
    hotel: {
      checkOut: hotelbedsBooking.hotel?.checkOut || dbBooking.check_out,
      checkIn: hotelbedsBooking.hotel?.checkIn || dbBooking.check_in,
      code: hotelCode,
      name: hotelbedsBooking.hotel?.name || dbBooking.hotel_name || 'Unknown Hotel',
      categoryCode: hotelbedsBooking.hotel?.categoryCode || dbBooking.category_code || 'N/A',
      categoryName: hotelbedsBooking.hotel?.categoryName || dbBooking.category_name || 'N/A',
      destinationCode: hotelbedsBooking.hotel?.destinationCode || dbBooking.destination_code || 'N/A',
      destinationName: hotelbedsBooking.hotel?.destinationName || dbBooking.destination_name || 'N/A',
      zoneCode: hotelbedsBooking.hotel?.zoneCode || dbBooking.zone_code || 'N/A',
      zoneName: hotelbedsBooking.hotel?.zoneName || dbBooking.zone_name || 'N/A',
      latitude: hotelbedsBooking.hotel?.latitude || dbBooking.latitude || 'N/A',
      longitude: hotelbedsBooking.hotel?.longitude || dbBooking.longitude || 'N/A',
      rooms: (hotelbedsBooking.hotel?.rooms || []).map((room, index) => ({
        status: room.status || 'CONFIRMED',
        id: room.id || index + 1,
        code: room.code || roomCode,
        name: room.name || 'Twin Deluxe Room',
        paxes: room.paxes || guests.filter(g => g.room_id === (room.id || index + 1)),
        rates: formattedRates.filter(r => r.room_id === (room.id || index + 1)),
      })) || [{
        status: 'CONFIRMED',
        id: 1,
        code: roomCode,
        name: 'Twin Deluxe Room',
        paxes: guests,
        rates: formattedRates,
      }],
      totalNet: await convertToINR(parseFloat(hotelbedsBooking.totalNet || dbBooking.total_net) || 0, sourceCurrency),
      amount: dbBooking.amount,
      taxes: dbBooking.taxes,
      currency: 'INR',
      supplier: {
        name: hotelbedsBooking.supplier?.name || dbBooking.supplier_name || 'HOTELBEDS DMCC',
        vatNumber: hotelbedsBooking.supplier?.vatNumber || dbBooking.supplier_vat_number || '100035906500003',
      },
      images,
    },
    remark: hotelbedsBooking.remark || dbBooking.remark,
    invoiceCompany: {
      code: hotelbedsBooking.invoiceCompany?.code || dbBooking.invoice_company_code || 'E14',
      company: hotelbedsBooking.invoiceCompany?.company || dbBooking.invoice_company_name || 'HOTELBEDS S.L.U.',
      registrationNumber: hotelbedsBooking.invoiceCompany?.registrationNumber || dbBooking.invoice_company_registration_number || 'ESB57218372',
    },
    totalNet: await convertToINR(parseFloat(hotelbedsBooking.totalNet || dbBooking.total_net) || 0, sourceCurrency),
    pendingAmount: await convertToINR(parseFloat(hotelbedsBooking.pendingAmount || dbBooking.pending_amount) || 0, sourceCurrency),
    amount: dbBooking.amount,
    taxes: dbBooking.taxes,
    currency: 'INR',
    apiStatus: 'success',
    paxes: guests,
    rates: formattedRates,
    updateCount: dbBooking.update_count,
    groupId: dbBooking.group_id,
    groupName: dbBooking.group_name,
    reconfirmationNumber: dbBooking.reconfirmation_number || 'Pending',
    consolidatedBooking: consolidatedBooking ? {
      booking_id: consolidatedBooking.booking_id,
      type_of_booking: consolidatedBooking.type_of_booking,
      reference_id: consolidatedBooking.reference_id,
      reference_table: consolidatedBooking.reference_table,
      amount: consolidatedBooking.amount,
    } : null,
  };
};

// Get Booking
const getBooking = async (req, res) => {
  try {
    const { booking_id } = req.params;
    const agentId = req.user?.id;
    const agentUniqueKey = req.user?.agentUniqueKey;

    if (!agentId || !agentUniqueKey) {
      console.error('Authentication failed: No agentId or agentUniqueKey in req.user');
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!booking_id) {
      console.error('Invalid booking_id provided:', booking_id);
      return res.status(400).json({ error: 'Booking ID is required' });
    }

    const dbBooking = await HotelsBookings.findOne({
      where: { booking_id, agent_id: agentId, client_reference: agentUniqueKey },
      attributes: ['booking_id', 'agent_id', 'hotel_code', 'check_in', 'check_out', 'client_reference'],
    });

    if (!dbBooking) {
      console.error(`Booking ${booking_id} not found for agentId ${agentId} and clientReference ${agentUniqueKey}`);
      return res.status(404).json({ error: `Booking ${booking_id} not found for the authenticated agent` });
    }

    const { signature } = generateSignature();
    let response;
    try {
      response = await makeHotelbedsRequest(
        'GET',
        `${HOTELBEDS_API_URL}/${booking_id}`,
        {
          headers: {
            'Api-key': HOTELBEDS_API_KEY,
            'X-Signature': signature,
            'Accept': 'application/json',
            'Accept-Language': req.query.language || 'ENG',
          },
        }
      );
    } catch (hotelbedsErr) {
      console.error(`Hotelbeds API error for booking ${booking_id}:`, hotelbedsErr.response?.data || hotelbedsErr.message);
      if (hotelbedsErr.response?.status === 404) {
        console.warn(`Hotelbeds could not find booking ${booking_id}. Using local data.`);
      } else {
        throw hotelbedsErr;
      }
    }

    const booking = response ? response.data.booking || {} : {};
    const sourceCurrency = booking.currency || dbBooking.source_currency || 'EUR';
    const hotelCode = booking.hotel?.code || dbBooking.hotel_code;
    const roomCode = booking.hotel?.rooms?.[0]?.code || 'TWN.DX';

    const formattedBooking = await formatBookingResponse(
      dbBooking,
      booking,
      agentId,
      sourceCurrency,
      hotelCode,
      roomCode,
      req.query.language || 'ENG'
    );

    await triggerReconfirmation(booking_id, agentUniqueKey, agentId);

    res.status(200).json({ booking: formattedBooking });
  } catch (err) {
    console.error('Error in getBooking:', {
      message: err.message,
      stack: err.stack,
      booking_id: req.params?.booking_id,
      agentId: req.user?.id,
    });
    res.status(err.response?.status || 500).json({
      error: err.response?.data?.error?.message || `Failed to fetch booking: ${err.message}`,
    });
  }
};

// Get All Bookings
const getAllBookings = async (req, res) => {
  try {
    const agentId = req.user?.id;
    const agentUniqueKey = req.user?.agentUniqueKey;

    if (!agentId || !agentUniqueKey) {
      console.error('Authentication failed: No agentId or agentUniqueKey in req.user');
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const bookings = await HotelsBookings.findAll({
      where: { agent_id: agentId, client_reference: agentUniqueKey },
    });

    if (!bookings.length) {
      return res.status(200).json({ bookings: [] });
    }

    const bookingPromises = bookings.map(async dbBooking => {
      try {
        const { signature } = generateSignature();
        const response = await makeHotelbedsRequest(
          'GET',
          `${HOTELBEDS_API_URL}/${dbBooking.booking_id}`,
          {
            headers: {
              'Api-key': HOTELBEDS_API_KEY,
              'X-Signature': signature,
              'Accept': 'application/json',
              'Accept-Language': req.query.language || 'ENG',
            },
          }
        );

        const hotelbedsBooking = response.data.booking || {};
        const sourceCurrency = hotelbedsBooking.currency || dbBooking.source_currency || 'EUR';
        const hotelCode = hotelbedsBooking.hotel?.code || dbBooking.hotel_code;
        const roomCode = hotelbedsBooking.hotel?.rooms?.[0]?.code || 'TWN.DX';

        return await formatBookingResponse(
          dbBooking,
          hotelbedsBooking,
          agentId,
          sourceCurrency,
          hotelCode,
          roomCode,
          req.query.language || 'ENG'
        );
      } catch (err) {
        console.error(`Error fetching booking ${dbBooking.booking_id}:`, err.message);
        const sourceCurrency = dbBooking.source_currency || 'EUR';
        const hotelCode = dbBooking.hotel_code || 'N/A';
        const roomCode = 'TWN.DX';

        return await formatBookingResponse(
          dbBooking,
          {},
          agentId,
          sourceCurrency,
          hotelCode,
          roomCode,
          req.query.language || 'ENG'
        );
      }
    });

    const formattedBookings = await Promise.all(bookingPromises);
    res.status(200).json({ bookings: formattedBookings });
  } catch (err) {
    console.error('Error in getAllBookings:', err.message);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

// Get Customers
const getCustomers = async (req, res) => {
  try {
    const agentId = req.user?.id;
    const agentUniqueKey = req.user?.agentUniqueKey;

    if (!agentId || !agentUniqueKey) {
      console.error('Authentication failed: No agentId or agentUniqueKey in req.user');
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const bookings = await HotelsBookings.findAll({
      where: { agent_id: agentId, client_reference: agentUniqueKey },
    });

    if (!bookings.length) {
      return res.status(200).json({ customers: [] });
    }

    const customerPromises = bookings.map(async dbBooking => {
      try {
        const { signature } = generateSignature();
        const response = await makeHotelbedsRequest(
          'GET',
          `${HOTELBEDS_API_URL}/${dbBooking.booking_id}`,
          {
            headers: {
              'Api-key': HOTELBEDS_API_KEY,
              'X-Signature': signature,
              'Accept': 'application/json',
              'Accept-Language': req.query.language || 'ENG',
            },
          }
        );

        const hotelbedsBooking = response.data.booking || {};
        const sourceCurrency = hotelbedsBooking.currency || dbBooking.source_currency || 'EUR';
        const hotelCode = hotelbedsBooking.hotel?.code || dbBooking.hotel_code;
        const roomCode = hotelbedsBooking.hotel?.rooms?.[0]?.code || 'TWN.DX';

        return await formatBookingResponse(
          dbBooking,
          hotelbedsBooking,
          agentId,
          sourceCurrency,
          hotelCode,
          roomCode,
          req.query.language || 'ENG'
        );
      } catch (err) {
        console.error(`Error fetching booking ${dbBooking.booking_id}:`, err.message);
        const sourceCurrency = dbBooking.source_currency || 'EUR';
        const hotelCode = dbBooking.hotel_code || 'N/A';
        const roomCode = 'TWN.DX';

        return await formatBookingResponse(
          dbBooking,
          {},
          agentId,
          sourceCurrency,
          hotelCode,
          roomCode,
          req.query.language || 'ENG'
        );
      }
    });

    const formattedCustomers = await Promise.all(customerPromises);
    res.status(200).json({ customers: formattedCustomers });
  } catch (err) {
    console.error('Error in getCustomers:', err.message);
    res.status(500).json({ error: 'Failed to fetch customer data' });
  }
};

// Get Group Bookings
const getGroupBookings = async (req, res) => {
  try {
    const agentId = req.user?.id;
    const agentUniqueKey = req.user?.agentUniqueKey;
    const { group_id } = req.params;
    const language = req.query.language || 'ENG';

    if (!agentId || !agentUniqueKey) {
      console.error('Authentication failed: No agentId or agentUniqueKey in req.user');
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!group_id) {
      return res.status(400).json({ error: 'Group ID is required' });
    }

    const bookings = await HotelsBookings.findAll({
      where: { agent_id: agentId, group_id, client_reference: agentUniqueKey },
    });

    if (!bookings.length) {
      return res.status(200).json({ bookings: [] });
    }

    const bookingPromises = bookings.map(async dbBooking => {
      try {
        const { signature } = generateSignature();
        const response = await makeHotelbedsRequest(
          'GET',
          `${HOTELBEDS_API_URL}/${dbBooking.booking_id}`,
          {
            headers: {
              'Api-key': HOTELBEDS_API_KEY,
              'X-Signature': signature,
              'Accept': 'application/json',
              'Accept-Language': language,
            },
          }
        );

        const hotelbedsBooking = response.data.booking || {};
        const sourceCurrency = hotelbedsBooking.currency || dbBooking.source_currency || 'EUR';
        const hotelCode = hotelbedsBooking.hotel?.code || dbBooking.hotel_code;
        const roomCode = hotelbedsBooking.hotel?.rooms?.[0]?.code || 'TWN.DX';

        return await formatBookingResponse(
          dbBooking,
          hotelbedsBooking,
          agentId,
          sourceCurrency,
          hotelCode,
          roomCode,
          language
        );
      } catch (err) {
        console.error(`Error fetching booking ${dbBooking.booking_id}:`, err.message);
        const sourceCurrency = dbBooking.source_currency || 'EUR';
        const hotelCode = dbBooking.hotel_code || 'N/A';
        const roomCode = 'TWN.DX';

        return await formatBookingResponse(
          dbBooking,
          {},
          agentId,
          sourceCurrency,
          hotelCode,
          roomCode,
          language
        );
      }
    });

    const formattedBookings = await Promise.all(bookingPromises);
    res.status(200).json({ bookings: formattedBookings });
  } catch (err) {
    console.error('Error in getGroupBookings:', err.message);
    res.status(500).json({ error: 'Failed to fetch group bookings' });
  }
};

// Get All Groups
const getGroups = async (req, res) => {
  try {
    const agentId = req.user?.id;
    const agentUniqueKey = req.user?.agentUniqueKey;

    if (!agentId || !agentUniqueKey) {
      console.error('Authentication failed: No agentId or agentUniqueKey in req.user');
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const groups = await HotelsBookings.findAll({
      where: { agent_id: agentId, group_id: { [Sequelize.Op.ne]: null }, client_reference: agentUniqueKey },
      attributes: [
        'group_id',
        'group_name',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'booking_count'],
      ],
      group: ['group_id', 'group_name'],
    });

    res.status(200).json({
      groups: groups.map(g => ({
        group_id: g.group_id,
        group_name: g.group_name,
        booking_count: g.get('booking_count'),
      })),
    });
  } catch (err) {
    console.error('Error in getGroups:', err.message);
    res.status(500).json({ error: 'Failed to fetch groups' });
  }
};

// Manage Groups
const manageGroups = async (req, res) => {
  try {
    const { action, booking_ids, group_name } = req.body;
    const agentId = req.user?.id;
    const agentUniqueKey = req.user?.agentUniqueKey;

    if (!agentId || !agentUniqueKey) {
      console.error('Authentication failed: No agentId or agentUniqueKey in req.user');
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!action || !['create', 'add', 'remove'].includes(action)) {
      return res.status(400).json({ error: 'Invalid or missing action' });
    }

    if (action === 'create' && !group_name) {
      return res.status(400).json({ error: 'Group name is required for create action' });
    }

    if (!booking_ids || !Array.isArray(booking_ids) || booking_ids.length === 0) {
      return res.status(400).json({ error: 'Booking IDs must be a non-empty array' });
    }

    if (action === 'create' && booking_ids.length < 5) {
      return res.status(400).json({ error: 'A group must have at least 5 bookings' });
    }

    const bookings = await HotelsBookings.findAll({
      where: {
        agent_id: agentId,
        booking_id: booking_ids,
        client_reference: agentUniqueKey,
      },
    });

    if (bookings.length !== booking_ids.length) {
      return res.status(404).json({ error: 'One or more bookings not found or not authorized' });
    }

    if (action === 'create') {
      const groupId = uuidv4();
      await HotelsBookings.update(
        { group_id: groupId, group_name },
        {
          where: { agent_id: agentId, booking_id: booking_ids, client_reference: agentUniqueKey },
        }
      );

      const updatedGroups = await HotelsBookings.findAll({
        where: { agent_id: agentId, group_id: { [Sequelize.Op.ne]: null }, client_reference: agentUniqueKey },
        attributes: [
          'group_id',
          'group_name',
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'booking_count'],
        ],
        group: ['group_id', 'group_name'],
      });

      return res.status(200).json({
        message: `Group ${group_name} created with ID ${groupId}`,
        group_id: groupId,
        groups: updatedGroups.map(g => ({
          group_id: g.group_id,
          group_name: g.group_name,
          booking_count: g.get('booking_count'),
        })),
      });
    } else if (action === 'add') {
      const existingGroup = await HotelsBookings.findOne({
        where: { agent_id: agentId, group_name, client_reference: agentUniqueKey },
      });

      if (!existingGroup) {
        return res.status(404).json({ error: `Group ${group_name} not found` });
      }

      await HotelsBookings.update(
        { group_id: existingGroup.group_id, group_name },
        {
          where: { agent_id: agentId, booking_id: booking_ids, client_reference: agentUniqueKey },
        }
      );

      const updatedGroups = await HotelsBookings.findAll({
        where: { agent_id: agentId, group_id: { [Sequelize.Op.ne]: null }, client_reference: agentUniqueKey },
        attributes: [
          'group_id',
          'group_name',
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'booking_count'],
        ],
        group: ['group_id', 'group_name'],
      });

      return res.status(200).json({
        message: `Bookings added to group ${group_name}`,
        groups: updatedGroups.map(g => ({
          group_id: g.group_id,
          group_name: g.group_name,
          booking_count: g.get('booking_count'),
        })),
      });
    } else if (action === 'remove') {
      await HotelsBookings.update(
        { group_id: null, group_name: null },
        {
          where: { agent_id: agentId, booking_id: booking_ids, client_reference: agentUniqueKey },
        }
      );

      const updatedGroups = await HotelsBookings.findAll({
        where: { agent_id: agentId, group_id: { [Sequelize.Op.ne]: null }, client_reference: agentUniqueKey },
        attributes: [
          'group_id',
          'group_name',
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'booking_count'],
        ],
        group: ['group_id', 'group_name'],
      });

      return res.status(200).json({
        message: 'Bookings removed from group',
        groups: updatedGroups.map(g => ({
          group_id: g.group_id,
          group_name: g.group_name,
          booking_count: g.get('booking_count'),
        })),
      });
    }
  } catch (err) {
    console.error('Error in manageGroups:', err.message);
    res.status(500).json({ error: `Failed to manage groups: ${err.message}` });
  }
};

// Update Agent Profile
const updateAgentProfile = async (req, res) => {
  try {
    const { orgName, orgAddress, gst, yearOfIncorporation, description, contactPersonName, email, phoneNo } = req.body;
    const agentId = req.user?.id;

    if (!agentId) {
      console.error('Authentication failed: No agentId in req.user');
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const agent = await Agents.findByPk(agentId);
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    const updateData = {};
    if (orgName) updateData.orgName = orgName;
    if (orgAddress) updateData.orgAddress = orgAddress;
    if (gst) updateData.gst = gst;
    if (yearOfIncorporation) updateData.yearOfIncorporation = yearOfIncorporation;
    if (description) updateData.description = description;
    if (contactPersonName) updateData.contactPersonName = contactPersonName;
    if (email) updateData.email = email;
    if (phoneNo) updateData.phoneNo = phoneNo;

    await agent.update(updateData);

    const agentRegistration = await AgentRegistrations.findOne({ where: { email: agent.email } });
    if (agentRegistration) {
      await agentRegistration.update(updateData);
    }

    res.status(200).json({ message: 'Agent profile updated successfully', agent });
  } catch (err) {
    console.error('Error in updateAgentProfile:', err.message);
    res.status(500).json({ error: 'Failed to update agent profile' });
  }
};

// Get Agent Profile
const getAgentProfile = async (req, res) => {
  try {
    const agentId = req.user?.id;

    if (!agentId) {
      console.error('Authentication failed: No agentId in req.user');
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const agent = await Agents.findByPk(agentId);
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    res.status(200).json({ agent });
  } catch (err) {
    console.error('Error in getAgentProfile:', err.message);
    res.status(500).json({ error: 'Failed to fetch agent profile' });
  }
};

// Export all controller functions
module.exports = {
  getBooking,
  getAllBookings,
  getCustomers,
  getGroupBookings,
  getGroups,
  manageGroups,
  updateAgentProfile,
  getAgentProfile,
};