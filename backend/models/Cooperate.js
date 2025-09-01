const { adminsequelize, DataTypes } = require('../config/db');
const { agentsequelize } = require('../config/agentdb');

// const Staff = adminsequelize.define('Staff', {
//   staffId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   staffUniqueKey: {
//     type: DataTypes.STRING(50),
//     allowNull: false,
//     unique: true
//   },
//   // cooperateId: { type: DataTypes.STRING(50), allowNull: false, unique: true },
//   name: { type: DataTypes.STRING(100), allowNull: false },
//   email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
//   phone: { type: DataTypes.STRING(20), allowNull: false },
//   username: { type: DataTypes.STRING(100), allowNull: false, unique: true },
//   password: { type: DataTypes.STRING(255), allowNull: false },
// }, { tableName: 'Staff', timestamps: true });

// const B2BStaff = agentsequelize.define('Staff', {
//   staffId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   staffUniqueKey: {
//     type: DataTypes.STRING(50),
//     allowNull: false,
//     unique: true
//   },
//   // cooperateId: { type: DataTypes.STRING(50), allowNull: false, unique: true },
//   name: { type: DataTypes.STRING(100), allowNull: false },
//   email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
//   phone: { type: DataTypes.STRING(20), allowNull: false },
//   username: { type: DataTypes.STRING(100), allowNull: false, unique: true },
//   password: { type: DataTypes.STRING(255), allowNull: false },
// }, { tableName: 'Staff', timestamps: true });

// const GST = adminsequelize.define('GST', {
//   gstId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   gstNumber: { type: DataTypes.STRING(50), allowNull: false, unique: true },
//   gstCompanyName: { type: DataTypes.STRING(100), allowNull: false },
//   gstAddress: { type: DataTypes.STRING(255), allowNull: false },
//   gstArea: { type: DataTypes.STRING(100), allowNull: false },
//   gstCity: { type: DataTypes.STRING(100), allowNull: false },
//   gstPostalCode: { type: DataTypes.STRING(20), allowNull: false },
//   gstEmail: { type: DataTypes.STRING(100), allowNull: false },
//   gstPhoneNumber: { type: DataTypes.STRING(20), allowNull: false },
//   productionId: {
//     type: DataTypes.INTEGER,
//     allowNull: true,
//     // references: { model: 'CorperateProductions', key: 'productionId' },
//   },
//   productionName: { type: DataTypes.STRING(100), allowNull: true },
// }, { tableName: 'GST', timestamps: true });

// const B2BGST = agentsequelize.define('GST', {
//   gstId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   gstNumber: { type: DataTypes.STRING(50), allowNull: false, unique: true },
//   gstCompanyName: { type: DataTypes.STRING(100), allowNull: false },
//   gstAddress: { type: DataTypes.STRING(255), allowNull: false },
//   gstArea: { type: DataTypes.STRING(100), allowNull: false },
//   gstCity: { type: DataTypes.STRING(100), allowNull: false },
//   gstPostalCode: { type: DataTypes.STRING(20), allowNull: false },
//   gstEmail: { type: DataTypes.STRING(100), allowNull: false },
//   gstPhoneNumber: { type: DataTypes.STRING(20), allowNull: false },
//   productionId: {
//     type: DataTypes.INTEGER,
//     allowNull: true,
//     // references: { model: 'CorperateProductions', key: 'productionId' },
//   },
//   productionName: { type: DataTypes.STRING(100), allowNull: true },
// }, { tableName: 'GST', timestamps: true });

// const CooperateProduction = adminsequelize.define('CooperateProduction', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   productionName: { type: DataTypes.STRING(100), allowNull: false },
//   gstNo: { type: DataTypes.STRING(50), allowNull: false },
//   phone: { type: DataTypes.STRING(20), allowNull: false },
//   email: { type: DataTypes.STRING(100), allowNull: false },
//   ownerName: { type: DataTypes.STRING(100), allowNull: false },
//   staff: { type: DataTypes.JSON, allowNull: true },
//   cooperateIds: { type: DataTypes.JSON, allowNull: true },
//   gstId: {
//     type: DataTypes.INTEGER,
//     allowNull: true,
//     references: { model: 'GST', key: 'gstId' },
//   },
// }, { tableName: 'CooperateProductions', timestamps: true });

