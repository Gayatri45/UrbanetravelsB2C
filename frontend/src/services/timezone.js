// import { DateTime } from "luxon";
// import airportTimezone from "airport-timezone";

// /**
//  * Converts time to the timezone of a given airport code.
//  * @param {string} airportCode - 3-letter IATA airport code (e.g., "RUH", "AUH").
//  * @param {string} isoTime - ISO date string with timezone offset.
//  * @returns {string} - Time converted to the airport's timezone (formatted).
//  */
// function convertTimeToAirportTimezone(airportCode, isoTime) {
//   const airportTz = airportTimezone(airportCode.toUpperCase());

//   if (!airportTz) {
//     return `Timezone not found for airport code: ${airportCode}`;
//   }

//   const convertedTime = DateTime.fromISO(isoTime)
//     .setZone(airportTz)
//     .toFormat("yyyy-MM-dd HH:mm");

//   return convertedTime;
// }    


import { DateTime } from 'luxon';
import airportTimezones from 'airport-timezone';

function convertTimeToAirportTimezone(airportCode, isoTime) {
  const timezone = airportTimezones[airportCode.toUpperCase()];

//   if (!timezone) {
//     return `Timezone not found for airport code: ${airportCode}`;
//   }

  const convertedTime = DateTime.fromISO(isoTime)
    .setZone(timezone)
    .toFormat("hh:mm a, dd MMM yyyy");

  return convertedTime;
}


export default convertTimeToAirportTimezone;
