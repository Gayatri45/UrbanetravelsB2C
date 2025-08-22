const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { AirPricingInfo } = require('./AirPricingInfo');
const { Agents } = require('./Agents');
const { Cooperate } = require('./Cooperate');

const TaxInfo = agentsequelize.define('TaxInfo', {
    taxInfoId: {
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
    category: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    amount: {
      type: DataTypes.STRING, // Keeping as string because of "INR" prefix
      allowNull: false,
    },
    key: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
}, {
  tableName: 'TaxInfo',
  timestamps: true,
});

AirPricingInfo.hasMany(TaxInfo, { foreignKey: 'airPricingInfoId' });
TaxInfo.belongsTo(AirPricingInfo, { foreignKey: 'airPricingInfoId' });

module.exports = { TaxInfo };