// const B2BCooperateProduction = agentsequelize.define('CooperateProduction', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   productionName: { type: DataTypes.STRING(100), allowNull: false },
//   gstNo: { type: DataTypes.STRING(50), allowNull: false },
//   phone: { type: DataTypes.STRING(20), allowNull: false },
//   email: { type: DataTypes.STRING(100), allowNull: false },
//   ownerName: { type: DataTypes.STRING(100), allowNull: false },
//   staff: { type: DataTypes.JSON, allowNull: true },
//   cooperateIds: { type: DataTypes.JSON, allowNull: true },
// }, { tableName: 'CooperateProductions', timestamps: true });

// const CooperateProject = adminsequelize.define('CooperateProject', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   name: { type: DataTypes.STRING(100), allowNull: false },
//   imageUrl: { type: DataTypes.STRING(255), allowNull: true },
//   productionId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: { model: 'CooperateProductions', key: 'id' },
//   },
// }, { tableName: 'CooperateProjects', timestamps: true });

// const B2BCooperateProject = agentsequelize.define('CooperateProject', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   name: { type: DataTypes.STRING(100), allowNull: false },
//   imageUrl: { type: DataTypes.STRING(255), allowNull: true },
//   productionId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: { model: 'CooperateProductions', key: 'id' },
//   },
// }, { tableName: 'CooperateProjects', timestamps: true });

// const CooperateProductionStaffs = adminsequelize.define('CooperateProductionStaffs', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   productionId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: { model: 'CooperateProductions', key: 'id' },
//   },
//   cooperateId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: { model: 'cooperate', key: 'id' },
//   },
// }, { tableName: 'CooperateProductionStaffs', timestamps: true });

// const B2BCooperateProductionStaffs = agentsequelize.define('CooperateProductionStaffs', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   productionId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: { model: 'CooperateProductions', key: 'id' },
//   },
//   cooperateId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: { model: 'cooperate', key: 'id' },
//   },
// }, { tableName: 'CooperateProductionStaffs', timestamps: true });

// const CooperateRequestLog = agentsequelize.define('CooperateRequestLog', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   cooperateId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: { model: 'cooperate', key: 'id' },
//   },
//   cooperateUniqueKey: { type: DataTypes.STRING, allowNull: false },
//   orgName: { type: DataTypes.STRING, allowNull: false },
//   origin: { type: DataTypes.STRING, allowNull: true },
//   destination: { type: DataTypes.STRING, allowNull: true },
//   originCode: { type: DataTypes.STRING, allowNull: true },
//   destinationCode: { type: DataTypes.STRING, allowNull: true },
//   departureDate: { type: DataTypes.DATE, allowNull: true },
//   returnDate: { type: DataTypes.DATE, allowNull: true },
//   adults: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
//   children: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
//   infants: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
//   directOnly: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
//   connecting: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
//   bookingClass: { type: DataTypes.STRING, allowNull: false, defaultValue: 'Economy' },
//   multiCity: { type: DataTypes.JSON, allowNull: true },
//   tripType: { type: DataTypes.STRING, allowNull: false },
//   isInternationalTrip: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
// }, { tableName: 'CooperateRequestLog', timestamps: true });

