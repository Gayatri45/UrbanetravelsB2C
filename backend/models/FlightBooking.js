const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { Agents } = require('./Agents');
const { SearchRequest } = require('./SearchRequest');
const { Cooperate, Staff } = require('./Cooperate');

const FlightBooking = agentsequelize.define('FlightBooking', {
  flightBookingId: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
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
  orgName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  searchRequestId: {
    type: DataTypes.BIGINT,
    allowNull: true,
    references: {
      model: 'SearchRequest',
      key: 'searchRequestId',
    },
  },
  TraceId: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  TransactionId: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ResponseTime: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ResponseMessage: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  Version: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Status: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ActionStatus: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  ProviderReservationInfo: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  GeneralRemark: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  AgencyInfo: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  AgencyContactInfo: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  FormOfPayment: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  LocatorCode: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  OSIIds: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  PassiveReservation: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  Payment: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  TicketingModifiers: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  SupplierLocator: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  EMDSummaryInfoIds: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  UploadImageDocumentUrl: {
    type: DataTypes.STRING,
    allowNull: true,   
  },
  AirPricingInfoId: DataTypes.JSON,
  AirSegmentIds: DataTypes.JSON,
  FlightTravelersIds: DataTypes.JSON,
  SSRsIds: DataTypes.JSON,
  OptionalServicesId: DataTypes.BIGINT,
  ticketIds: DataTypes.JSON,
  ProductionId: DataTypes.BIGINT,
  ProjectId: DataTypes.BIGINT,
  IsImportPNR: DataTypes.BOOLEAN,
}, {
  tableName: 'FlightBooking',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
});

SearchRequest.hasMany(FlightBooking, { foreignKey: 'searchRequestId' });
FlightBooking.belongsTo(SearchRequest, { foreignKey: 'searchRequestId' });

module.exports = { FlightBooking };
