const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { AirPricingInfo } = require('./AirPricingInfo');
const { Agents } = require('./Agents');
const { Cooperate } = require('./Cooperate');

const FareInfo = agentsequelize.define('FareInfo', {
  fareInfoId: {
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
  corporateId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: Cooperate, key: 'id' },
  },
  corporateUniqueKey: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Key: DataTypes.STRING,
  FareBasis: DataTypes.STRING,
  PassengerTypeCode: DataTypes.STRING,
  Origin: DataTypes.STRING,
  Destination: DataTypes.STRING,
  EffectiveDate: DataTypes.DATE,
  NotValidBefore: DataTypes.DATEONLY,
  NotValidAfter: DataTypes.DATEONLY,
  PseudoCityCode: DataTypes.STRING,
  ElStat: DataTypes.STRING,
  BaggageAllowanceIds: DataTypes.JSON,
  EndorsementIds: DataTypes.JSON,
  BrandId:DataTypes.INTEGER,
}, {
  tableName: 'FareInfo',
  timestamps: true,
});

AirPricingInfo.hasMany(FareInfo, { foreignKey: 'airPricingInfoId' });
FareInfo.belongsTo(AirPricingInfo, { foreignKey: 'airPricingInfoId' });

module.exports = FareInfo;
