require('dotenv').config();

const generateRandomCode = () => {
  const characters =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 12; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    result += characters[randomIndex];
  }
  return result;
};

const generateRandomKey = () => {
  const array = new Uint8Array(9); // 9 bytes will Base64-encode to 12 characters
  crypto.getRandomValues(array);
  return btoa(String.fromCharCode(...array));
};

const generateCustomKey = () => {
  const characters =
    'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';

  // Ensure the first character is a lowercase letter
  result += characters[Math.floor(Math.random() * 26)]; // a-z

  // Generate the rest of the characters (excluding the last 3 for '===')
  for (let i = 1; i < 16; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    result += characters[randomIndex];
  }

  // Append === at the end
  return result + '===';
};

function removeINR(price) {
  if (!price) return '0';
  return price.replace(/INR\s?|₹\s?|,/gi, '').trim();
}

function toNumber(price) {
  return parseFloat(removeINR(price)) || 0;
}

function removeMillisecondsFromDateTime(dateTimeString) {
  // Check if the string contains milliseconds (e.g., ".000")
  if (dateTimeString.includes('.')) {
    // Remove milliseconds while keeping timezone
    return dateTimeString.replace(/\.\d{3}/, '');
  }
  // Return unchanged if no milliseconds found
  return dateTimeString;
}

// console.log(generateCustomKey());
function generatePassengerXML(adults = 1, infants = 0, children = 0) {
  let passengerXML = '';
  const adultCount = parseInt(adults) || 1;
  const childCount = parseInt(children) || 0;
  const infantCount = parseInt(infants) || 0;

  for (let i = 0; i < adultCount; i++) {
    const ADTBookingTravelerRef = generateCustomKey();
    passengerXML += `<com:SearchPassenger BookingTravelerRef="${ADTBookingTravelerRef}" Code="ADT" Age="30" />
    `;
  }
  for (let i = 0; i < infantCount; i++) {
    const INFBookingTravelerRef = generateCustomKey();  
    passengerXML += `<com:SearchPassenger BookingTravelerRef="${INFBookingTravelerRef}" Code="INF" Age="01" PricePTCOnly="true" />
    `;
  }
  for (let i = 0; i < childCount; i++) {
    const CNNBookingTravelerRef = generateCustomKey();
    passengerXML += `<com:SearchPassenger BookingTravelerRef="${CNNBookingTravelerRef}" Code="CNN" Age="10" />
    `;
  }
  return passengerXML;
}

function generatePassengerBookingRef(adults = 1, infants = 0, children = 0) {
  const ADTRefs = [];
  const INFRefs = [];
  const CNNRefs = [];

  for (let i = 0; i < (parseInt(adults) || 1); i++) {
    ADTRefs.push(generateCustomKey());
  }
  for (let i = 0; i < (parseInt(infants) || 0); i++) {
    INFRefs.push(generateCustomKey());
  }
  for (let i = 0; i < (parseInt(children) || 0); i++) {
    CNNRefs.push(generateCustomKey());
  }

  return {
    ADTRefs,
    INFRefs,
    CNNRefs,
  };
}

// Process flight segments into a structured trip response
function processFlightSegments(segments, origin, destination) {
  const trip = {
    type: segments.length === 1 ? 'direct' : 'connecting',
    legs: [],
    fullTrip: '',
  };

  segments.forEach((segment) => {
    // console.log(segment);
    const leg = {
      Key: segment.Key,
      Origin: segment.Origin,
      Destination: segment.Destination,
      FlightNumber: segment.FlightNumber,
      Carrier: segment.Carrier,
      DepartureTime: segment.DepartureTime,
      ArrivalTime: segment.ArrivalTime,
      FlightTime: parseInt(segment.FlightTime) || 0,
      Group: segment.Group || '0',
      Equipment: segment.Equipment,
      Distance: segment.Distance,
      ETicketability: segment.ETicketability || 'Yes',
      ChangeOfPlane: segment.ChangeOfPlane || 'false',
      ParticipantLevel: segment.ParticipantLevel || 'Secure Sell',
      LinkAvailability: segment.LinkAvailability || 'true',
      PolledAvailabilityOption:
        segment.PolledAvailabilityOption || 'Polled avail used',
      OptionalServicesIndicator: segment.OptionalServicesIndicator || 'false',
      AvailabilitySource: segment.AvailabilitySource || 'S',
      AvailabilityDisplayType:
        segment.AvailabilityDisplayType || 'Fare Shop/Optimal Shop',
      ProviderCode: segment.ProviderCode || '1G',
      FlightDetailsRef: segment.FlightDetailsRef,
    };
    trip.legs.push(leg);
  });

  if (trip.type === 'direct') {
    trip.fullTrip = `${origin} to ${destination} (direct)`;
  } else {
    trip.fullTrip = `${origin} to ${destination} with ${segments.length - 1} stop(s): `;
    trip.fullTrip += trip.legs
      .map((leg) => `${leg.Origin} to ${leg.Destination}`)
      .join(' then ');
  }
  return trip;
}

function getBookingClassCodes(className) {
      const bookingClassMap = {
        economy: ['Y'],
        discountedEconomy: ['K'],
        premiumEconomy: ['W'],
        business: ['J'],
        discountedBusiness: ['Z'],
        first: ['F'],
        discountedFirst: ['A']
      };
      const key = className.toLowerCase().replace(/\s+/g, '');
      return bookingClassMap[key] || ['Y'];
}

// Export all utilities
module.exports = {
  generateRandomCode,
  generateRandomKey,
  generateCustomKey,
  removeINR,
  toNumber,
  removeMillisecondsFromDateTime,
  generatePassengerXML,
  generatePassengerBookingRef,
  processFlightSegments,
  getBookingClassCodes,
};