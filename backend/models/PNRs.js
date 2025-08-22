// const { DataTypes } = require('sequelize');
// const { Agents } = require('./Agents');
// const { agentsequelize } = require('../config/agentdb');
// const SearchRequest = require('./SearchRequest');
// const { search } = require('../routes/galieoapiroutes');
// const {PNR} = require('./PNR');
// const {BookingTraveler} = require('./BookingTraveler');
// const {AirSegment} = require('./AirSegment');
// const {AirPricingInfo} = require('./AirPricingInfo');

// const RequestLog = agentsequelize.define('RequestLog', {
//   id: {
//     type: DataTypes.INTEGER,
//     primaryKey: true,
//     autoIncrement: true,
//   },
//   agentId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//   },
//   agentUniqueKey: {
//     type: DataTypes.STRING,
//     allowNull: false,
//   },
//   orgName: {
//     type: DataTypes.STRING,
//     allowNull: false,
//   },
//   origin: {
//     type: DataTypes.STRING,
//     allowNull: true, // Nullable for multi-city trips
//   },
//   destination: {
//     type: DataTypes.STRING,
//     allowNull: true, // Nullable for multi-city trips
//   },
//   originCode: {
//     type: DataTypes.STRING,
//     allowNull: true, // From originAirport.code
//   },
//   destinationCode: {
//     type: DataTypes.STRING,
//     allowNull: true, // From destinationAirport.code
//   },
//   departureDate: {
//     type: DataTypes.DATE,
//     allowNull: true, // Nullable for multi-city trips
//   },
//   returnDate: {
//     type: DataTypes.DATE,
//     allowNull: true, // Nullable for one-way or multi-city
//   },
//   adults: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     defaultValue: 0,
//   },
//   children: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     defaultValue: 0,
//   },
//   infants: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     defaultValue: 0,
//   },
//   directOnly: {
//     type: DataTypes.BOOLEAN,
//     allowNull: false,
//     defaultValue: false,
//   },
//   connecting: {
//     type: DataTypes.BOOLEAN,
//     allowNull: false,
//     defaultValue: true,
//   },
//   bookingClass: {
//     type: DataTypes.STRING,
//     allowNull: false,
//     defaultValue: 'Economy',
//   },
//   multiCity: {
//     type: DataTypes.JSON,
//     allowNull: true, // Store multiCity array as JSON
//   },
//   tripType: {
//     type: DataTypes.STRING,
//     allowNull: false,
//   },
//   isInternationalTrip: {
//     type: DataTypes.BOOLEAN,
//     allowNull: false,
//     defaultValue: false,
//   },
// }, {
//   tableName: 'RequestLog',
//   timestamps: true,
// });
// const PNRs = agentsequelize.define('PNR', {
//   id: {
//     type: DataTypes.BIGINT,
//     primaryKey: true,
//     autoIncrement: true,
//   },
//   agentId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: {
//       model: Agents,
//       key: 'id',
//     },
//   },
//   agentUniqueKey: {
//     type: DataTypes.STRING,
//     allowNull: false,
//   },
//   agentName: {
//     type: DataTypes.STRING,
//     allowNull: false,
//   },
//   searchId: {
//     type: DataTypes.INTEGER,
//     allowNull: true, // Nullable to support existing PNRs; set to false if all PNRs must link to RequestLog
//     references: {
//       model: SearchRequest,
//       key: 'id',
//     },
//   },
//   TraceId: {
//     type: DataTypes.STRING,
//     allowNull: true,
//   },
//   TransactionId: {
//     type: DataTypes.STRING,
//     allowNull: true,
//   },
//   ResponseTime: {
//     type: DataTypes.STRING,
//     allowNull: true,
//   },
//   ResponseMessage: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   Version: {
//     type: DataTypes.STRING,
//     allowNull: true,
//   },
//   Status: {
//     type: DataTypes.STRING,
//     allowNull: true,
//   },
//   ActionStatus: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   ProviderReservationInfo: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   GeneralRemark: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   AgencyInfo: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   AgencyContactInfo: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   FormOfPayment: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   LocatorCode: {
//     type: DataTypes.STRING,
//     allowNull: true,
//   },
// }, {
//   tableName: 'PNR',
//   timestamps: true,
//   createdAt: 'createdAt',
//   updatedAt: 'updatedAt',
// });
// // const BookingTraveler = agentsequelize.define('BookingTraveler', {
// //   id: {
// //     type: DataTypes.BIGINT,
// //     primaryKey: true,
// //     autoIncrement: true,
// //   },
// //   pnrId: {
// //     type: DataTypes.BIGINT,
// //     allowNull: false,
// //     references: {
// //       model: PNR,
// //       key: 'id',
// //     },
// //   },
// //   agentId: {
// //     type: DataTypes.INTEGER,
// //     allowNull: false,
// //     references: {
// //       model: Agents,
// //       key: 'id',
// //     },
// //   },
// //   agentUniqueKey: {
// //     type: DataTypes.STRING,
// //     allowNull: false,
// //   },
// //   Key: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   TravelerType: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   BookingTravelerName: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //   },
// //   PhoneNumber: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //   },
// //   Email: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //   },
// //   SSR: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //   },
// //   Address: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //   },
// // }, {
// //   tableName: 'BookingTraveler',
// //   timestamps: true,
// //   createdAt: 'createdAt',
// //   updatedAt: 'updatedAt',
// // });
// // const AirSegment = agentsequelize.define('AirSegment', {
// //   id: {
// //     type: DataTypes.BIGINT,
// //     primaryKey: true,
// //     autoIncrement: true,
// //   },
// //   pnrId: {
// //     type: DataTypes.BIGINT,
// //     allowNull: false,
// //     references: {
// //       model: PNR,
// //       key: 'id',
// //     },
// //   },
// //   agentId: {
// //     type: DataTypes.INTEGER,
// //     allowNull: false,
// //     references: {
// //       model: Agents,
// //       key: 'id',
// //     },
// //   },
// //   agentUniqueKey: {
// //     type: DataTypes.STRING,
// //     allowNull: false,
// //   },
// //   Key: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   Group: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   Carrier: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   CabinClass: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   FlightNumber: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   ProviderCode: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   Origin: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   Destination: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   DepartureTime: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   ArrivalTime: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   TravelTime: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   Distance: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   ClassOfService: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   ETicketability: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   Equipment: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   Status: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   ChangeOfPlane: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   GuaranteedPaymentCarrier: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   ProviderReservationInfoRef: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   TravelOrder: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   ProviderSegmentOrder: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   OptionalServicesIndicator: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   AvailabilitySource: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   ParticipantLevel: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   LinkAvailability: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   FlightDetails: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //     field: 'FlightDetails',
// //   },
// //   SellMessage: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //     field: 'SellMessage',
// //   },
// // }, {
// //   tableName: 'AirSegment',
// //   timestamps: true,
// //   createdAt: 'createdAt',
// //   updatedAt: 'updatedAt',
// // });
// // const AirPricingInfo = agentsequelize.define('AirPricingInfo', {
// //   id: {
// //     type: DataTypes.BIGINT,
// //     primaryKey: true,
// //     autoIncrement: true,
// //   },
// //   pnrId: {
// //     type: DataTypes.BIGINT,
// //     allowNull: false,
// //     references: {
// //       model: PNR,
// //       key: 'id',
// //     },
// //   },
// //   agentId: {
// //     type: DataTypes.INTEGER,
// //     allowNull: false,
// //     references: {
// //       model: Agents,
// //       key: 'id',
// //     },
// //   },
// //   agentUniqueKey: {
// //     type: DataTypes.STRING,
// //     allowNull: false,
// //   },
// //   Key: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   TotalPrice: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   BasePrice: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   ApproximateTotalPrice: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   ApproximateBasePrice: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   Taxes: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   LatestTicketingTime: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   TrueLastDateToTicket: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   PricingMethod: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   Refundable: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   Exchangeable: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   IncludesVAT: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   ETicketability: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   PlatingCarrier: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   ProviderCode: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   ProviderReservationInfoRef: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   AirPricingInfoGroup: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   PricingType: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   FareCalculationInd: {
// //     type: DataTypes.STRING,
// //     allowNull: true,
// //   },
// //   FareInfo: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //     field: 'FareInfo',
// //   },
// //   BookingInfo: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //     field: 'BookingInfo',
// //   },
// //   TaxInfo: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //     field: 'TaxInfo',
// //   },
// //   FareCalc: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //     field: 'FareCalc',
// //   },
// //   PassengerType: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //     field: 'PassengerType',
// //   },
// //   BookingTravelerRef: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //     field: 'BookingTravelerRef',
// //   },
// //   ChangePenalty: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //     field: 'ChangePenalty',
// //   },
// //   CancelPenalty: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //     field: 'CancelPenalty',
// //   },
// //   AirPricingModifiers: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //     field: 'AirPricingModifiers',
// //   },
// //   TicketingModifiersRef: {
// //     type: DataTypes.JSON,
// //     allowNull: true,
// //     field: 'TicketingModifiersRef',
// //   },
// // }, {
// //   tableName: 'AirPricingInfo',
// //   timestamps: true,
// //   createdAt: 'createdAt',
// //   updatedAt: 'updatedAt',
// // });

