const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const FareInfo  = require('./FareInfo');

const BaggageAllowance = agentsequelize.define('BaggageAllowance', {
  baggageAllowanceId: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  fareInfoId: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: FareInfo,
      key: 'fareInfoId',
    },
  },
  MaxWeightValue: DataTypes.STRING,
  MaxWeightUnit: DataTypes.STRING
}, {
  tableName: 'BaggageAllowances',
  timestamps: false,
});

FareInfo.hasMany(BaggageAllowance, { foreignKey: 'fareInfoId' });
BaggageAllowance.belongsTo(FareInfo, { foreignKey: 'fareInfoId' });

module.exports = BaggageAllowance;
