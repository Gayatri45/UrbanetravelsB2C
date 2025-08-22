// const { adminsequelize } = require('../config/db');
// const { agentsequelize } = require('../config/agentdb');

// // const { VisaCountry, VisaType, VisaFees, VisaBookings, VisaTravellers, VisaApplicant } = require('./Visa');
// // const { HotelsBookings, HotelsUsers, HotelsRates } = require('./Hotels');
// // const { AgentRegistrations } = require('./AgentRegistrations');
// // const { Agents } = require('./Agents');
// // const { Cooperate, B2BCooperate, CooperateProduction, B2BCooperateProduction, CooperateProject, B2BCooperateProject, CooperateProductionStaffs, B2BCooperateProductionStaffs, CooperateRequestLog, CooperatePNR, CooperateBookingTraveler, CooperateAirSegment, CooperatePriceInfo } = require('./Cooperate');
// // const { Bookings } = require('./Booking');
// // const { PNR, AirPricingInfo, AirSegment, BookingTraveler, RequestLog } = require('./PNR');
// // const { Airport, City, CityAirport } = require('./Airports');

// // // Relationships
// // const testConnections = async () => {
// //   try {
// //     await sequelize.authenticate();
// //     console.log('✅ MySQL adminurbane connection established.');
// //     await agentsequelize.authenticate();
// //     console.log('✅ MySQL agenturbane connection established.');
// //   } catch (error) {
// //     console.error('❌ Unable to connect to MySQL:', error.message);
// //     process.exit(1);
// //   }
// // };
// // testConnections();

// // module.exports = {
// //   sequelize,
// //   agentsequelize,
// //   AgentRegistrations,
// //   VisaCountry,
// //   VisaType,
// //   VisaFees,
// //   VisaBookings,
// //   VisaTravellers,
// //   VisaApplicant,
// //   Agents,
// //   HotelsBookings,
// //   HotelsUsers,
// //   HotelsRates,
// //   Bookings,
// //   Airport,
// //   City,
// //   CityAirport,
// //   PNR,
// //   AirPricingInfo,
// //   AirSegment,
// //   BookingTraveler,
// //   RequestLog,
// //   Cooperate,
// //   B2BCooperate,
// //   CooperateProduction,
// //   B2BCooperateProduction,
// //   CooperateProject,
// //   B2BCooperateProject,
// //   CooperateProductionStaffs,
// //   B2BCooperateProductionStaffs,
// //   CooperateRequestLog,
// //   CooperatePNR,
// //   CooperateBookingTraveler,
// //   CooperateAirSegment,
// //   CooperatePriceInfo,
// // };

// const { VisaCountry, VisaType, VisaFees, VisaBookings, VisaTravellers, VisaApplicant } = require('./Visa');
// const { HotelsBookings, HotelsUsers, HotelsRates } = require('./Hotels');
// const { AgentRegistrations } = require('./AgentRegistrations');
// const { Agents } = require('./Agents');
// const { Cooperate, B2BCooperate, CooperateProduction, B2BCooperateProduction, CooperateProject, B2BCooperateProject, CooperateProductionStaffs, B2BCooperateProductionStaffs, CooperateRequestLog, CooperatePNR, CooperateBookingTraveler, CooperateAirSegment, CooperatePriceInfo } = require('./Cooperate');
// const { Bookings } = require('./Booking');
// const { FlightBookings} = require('../models/FlightBooking');
// const { AirSegment} = require('../models/AirSegment');
// const { AirPricingInfo} = require('../models/AirPricingInfo');
// const { SearchRequest } = require('../models/SearchRequest');
// const { FlightTraveller } = require('../models/FlightTravelers');

// const { Airport, City, CityAirport } = require('./Airports');

// // Relationships
// const testConnections = async () => {
//   try {
//     await adminsequelize.authenticate();
//     console.log('✅ MySQL adminurbane connection established.');
//     await agentsequelize.authenticate();
//     console.log('✅ MySQL agenturbane connection established.');
//   } catch (error) {
//     console.error('❌ Unable to connect to MySQL:', error.message);
//     process.exit(1);
//   }
// };
// testConnections();

// module.exports = {
//   adminsequelize,
//   agentsequelize,
//   AgentRegistrations,
//   VisaCountry,
//   VisaType,
//   VisaFees,
//   VisaBookings,
//   VisaTravellers,
//   VisaApplicant,
//   Agents,
//   HotelsBookings,
//   HotelsUsers,
//   HotelsRates,
//   Bookings,
//   Airport,
//   City,
//   CityAirport,
//  FlightBookings,
//  SearchRequest,
//   AirPricingInfo,
//   AirSegment,
//   FlightTraveller,
//   Cooperate,
//   B2BCooperate,
//   CooperateProduction,
//   B2BCooperateProduction,
//   CooperateProject,
//   B2BCooperateProject,
//   CooperateProductionStaffs,
//   B2BCooperateProductionStaffs,
// };