const axios = require('axios');
const crypto = require('crypto');

const API_KEY = process.env.HOTELBEDS_API_KEY;
const API_SECRET = process.env.HOTELBEDS_API_SECRET;
const EXCHANGE_RATE_API_KEY = process.env.EXCHANGE_RATE_API_KEY;

// Cache for facility types and exchange rates
let facilityCache = null;
let exchangeRateCache = { rates: {}, timestamp: 0 };
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour in ms

// Utility function to delay execution
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Generate Hotelbeds API signature
const generateSignature = () => {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = crypto
    .createHash('sha256')
    .update(API_KEY + API_SECRET + timestamp)
    .digest('hex');
  return signature;
};

// Fetch exchange rates
const fetchExchangeRates = async (baseCurrency = 'EUR') => {
  const now = Date.now();
  if (
    exchangeRateCache.rates[baseCurrency] &&
    now - exchangeRateCache.timestamp < CACHE_DURATION
  ) {
    console.log(`Using cached exchange rates for ${baseCurrency}`);
    return exchangeRateCache.rates[baseCurrency];
  }

  try {
    const response = await axios.get(
      `https://open.er-api.com/v6/latest/${baseCurrency}`,
      {
        params: { apikey: EXCHANGE_RATE_API_KEY },
      }
    );
    const rates = response.data.conversion_rates;
    exchangeRateCache.rates[baseCurrency] = rates;
    exchangeRateCache.timestamp = now;
    console.log(`Fetched exchange rates for ${baseCurrency}:`, rates.INR);
    return rates;
  } catch (err) {
    return { INR: baseCurrency === 'EUR' ? 90 : 1 };
  }
};

// Convert prices to INR
const convertToINR = async (amount, sourceCurrency) => {
  if (sourceCurrency === 'INR') return amount;
  const rates = await fetchExchangeRates(sourceCurrency);
  const rate = rates.INR || 90;
  return parseFloat((amount * rate).toFixed(2));
};

// Fetch facility types
const fetchFacilities = async () => {
  if (facilityCache) return facilityCache;
  const signature = generateSignature();
  try {
    const response = await axios.get(
      'https://api.test.hotelbeds.com/hotel-content-api/1.0/types/facilities?from=1&to=1000',
      {
        headers: {
          'Api-key': API_KEY,
          'X-Signature': signature,
          'Accept': 'application/json',
        },
      }
    );
    facilityCache = response.data.facilities;
    console.log('Fetched facilities:', facilityCache.length);
    return facilityCache;
  } catch (err) {
    console.error('Error fetching facilities:', err.response?.data || err.message);
    throw err;
  }
};

// Utility function to make Hotelbeds API requests with retry on 429
const makeHotelbedsRequest = async (method, url, options, retries = 3, delayMs = 5000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await axios({
        method,
        url,
        ...options,
      });
      return response;
    } catch (err) {
      if (err.response?.status === 429 && attempt < retries) {
        console.warn(`Rate limit hit (429). Retrying (${attempt}/${retries}) after ${delayMs}ms...`);
        await delay(delayMs);
        continue;
      }
      throw err;
    }
  }
  throw new Error('Max retries reached for Hotelbeds API request');
};

module.exports = {
  generateSignature,
  fetchExchangeRates,
  convertToINR,
  fetchFacilities,
  makeHotelbedsRequest,
};