// const CooperatePNR = agentsequelize.define('CooperatePNR', {
//   id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
//   cooperateId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: { model: 'cooperate', key: 'id' },
//   },
//   cooperateUniqueKey: { type: DataTypes.STRING, allowNull: false },
//   cooperateName: { type: DataTypes.STRING, allowNull: false },
//   requestLogId: {
//     type: DataTypes.INTEGER,
//     allowNull: true,
//     references: { model: 'CooperateRequestLog', key: 'id' },
//   },
//   TraceId: { type: DataTypes.STRING, allowNull: true },
//   TransactionId: { type: DataTypes.STRING, allowNull: true },
//   ResponseTime: { type: DataTypes.STRING, allowNull: true },
//   ResponseMessage: { type: DataTypes.JSON, allowNull: true },
//   Version: { type: DataTypes.STRING, allowNull: true },
//   Status: { type: DataTypes.STRING, allowNull: true },
//   ActionStatus: { type: DataTypes.JSON, allowNull: true },
//   ProviderReservationInfo: { type: DataTypes.JSON, allowNull: true },
//   GeneralRemark: { type: DataTypes.JSON, allowNull: true },
//   AgencyInfo: { type: DataTypes.JSON, allowNull: true },
//   AgencyContactInfo: { type: DataTypes.JSON, allowNull: true },
//   FormOfPayment: { type: DataTypes.JSON, allowNull: true },
//   LocatorCode: { type: DataTypes.STRING, allowNull: true },
// }, { tableName: 'CooperatePNR', timestamps: true });

// const CooperateBookingTraveler = agentsequelize.define('CooperateBookingTraveler', {
//   id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
//   pnrId: {
//     type: DataTypes.BIGINT,
//     allowNull: false,
//     references: { model: 'CooperatePNR', key: 'id' },
//   },
//   cooperateId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: { model: 'cooperate', key: 'id' },
//   },
//   cooperateUniqueKey: { type: DataTypes.STRING, allowNull: false },
//   Key: { type: DataTypes.STRING, allowNull: true },
//   TravelerType: { type: DataTypes.STRING, allowNull: true },
//   BookingTravelerName: { type: DataTypes.JSON, allowNull: true },
//   PhoneNumber: { type: DataTypes.JSON, allowNull: true },
//   Email: { type: DataTypes.JSON, allowNull: true },
//   SSR: { type: DataTypes.JSON, allowNull: true },
//   Address: { type: DataTypes.JSON, allowNull: true },
// }, { tableName: 'CooperateBookingTraveler', timestamps: true });

// const CooperateAirSegment = agentsequelize.define('CooperateAirSegment', {
//   id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
//   pnrId: {
//     type: DataTypes.BIGINT,
//     allowNull: false,
//     references: { model: 'CooperatePNR', key: 'id' },
//   },
//   cooperateId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: { model: 'cooperate', key: 'id' },
//   },
//   cooperateUniqueKey: { type: DataTypes.STRING, allowNull: false },
//   Key: { type: DataTypes.STRING, allowNull: true },
//   Group: { type: DataTypes.STRING, allowNull: true },
//   Carrier: { type: DataTypes.STRING, allowNull: true },
//   CabinClass: { type: DataTypes.STRING, allowNull: true },
//   FlightNumber: { type: DataTypes.STRING, allowNull: true },
//   ProviderCode: { type: DataTypes.STRING, allowNull: true },
//   Origin: { type: DataTypes.STRING, allowNull: true },
//   Destination: { type: DataTypes.STRING, allowNull: true },
//   DepartureTime: { type: DataTypes.STRING, allowNull: true },
//   ArrivalTime: { type: DataTypes.STRING, allowNull: true },
//   TravelTime: { type: DataTypes.STRING, allowNull: true },
//   Distance: { type: DataTypes.STRING, allowNull: true },
//   ClassOfService: { type: DataTypes.STRING, allowNull: true },
//   ETicketability: { type: DataTypes.STRING, allowNull: true },
//   Equipment: { type: DataTypes.STRING, allowNull: true },
//   Status: { type: DataTypes.STRING, allowNull: true },
//   ChangeOfPlane: { type: DataTypes.STRING, allowNull: true },
//   GuaranteedPaymentCarrier: { type: DataTypes.STRING, allowNull: true },
//   ProviderReservationInfoRef: { type: DataTypes.STRING, allowNull: true },
//   TravelOrder: { type: DataTypes.STRING, allowNull: true },
//   ProviderSegmentOrder: { type: DataTypes.STRING, allowNull: true },
//   OptionalServicesIndicator: { type: DataTypes.STRING, allowNull: true },
//   AvailabilitySource: { type: DataTypes.STRING, allowNull: true },
//   ParticipantLevel: { type: DataTypes.STRING, allowNull: true },
//   LinkAvailability: { type: DataTypes.STRING, allowNull: true },
//   FlightDetails: { type: DataTypes.JSON, allowNull: true },
//   SellMessage: { type: DataTypes.JSON, allowNull: true },
// }, { tableName: 'CooperateAirSegment', timestamps: true });

