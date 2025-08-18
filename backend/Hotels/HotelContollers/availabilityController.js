const { generateSignature, convertToINR, fetchFacilities, makeHotelbedsRequest } = require('../hotelutils/hotelbedsUtils');
const NodeCache = require('node-cache');

const facilityCache = new NodeCache({ stdTTL: 3600 });
const conversionRateCache = new NodeCache({ stdTTL: 3600 });

const memoize = (fn) => {
  const cache = new Map();
  return async (...args) => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) {
      cache.set(key, await fn(...args));
    }
    return cache.get(key);
  };
};

const getConversionRate = async (sourceCurrency) => {
  const cacheKey = `rate_${sourceCurrency}_INR`;
  if (conversionRateCache.has(cacheKey)) {
    return conversionRateCache.get(cacheKey);
  }
  const rate = await convertToINR(1, sourceCurrency);
  conversionRateCache.set(cacheKey, rate);
  return rate;
};

const convertCached = memoize(async (amount, sourceCurrency) => {
  if (!amount) return 0;
  const rate = await getConversionRate(sourceCurrency);
  return amount * rate;
});

const getHotelAvailabilityByCode = async (req, res) => {
  try {
    const signature = generateSignature();
    const { hotelCode } = req.params;
    if (!hotelCode || isNaN(parseInt(hotelCode))) {
      return res.status(400).json({ error: 'Valid hotel code is required in URL parameters' });
    }

    const {
      stay = { checkIn: '', checkOut: '' },
      occupancies = [{ rooms: 1, adults: 1, children: 0 }],
      ages = [],
    } = req.body;

    console.log(`Processing availability for hotelCode: ${hotelCode}, original payload:`, JSON.stringify(req.body, null, 2));

    // Validate payload
    if (!stay.checkIn || !stay.checkOut) {
      return res.status(400).json({ error: 'Check-in and check-out dates are required' });
    }
    const checkInDate = new Date(stay.checkIn);
    const checkOutDate = new Date(stay.checkOut);
    if (isNaN(checkInDate) || isNaN(checkOutDate) || checkInDate >= checkOutDate) {
      return res.status(400).json({ error: 'Valid check-in and check-out dates are required, with check-in before check-out' });
    }
    if (!occupancies.length) {
      return res.status(400).json({ error: 'At least one occupancy is required' });
    }

    // Validate occupancies
    for (const occ of occupancies) {
      if (!occ.rooms || occ.rooms < 1 || !occ.adults || occ.adults < 1) {
        return res.status(400).json({ error: 'Each occupancy must have at least 1 room and 1 adult' });
      }
      if (occ.children > 0 && (!ages || ages.length < occ.children)) {
        return res.status(400).json({
          error: `Ages array must include an age for each child (${occ.children} children, ${ages.length} ages provided)`,
        });
      }
    }

    // Prepare Hotelbeds payload
    const formattedOccupancies = occupancies.map(occ => {
      const base = {
        rooms: occ.rooms,
        adults: occ.adults,
        children: occ.children,
      };
      if (occ.children > 0) {
        base.paxes = ages.slice(0, occ.children).map(age => ({
          type: 'CH',
          age,
        }));
      }
      return base;
    });

    const availabilityPayload = {
      stay,
      occupancies: formattedOccupancies,
      hotels: { hotel: [parseInt(hotelCode)] },
      filter: {
        maxHotels: 1,
        maxRooms: 20,
        maxRatesPerRoom: 10,
      },
    };

    console.log('Hotelbeds availability payload:', JSON.stringify(availabilityPayload, null, 2));

    let availabilityRes;
    try {
      availabilityRes = await makeHotelbedsRequest(
        'POST',
        'https://api.test.hotelbeds.com/hotel-api/1.0/hotels',
        {
          headers: {
            'Api-key': process.env.HOTELBEDS_API_KEY,
            'X-Signature': signature,
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          data: availabilityPayload,
        }
      );
      console.log('Hotelbeds full availability response:', JSON.stringify(availabilityRes.data, null, 2));
    } catch (availErr) {
      console.error('Error fetching availability from Hotelbeds:', {
        message: availErr.message,
        response: availErr.response?.data,
        status: availErr.response?.status,
      });
      return res.status(availErr.response?.status || 500).json({
        error: 'Failed to fetch hotel availability from Hotelbeds',
        details: availErr.response?.data?.error?.message || availErr.message,
      });
    }

    if (!availabilityRes.data?.hotels?.hotels?.length) {
      console.warn(`No hotels found for hotelCode: ${hotelCode}`);
      return res.status(404).json({
        hotels: {
          hotels: [],
          currency: 'INR',
          sourceCurrency: 'EUR',
          total: 0,
        },
        error: `No availability found for hotel code: ${hotelCode}. Check hotel code or stay dates.`,
      });
    }

    let hotelsData = availabilityRes.data.hotels.hotels.filter(h => h.code.toString() === hotelCode);
    const sourceCurrency = availabilityRes.data.hotels?.currency || 'EUR';

    if (!hotelsData.length) {
      console.warn(`Hotel ${hotelCode} not found in availability response`);
      return res.status(404).json({
        hotels: {
          hotels: [],
          currency: 'INR',
          sourceCurrency,
          total: 0,
        },
        error: `Hotel code ${hotelCode} not found or unavailable. Verify hotel code.`,
      });
    }

    const facilityCacheKey = 'hotelbeds_facilities';
    let facilities = facilityCache.get(facilityCacheKey);
    if (!facilities) {
      facilities = await fetchFacilities();
      facilityCache.set(facilityCacheKey, facilities);
    }

    let contentRes;
    try {
      const contentUrl = `https://api.test.hotelbeds.com/hotel-content-api/1.0/hotels/${hotelCode}/details`;
      console.log(`Content API URL: ${contentUrl}`);
      contentRes = await makeHotelbedsRequest(
        'GET',
        contentUrl,
        {
          headers: {
            'Api-key': process.env.HOTELBEDS_API_KEY,
            'X-Signature': generateSignature(),
            'Accept': 'application/json',
          },
        }
      );
      console.log('Hotelbeds content response:', JSON.stringify(contentRes.data, null, 2));
    } catch (contentErr) {
      console.error('Error fetching content from Hotelbeds:', {
        message: contentErr.message,
        response: contentErr.response?.data,
        status: contentErr.response?.status,
      });
      contentRes = { data: { hotels: [] } };
    }

    const contentMap = new Map((contentRes.data?.hotels || []).map(h => [h.code, h]));
    const facilityMap = new Map((facilities || []).map(f => [`${f.code}-${f.facilityGroupCode}`, f]));
    const roomMap = new Map();
    (contentRes.data?.hotels || []).forEach(hotel => {
      const rooms = new Map((hotel.rooms || []).map(room => [room.roomCode, room]));
      roomMap.set(hotel.code, rooms);
    });

    const enrichedHotels = await Promise.all(hotelsData.map(async (availHotel) => {
      const contentHotel = contentMap.get(availHotel.code) || {};
      const rooms = availHotel.rooms || [];

      const roomsWithFacilities = await Promise.all(rooms.map(async (room) => {
        const contentRoom = roomMap.get(availHotel.code)?.get(room.code) || {};
        const rates = (room.rates || []).filter(rate => rate.allotment > 0);

        const enrichedRates = await Promise.all(rates.map(async (rate) => {
          const convertedNet = await convertCached(parseFloat(rate.net) || 0, sourceCurrency);
          const convertedSell = rate.sellingRate ? await convertCached(parseFloat(rate.sellingRate) || 0, sourceCurrency) : undefined;

          const cancellationPolicies = rate.cancellationPolicies
            ? await Promise.all(rate.cancellationPolicies.map(async (p) => ({
                ...p,
                amount: await convertCached(parseFloat(p.amount) || 0, sourceCurrency),
              })))
            : [];

          const taxes = rate.taxes?.taxes
            ? await Promise.all(rate.taxes.taxes.map(async (t) => ({
                ...t,
                amount: await convertCached(parseFloat(t.amount) || 0, sourceCurrency),
                clientAmount: await convertCached(parseFloat(t.clientAmount) || 0, sourceCurrency),
              })))
            : [];

          const offers = rate.offers
            ? await Promise.all(rate.ooffers.map(async (o) => ({
                ...o,
                amount: await convertCached(parseFloat(o.amount) || 0, sourceCurrency),
              })))
            : [];

          return {
            ...rate,
            net: convertedNet,
            sellingRate: convertedSell,
            cancellationPolicies,
            taxes: "true",
            offers,
          };
        }));

        const roomFacilities = (contentRoom.roomFacilities || []).map((f) => {
          const key = `${f.facilityCode}-${f.facilityGroupCode}`;
          const full = facilityMap.get(key);
          return {
            ...f,
            facilityName: full?.description?.content || `Facility ${f.facilityCode}`,
            description: full?.description || { content: '' },
          };
        });

        return {
          code: room.code,
          name: contentRoom.description?.content || room.name || 'Unknown Room',
          isParentRoom: contentRoom.isParentRoom || false,
          minPax: contentRoom.minPax || 1,
          maxPax: contentRoom.maxPax || 4,
          maxAdults: contentRoom.maxAdults || 2,
          maxChildren: contentRoom.maxChildren || 0,
          minAdults: contentRoom.minAdults || 1,
          description: contentRoom.description?.content || room.description || '',
          type: contentRoom.type || { code: '', description: { content: '' } },
          characteristic: contentRoom.characteristic || { code: '', description: { content: '' } },
          rates: enrichedRates,
          roomFacilities,
        };
      }));

      const enrichedFacilities = (contentHotel.facilities || []).map((f) => {
        const key = `${f.facilityCode}-${f.facilityGroupCode}`;
        const full = facilityMap.get(key);
        return {
          ...f,
          facilityName: full?.description?.content || `Facility ${f.facilityCode}`,
          description: full?.description || { content: '' },
        };
      });

      const images = contentHotel.images || [];

      return {
        ...availHotel,
        currency: 'INR',
        sourceCurrency,
        minRate: await convertCached(parseFloat(availHotel.minRate) || 0, sourceCurrency),
        maxRate: await convertCached(parseFloat(availHotel.maxRate) || 0, sourceCurrency),
        rooms: roomsWithFacilities,
        content: {
          ...contentHotel,
          facilities: enrichedFacilities,
          images,
        },
      };
    }));

    res.status(200).json({
      auditData: {
        availability: availabilityRes.data.auditData,
        content: contentRes.data.auditData || null,
      },
      hotels: {
        ...availabilityRes.data.hotels,
        hotels: enrichedHotels,
        currency: 'INR',
        sourceCurrency,
        total: enrichedHotels.length,
      },
    });
  } catch (err) {
    console.error('Error in getHotelAvailabilityByCode:', {
      message: err.message,
      stack: err.stack,
      response: err.response?.data,
      status: err.response?.status,
    });
    res.status(err.response?.status || 500).json({
      error: err.response?.data?.error?.message || 'Failed to fetch hotel availability',
      details: err.response?.data?.error?.code || err.message,
    });
  }
};

const getHotelAvailability = async (req, res) => {
  try {
    const signature = generateSignature();
    const {
      stay = {},
      occupancies = [{ rooms: 1, adults: 1, children: 0 }],
      geolocation = { latitude: 51.5074, longitude: -0.1278, radius: 20, unit: 'km' },
      filters = {},
      page = 1,
      limit = 10,
    } = req.body;

    const formattedOccupancies = occupancies.map(occ => {
      const base = { rooms: occ.rooms, adults: occ.adults, children: occ.children };
      if (occ.children > 0) {
        base.paxes = occ.ages?.slice(0, occ.children).map(age => ({
          type: 'CH',
          age,
        })) || [];
      }
      return base;
    });

    const availabilityPayload = {
      stay,
      occupancies: formattedOccupancies,
      geolocation,
      filter: {
        maxHotels: 50,
        maxRooms: 5,
        maxRatesPerRoom: 2,
      },
    };

    const availabilityRes = await makeHotelbedsRequest(
      'POST',
      'https://api.test.hotelbeds.com/hotel-api/1.0/hotels',
      {
        headers: {
          'Api-key': process.env.HOTELBEDS_API_KEY,
          'X-Signature': signature,
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        data: availabilityPayload,
      }
    );

    let hotels = availabilityRes.data.hotels?.hotels || [];
    const sourceCurrency = availabilityRes.data.hotels?.currency || 'EUR';
    if (!hotels.length) return res.json(availabilityRes.data);

    if (filters.starRating?.length) {
      hotels = hotels.filter(hotel =>
        filters.starRating.includes(parseInt(hotel.categoryCode?.match(/\d+/)?.[0] || 0))
      );
    }
    if (filters.priceRange) {
      hotels = hotels.filter(hotel => {
        const price = parseFloat(hotel.minRate || 0);
        return price >= filters.priceRange[0] && price <= filters.priceRange[1];
      });
    }

    const start = (page - 1) * limit;
    const paginatedHotels = hotels.slice(start, start + limit);
    const hotelCodes = paginatedHotels.map(h => h.code).join(',');

    const facilityCacheKey = 'hotelbeds_facilities';
    let facilities = facilityCache.get(facilityCacheKey);
    if (!facilities) {
      facilities = await fetchFacilities();
      facilityCache.set(facilityCacheKey, facilities);
    }

    const contentRes = await makeHotelbedsRequest(
      'GET',
      `https://api.test.hotelbeds.com/hotel-content-api/1.0/hotels/${hotelCodes}/details`,
      {
        headers: {
          'Api-key': process.env.HOTELBEDS_API_KEY,
          'X-Signature': generateSignature(),
          'Accept': 'application/json',
        },
      }
    );

    const contentMap = new Map(contentRes.data.hotels.map(h => [h.code, h]));
    const facilityMap = new Map(facilities.map(f => [`${f.code}-${f.facilityGroupCode}`, f]));
    const roomMap = new Map();
    contentRes.data.hotels.forEach(hotel => {
      const rooms = new Map(hotel.rooms?.map(room => [room.roomCode, room]));
      roomMap.set(hotel.code, rooms);
    });

    const enrichedHotels = await Promise.all(paginatedHotels.map(async (availHotel) => {
      const contentHotel = contentMap.get(availHotel.code) || {};
      const rooms = availHotel.rooms || [];

      const roomsWithFacilities = await Promise.all(rooms.map(async (room) => {
        const contentRoom = roomMap.get(availHotel.code)?.get(room.code) || {};
        const rates = (room.rates || []).filter(rate => rate.allotment > 0);

        const enrichedRates = await Promise.all(rates.map(async (rate) => {
          const convertedNet = await convertCached(parseFloat(rate.net), sourceCurrency);
          const convertedSell = rate.sellingRate ? await convertCached(parseFloat(rate.sellingRate), sourceCurrency) : undefined;

          const cancellationPolicies = rate.cancellationPolicies
            ? await Promise.all(rate.cancellationPolicies.map(async (p) => ({
                ...p,
                amount: await convertCached(parseFloat(p.amount) || 0, sourceCurrency),
              })))
            : [];

          const taxes = rate.taxes?.taxes
            ? await Promise.all(rate.taxes.taxes.map(async (t) => ({
                ...t,
                amount: await convertCached(parseFloat(t.amount) || 0, sourceCurrency),
                clientAmount: await convertCached(parseFloat(t.clientAmount) || 0, sourceCurrency),
              })))
            : [];

          return {
            ...rate,
            net: convertedNet,
            sellingRate: convertedSell,
            cancellationPolicies,
            taxes:"true"
          };
        }));

        const roomFacilities = (contentRoom.roomFacilities || []).map((f) => ({
          ...f,
          facilityName: facilityMap.get(`${f.facilityCode}-${f.facilityGroupCode}`)?.description?.content || `Facility ${f.facilityCode}`,
          description: facilityMap.get(`${f.facilityCode}-${f.facilityGroupCode}`)?.description || { content: '' },
        }));

        return {
          ...room,
          name: contentRoom.description?.content || room.name || 'Unknown Room',
          isParentRoom: contentRoom.isParentRoom || false,
          minPax: contentRoom.minPax || 1,
          maxPax: contentRoom.maxPax || 4,
          maxAdults: contentRoom.maxAdults || 2,
          maxChildren: contentRoom.maxChildren || 0,
          minAdults: contentRoom.minAdults || 1,
          description: contentRoom.description?.content || room.description || '',
          type: contentRoom.type || { code: '', description: { content: '' } },
          characteristic: contentRoom.characteristic || { code: '', description: { content: '' } },
          rates: enrichedRates,
          roomFacilities,
        };
      }));

      const enrichedFacilities = (contentHotel.facilities || []).map((f) => ({
        ...f,
        facilityName: facilityMap.get(`${f.facilityCode}-${f.facilityGroupCode}`)?.description?.content || `Facility ${f.facilityCode}`,
        description: facilityMap.get(`${f.facilityCode}-${f.facilityGroupCode}`)?.description || { content: '' },
      }));

      return {
        ...availHotel,
        currency: 'INR',
        sourceCurrency,
        minRate: await convertCached(parseFloat(availHotel.minRate || 0), sourceCurrency),
        maxRate: await convertCached(parseFloat(availHotel.maxRate || 0), sourceCurrency),
        rooms: roomsWithFacilities,
        content: {
          ...contentHotel,
          facilities: enrichedFacilities,
        },
      };
    }));

    res.json({
      auditData: {
        availability: availabilityRes.data.auditData,
        content: contentRes.data.auditData,
      },
      hotels: {
        ...availabilityRes.data.hotels,
        hotels: enrichedHotels,
        currency: 'INR',
        sourceCurrency,
        total: hotels.length,
        page,
        limit,
      },
    });
  } catch (err) {
    console.error('Error:', err.message);
    res.status(err.response?.status || 500).json(err.response?.data || { error: 'Failed to fetch hotel availability' });
  }
};

module.exports = { getHotelAvailability, getHotelAvailabilityByCode };