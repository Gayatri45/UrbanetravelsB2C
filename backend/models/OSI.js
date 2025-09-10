const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { FlightBooking } = require('./FlightBooking');
const { Agents } = require('./Agents');
const { Staff } = require('./Cooperate');

const OSI = agentsequelize.define('OSI', {
  osiId: {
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
  Carrier: { type: DataTypes.STRING, allowNull: true },
  Text: { type: DataTypes.STRING, allowNull: true },
}, {
  tableName: 'OSI',
  timestamps: true,
});

// Relations
FlightBooking.hasMany(OSI, { foreignKey: 'flightBookingId' });
OSI.belongsTo(FlightBooking, { foreignKey: 'flightBookingId' });

module.exports = OSI;