// const CooperatePriceInfo = agentsequelize.define('CooperatePriceInfo', {
//   id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
//   pnrId: {
//     type: DataTypes.BIGINT,
//     allowNull: false,
//     references: { model: 'CooperatePNR', key: 'id' },
//   },
//   cooperateId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: { model: 'cooperate', key: 'id' },
//   },
//   cooperateUniqueKey: { type: DataTypes.STRING, allowNull: false },
//   Key: { type: DataTypes.STRING, allowNull: true },
//   TotalPrice: { type: DataTypes.STRING, allowNull: true },
//   BasePrice: { type: DataTypes.STRING, allowNull: true },
//   ApproximateTotalPrice: { type: DataTypes.STRING, allowNull: true },
//   ApproximateBasePrice: { type: DataTypes.STRING, allowNull: true },
//   Taxes: { type: DataTypes.STRING, allowNull: true },
//   LatestTicketingTime: { type: DataTypes.STRING, allowNull: true },
//   TrueLastDateToTicket: { type: DataTypes.STRING, allowNull: true },
//   PricingMethod: { type: DataTypes.STRING, allowNull: true },
//   Refundable: { type: DataTypes.STRING, allowNull: true },
//   Exchangeable: { type: DataTypes.STRING, allowNull: true },
//   IncludesVAT: { type: DataTypes.STRING, allowNull: true },
//   ETicketability: { type: DataTypes.STRING, allowNull: true },
//   PlatingCarrier: { type: DataTypes.STRING, allowNull: true },
//   ProviderCode: { type: DataTypes.STRING, allowNull: true },
//   ProviderReservationInfoRef: { type: DataTypes.STRING, allowNull: true },
//   AirPricingInfoGroup: { type: DataTypes.STRING, allowNull: true },
//   PricingType: { type: DataTypes.STRING, allowNull: true },
//   FareCalculationInd: { type: DataTypes.STRING, allowNull: true },
//   FareInfo: { type: DataTypes.JSON, allowNull: true },
//   BookingInfo: { type: DataTypes.JSON, allowNull: true },
//   TaxInfo: { type: DataTypes.JSON, allowNull: true },
//   FareCalc: { type: DataTypes.JSON, allowNull: true },
//   PassengerType: { type: DataTypes.JSON, allowNull: true },
//   BookingTravelerRef: { type: DataTypes.JSON, allowNull: true },
//   ChangePenalty: { type: DataTypes.JSON, allowNull: true },
//   CancelPenalty: { type: DataTypes.JSON, allowNull: true },
//   AirPricingModifiers: { type: DataTypes.JSON, allowNull: true },
//   TicketingModifiersRef: { type: DataTypes.JSON, allowNull: true },
// }, { tableName: 'CooperatePriceInfo', timestamps: true });

// // Define relationships
// // Define relationships for adminurbane (sequelize)
// CooperateProduction.belongsToMany(Staff, {
//   through: CooperateProductionStaffs,
//   as: 'CooperateMembers',
//   foreignKey: 'productionId',
//   otherKey: 'cooperateId',
// });

// Staff.belongsToMany(CooperateProduction, {
//   through: CooperateProductionStaffs,
//   as: 'Productions',
//   foreignKey: 'cooperateId',
//   otherKey: 'productionId',
// });

// // Define relationships for agenturbane (agentsequelize)
// B2BCooperateProduction.belongsToMany(B2BStaff, {
//   through: B2BCooperateProductionStaffs,
//   as: 'CooperateMembers',
//   foreignKey: 'productionId',
//   otherKey: 'cooperateId',
// });

// B2BStaff.belongsToMany(B2BCooperateProduction, {
//   through: B2BCooperateProductionStaffs,
//   as: 'Productions',
//   foreignKey: 'cooperateId',
//   otherKey: 'productionId',
// });

