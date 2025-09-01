const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { Agents } = require('./Agents');
const { FlightBooking } = require('./FlightBooking');
const { Cooperate, Staff } = require('./Cooperate');

const FlightTravelers = agentsequelize.define('FlightTravelers', {
  fightTravelersId: {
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
  Key: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  TravelerType: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Prefix: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  FirstName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  LastName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  PhoneNumber: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  AddressName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  City: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Country: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  PostalCode: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  State: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Street: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ProviderReservationInfoRef: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  EmailID: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  travelerSSRIds: DataTypes.JSON,
  freeSeatAssignmentIds : DataTypes.JSON
}, {
  tableName: 'FlightTravelers',
  timestamps: true,
});

FlightBooking.hasMany(FlightTravelers, { foreignKey: 'flightBookingId' });
FlightTravelers.belongsTo(FlightBooking, { foreignKey: 'flightBookingId' });

module.exports = { FlightTravelers};