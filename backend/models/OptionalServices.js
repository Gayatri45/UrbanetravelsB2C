const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { FlightBooking } = require('./FlightBooking');
const { Agents } = require('./Agents');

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
    allowNull: false,
    references: {
      model: Agents,
      key: 'agentId',
    },
  },
  agentUniqueKey: {
    type: DataTypes.STRING,
    allowNull: false,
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
