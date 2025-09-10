const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { FlightBooking } = require('./FlightBooking');
const { Agents } = require('./Agents');
const { Staff } = require('./Cooperate');

const EMDSummaryInfo = agentsequelize.define('EMDSummaryInfo', {
  emdSummaryInfoId: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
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
  Key: {type: DataTypes.STRING, allowNull: false},
  ProviderReservationInfoRef: {type: DataTypes.STRING, allowNull: false},
  EMDSummaryAssociatedTicketNumber: { type: DataTypes.STRING, allowNull: true },
  EMDSummaryIssueDate: { type: DataTypes.STRING, allowNull: true },
  EMDSummaryKey: { type: DataTypes.STRING, allowNull: true },
  EMDSummaryNumber: { type: DataTypes.STRING, allowNull: true },
  EMDSummaryPlatingCarrier: { type: DataTypes.STRING, allowNull: true },
  EMDSummaryPrimaryDocumentIndicator: { type: DataTypes.STRING, allowNull: true },
  EMDSummaryEMDCoupon: { type: DataTypes.JSON, allowNull: true },     
  EMDTravelerInfo: { type: DataTypes.JSON, allowNull: true },
}, {
  tableName: 'EMDSummaryInfo',
  timestamps: true,
});

// Relations
FlightBooking.hasMany(EMDSummaryInfo, { foreignKey: 'flightBookingId' });
EMDSummaryInfo.belongsTo(FlightBooking, { foreignKey: 'flightBookingId' });

module.exports = EMDSummaryInfo;
