/**
 * Extract airport code from formatted airport string
 * @param {string} airportString - Formatted airport string (e.g., "DEL - Indira Gandhi International, Delhi")
 * @returns {string} - Airport code (e.g., "DEL")
 */
export default function extractAirportCode(airportString) {
  if (!airportString) return "";

  // If it's already just a code (3 letters), return it
  if (/^[A-Z]{3}$/.test(airportString)) {
    return airportString;
  }

  // Try to extract the code from the formatted string
  const match = airportString.match(/^([A-Z]{3})\s*-/);
  return match ? match[1] : airportString;
}

/**
 * Format airport object to display string
 * @param {Object} airport - Airport object
 * @param {string} airport.code - Airport code (e.g., "DEL")
 * @param {string} airport.name - Airport name (e.g., "Indira Gandhi International")
 * @param {string} airport.city - City name (e.g., "Delhi")
 * @returns {string} - Formatted string (e.g., "DEL - Indira Gandhi International, Delhi")
 */
function formatAirport(airport) {
  return `${airport.code} - ${airport.name}, ${airport.city}`;
}
