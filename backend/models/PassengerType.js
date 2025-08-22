const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { AirPricingInfo } = require('./AirPricingInfo');
const { Agents } = require('./Agents');
const { Cooperate } = require('./Cooperate');

const PassengerType = agentsequelize.define('PassengerType', {
  passengerTypeId: {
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
  corporateId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: Cooperate, key: 'id' },
  },
  corporateUniqueKey: {
    type: DataTypes.STRING,
    allowNull: true,
  }, 
  Age: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Code: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  BookingTravelerRef: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  FareGuaranteeInfo: {
    type: DataTypes.JSON,
    allowNull: true,
  },
}, {
  tableName: 'PassengerType',
  timestamps: true,
});

AirPricingInfo.hasMany(PassengerType, { foreignKey: 'airPricingInfoId' });
PassengerType.belongsTo(AirPricingInfo, { foreignKey: 'airPricingInfoId' });

module.exports = { PassengerType };
