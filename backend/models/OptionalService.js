const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { FlightBooking } = require('./FlightBooking');
const OptionalServices = require('./OptionalServices');
const { Agents } = require('./Agents');
const { Cooperate, Staff } = require('./Cooperate');

const OptionalService = agentsequelize.define('OptionalService', {
  optionalServiceId: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  optionalServicesId: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: OptionalServices,
      key: 'optionalServicesId',
    },
  },
  flightBookingId: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: FlightBooking,
      key: 'flightBookingId',
    },
  },
  agentId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Agents,
      key: 'agentId',
    },
  },
  agentUniqueKey: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  staffId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: Staff, key: 'StaffId' },
  },
  staffUniqueKey: {
    type: DataTypes.STRING,
    allowNull: true,
  }, 
  // === New Fields ===
  Type: { type: DataTypes.STRING, allowNull: true },
  TotalPrice: { type: DataTypes.STRING, allowNull: true },
  SupplierCode: { type: DataTypes.STRING, allowNull: true },
  ServiceStatus: { type: DataTypes.STRING, allowNull: true },
  SequenceNumber: { type: DataTypes.STRING, allowNull: true },
  ServiceSubCode: { type: DataTypes.STRING, allowNull: true },
  SSRCode: { type: DataTypes.STRING, allowNull: true },
  IssuanceReason: { type: DataTypes.STRING, allowNull: true },
  Key: { type: DataTypes.STRING, allowNull: true },
  AssessIndicator: { type: DataTypes.STRING, allowNull: true },
  InclusiveOfTax: { type: DataTypes.STRING, allowNull: true },
  InterlineSettlementAllowed: { type: DataTypes.STRING, allowNull: true },
  GeographySpecification: { type: DataTypes.STRING, allowNull: true },
  Source: { type: DataTypes.STRING, allowNull: true },
  ProviderCode: { type: DataTypes.STRING, allowNull: true },
  Quantity: { type: DataTypes.STRING, allowNull: true },
  BasePrice: { type: DataTypes.STRING, allowNull: true },
  ApproximateTotalPrice: { type: DataTypes.STRING, allowNull: true },
  ApproximateBasePrice: { type: DataTypes.STRING, allowNull: true },
  Taxes: { type: DataTypes.STRING, allowNull: true },
  SellPrice: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  PseudoCityCode: { type: DataTypes.STRING, allowNull: true },

  // Nested JSON objects (store as JSON)
  ServiceInfo: { type: DataTypes.JSON, allowNull: true },
  AdditionalInfo: { type: DataTypes.JSON, allowNull: true },
  ServiceData: { type: DataTypes.JSON, allowNull: true },
  EMDId: { type: DataTypes.BIGINT, allowNull: true },
   
  //Service Data fields
  AirSegmentRef: { type: DataTypes.JSON, allowNull: true },
  BookingTravelerRef: { type: DataTypes.JSON, allowNull: true },
  TravelerType: { type: DataTypes.JSON, allowNull: true },
  SSRRef: { type: DataTypes.JSON, allowNull: true },  

  // Keep your existing CreateDate but correct type
  CreateDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  
}, {
  tableName: 'OptionalService',
  timestamps: true,
});

// Relations
FlightBooking.hasMany(OptionalService, { foreignKey: 'flightBookingId' });
OptionalService.belongsTo(FlightBooking, { foreignKey: 'flightBookingId' });

OptionalServices.hasMany(OptionalService, { foreignKey: 'optionalServicesId' });
OptionalService.belongsTo(OptionalServices, { foreignKey: 'optionalServicesId' });

module.exports = OptionalService;