// // Define relationship for CooperateProject
// CooperateProduction.hasMany(CooperateProject, {
//   foreignKey: 'productionId',
//   as: 'Projects',
// });

// CooperateProject.belongsTo(CooperateProduction, {
//   foreignKey: 'productionId',
// });

// // Define relationship for B2BCooperateProject
// B2BCooperateProduction.hasMany(B2BCooperateProject, {
//   foreignKey: 'productionId',
//   as: 'Projects',
// });

// B2BCooperateProject.belongsTo(B2BCooperateProduction, {
//   foreignKey: 'productionId',
// });
// module.exports = {
//   Staff,
//   B2BStaff,
//   CooperateProduction,
//   B2BCooperateProduction,
//   CooperateProject,
//   B2BCooperateProject,
//   CooperateProductionStaffs,
//   B2BCooperateProductionStaffs,
//   CooperateRequestLog,
//   CooperatePNR,
//   CooperateBookingTraveler,
//   CooperateAirSegment,
//   CooperatePriceInfo,
// };

const Staff = agentsequelize.define('Staff', {
  staffId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  staffUniqueKey: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  name: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  phone: { type: DataTypes.STRING(20), allowNull: false },
  username: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  password: { type: DataTypes.STRING(255), allowNull: false },
}, { tableName: 'Staff', timestamps: true });

const GST = agentsequelize.define('GST', {
  gstId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  gstNumber: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  gstCompanyName: { type: DataTypes.STRING(100), allowNull: false },
  gstAddress: { type: DataTypes.STRING(255), allowNull: false },
  gstArea: { type: DataTypes.STRING(100), allowNull: false },
  gstCity: { type: DataTypes.STRING(100), allowNull: false },
  gstPostalCode: { type: DataTypes.STRING(20), allowNull: false },
  gstEmail: { type: DataTypes.STRING(100), allowNull: false },
  gstPhoneNumber: { type: DataTypes.STRING(20), allowNull: false },
  productionId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    // references: { model: 'CorperateProductions', key: 'productionId' },
  },
  productionName: { type: DataTypes.STRING(100), allowNull: true },
}, { tableName: 'GST', timestamps: true });

const CorperateProduction = agentsequelize.define('CorperateProduction', {
  productionId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  productionName: { type: DataTypes.STRING(100), allowNull: false },
  ownerName: { type: DataTypes.STRING(100), allowNull: false },
  gstId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'GST', key: 'gstId' },
  },
}, { tableName: 'CorperateProductions', timestamps: true });

const CorperateProject = agentsequelize.define('CorperateProject', {
  corperateProjectId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  imageUrl: { type: DataTypes.STRING(255), allowNull: true },
  whatsappGroupLink: { type: DataTypes.STRING(255), allowNull: true },
  productionId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'CorperateProductions', key: 'productionId' },
  },
}, { tableName: 'CorperateProjects', timestamps: true });

const CorperateProductionStaffs = agentsequelize.define('CorperateProductionStaffs', {
  corperateProductionStaffsId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  productionId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'CorperateProductions', key: 'productionId' },
  },
  staffId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'Staff', key: 'staffId' },
  },
}, { tableName: 'CorperateProductionStaffs', timestamps: true });

CorperateProduction.belongsToMany(Staff, {
  through: CorperateProductionStaffs,
  as: 'StaffMembers',
  foreignKey: 'productionId',
  otherKey: 'staffId',
});

Staff.belongsToMany(CorperateProduction, {
  through: CorperateProductionStaffs,
  as: 'Productions',
  foreignKey: 'staffId',
  otherKey: 'productionId',
});

CorperateProduction.hasMany(CorperateProject, {
  foreignKey: 'productionId',
  as: 'Projects',
});

CorperateProject.belongsTo(CorperateProduction, {
  foreignKey: 'productionId',
});

CorperateProduction.belongsTo(GST, {
  foreignKey: 'gstId',
  as: 'GSTDetails',
});

// GST.hasMany(CorperateProduction, {
//   foreignKey: 'gstId',
// });

module.exports = {
  Staff,
  GST,
  CorperateProduction,
  CorperateProject,
  CorperateProductionStaffs,
};