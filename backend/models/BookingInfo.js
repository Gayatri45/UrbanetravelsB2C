const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { AirPricingInfo } = require('./AirPricingInfo');
const { Agents } = require('./Agents');
const { Cooperate, Staff } = require('./Cooperate');

const BookingInfo = agentsequelize.define('BookingInfo', {
  bookingInfoId: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  airPricingInfoId: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: AirPricingInfo,
      key: 'airPricingInfoId',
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
  BookingCode: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  CabinClass: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  FareInfoRef: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  SegmentRef: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  tableName: 'BookingInfo',
  timestamps: true,
});

AirPricingInfo.hasMany(BookingInfo, { foreignKey: 'airPricingInfoId' });
BookingInfo.belongsTo(AirPricingInfo, { foreignKey: 'airPricingInfoId' });

module.exports = { BookingInfo };