// // Define relationships
// // RequestLog.hasMany(PNR, { foreignKey: 'requestLogId' }); // One RequestLog can have many PNRs
// SearchRequest.hasMany(PNR, { foreignKey: 'searchRequestId' }); // One RequestLog can have many PNRs
// Agents.hasMany(SearchRequest, { foreignKey: 'agentId' });
// // Agents.hasMany(RequestLog, { foreignKey: 'agentId' });
// SearchRequest.belongsTo(Agents, { foreignKey: 'agentId' });
// PNR.hasMany(BookingTraveler, { foreignKey: 'pnrId' });
// BookingTraveler.belongsTo(PNR, { foreignKey: 'pnrId' });
// PNR.hasMany(AirSegment, { foreignKey: 'pnrId' });
// AirSegment.belongsTo(PNR, { foreignKey: 'pnrId' });
// PNR.hasMany(AirPricingInfo, { foreignKey: 'pnrId' });
// AirPricingInfo.belongsTo(PNR, { foreignKey: 'pnrId' });
// Agents.hasMany(PNR, { foreignKey: 'agentId' });
// PNR.belongsTo(Agents, { foreignKey: 'agentId' });
// Agents.hasMany(BookingTraveler, { foreignKey: 'agentId' });
// BookingTraveler.belongsTo(Agents, { foreignKey: 'agentId' });
// Agents.hasMany(AirSegment, { foreignKey: 'agentId' });
// AirSegment.belongsTo(Agents, { foreignKey: 'agentId' });
// Agents.hasMany(AirPricingInfo, { foreignKey: 'agentId' });
// AirPricingInfo.belongsTo(Agents, { foreignKey: 'agentId' });

// module.exports = {
//   PNR,
//   AirPricingInfo,
//   AirSegment,
//   BookingTraveler,
//   Agents
// };