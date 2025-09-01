const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { FlightBooking } = require('./FlightBooking');
const { Agents } = require('./Agents');
const { Cooperate, Staff } = require('./Cooperate');

const OptionalServices = agentsequelize.define('OptionalServices', {
  optionalServicesId: {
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
  optionalServiceIds:{
    type: DataTypes.JSON, 
    allowNull: true,
  },
  optionalServiceTotal: {
    type: DataTypes.BIGINT, 
    allowNull: true,
  },
}, {
  tableName: 'OptionalServices',
  timestamps: true,
});

FlightBooking.hasMany(OptionalServices, { foreignKey: 'flightBookingId' });
OptionalServices.belongsTo(FlightBooking, { foreignKey: 'flightBookingId' });

module.exports = OptionalServices;
