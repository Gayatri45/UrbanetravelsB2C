const { generateSignature, fetchFacilities, makeHotelbedsRequest } = require('../hotelutils/hotelbedsUtils');

const getHotelContent = async (req, res) => {
  try {
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({ error: 'The "code" query parameter is required' });
    }

    console.log('Content Query Received:', { code });
    console.log('Request Headers:', {
      Authorization: req.headers.authorization,
      'x-agent-unique-key': req.headers['x-agent-unique-key'],
    });

    const url = `https://api.test.hotelbeds.com/hotel-content-api/1.0/hotels?codes=${encodeURIComponent(code)}&fields=all&useSecondaryLanguage=false`;
    const signature = generateSignature();
    console.log('Generated Signature:', signature);
    console.log('Hotelbeds Request URL:', url);

    const hotelbedsResponse = await makeHotelbedsRequest(
      'GET',
      url,
      {
        headers: {
          'Api-key': process.env.HOTELBEDS_API_KEY,
          'X-Signature': signature,
          'Accept': 'application/json',
        },
      }
    );

    const facilities = await fetchFacilities();
    const enrichedHotels = hotelbedsResponse.data.hotels.map((hotel) => ({
      ...hotel,
      facilities: hotel.facilities
        ? hotel.facilities.map((facility) => {
            const facilityInfo = facilities.find(
              (f) => f.code === facility.facilityCode && f.facilityGroupCode === facility.facilityGroupCode
            );
            return {
              ...facility,
              facilityName: facilityInfo?.description?.content || `Facility ${facility.facilityCode}`,
              description: facilityInfo?.description || { content: '' },
            };
          })
        : [],
    }));

    console.log('Content Response:', enrichedHotels.length, 'hotels');
    res.json({
      ...hotelbedsResponse.data,
      hotels: enrichedHotels,
    });
  } catch (err) {
    console.error('Error fetching content:', {
      message: err.message,
      response: err.response?.data || null,
      status: err.response?.status || null,
      headers: err.response?.headers || null,
      stack: err.stack,
    });

    if (err.response?.status === 404) {
      return res.status(404).json({ error: 'Hotel content not found for the provided code' });
    } else if (err.response?.status === 401) {
      return res.status(401).json({ error: 'Unauthorized: Invalid API key or signature' });
    } else if (err.response?.status === 400) {
      return res.status(400).json(err.response?.data || { error: 'Bad request to Hotelbeds API' });
    }

    res.status(err.response?.status || 500).json({
      error: err.response?.data?.error || 'Failed to fetch hotel content',
      details: err.message,
    });
  }
};

module.exports = { getHotelContent };