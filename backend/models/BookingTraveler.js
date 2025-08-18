const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { Agents } = require('./Agents');
const {PNR} = require('./PNR');

const BookingTraveler = agentsequelize.define('BookingTraveler', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  pnrId: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: PNR,
      key: 'id',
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
  Key: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  TravelerType: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  BookingTravelerName: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  PhoneNumber: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  Email: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  SSR: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  Address: {
    type: DataTypes.JSON,
    allowNull: true,
  },
}, {
  tableName: 'BookingTraveler',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
});

module.exports = {
  BookingTraveler
};