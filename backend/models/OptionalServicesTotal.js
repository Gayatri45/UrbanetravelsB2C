const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { FlightBooking } = require('./FlightBooking');
const OptionalServices  = require('./OptionalServices');
const { Agents } = require('./Agents');
const { Cooperate, Staff } = require('./Cooperate');

const OptionalServicesTotal = agentsequelize.define('OptionalServicesTotal', {
  optionalServicesTotalId: {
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
  TotalPrice: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  BasePrice: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Taxes: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ApproximateBasePrice: {
    type: DataTypes.STRING,
    allowNull: true,
  },
   ApproximateTotalPrice: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  tableName: 'OptionalServicesTotal',
  timestamps: true,
});

FlightBooking.hasMany(OptionalServicesTotal, { foreignKey: 'flightBookingId' });
OptionalServicesTotal.belongsTo(FlightBooking, { foreignKey: 'flightBookingId' });

OptionalServices.hasMany(OptionalServicesTotal, { foreignKey: 'optionalServicesId' });
OptionalServicesTotal.belongsTo(OptionalServices, { foreignKey: 'optionalServicesId' });

module.exports = OptionalServicesTotal;

