const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const FareInfo  = require('./FareInfo');
const { Agents } = require('./Agents');
const { Cooperate, Staff } = require('./Cooperate');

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
  MaxWeightValue: DataTypes.STRING,
  MaxWeightUnit: DataTypes.STRING
}, {
  tableName: 'BaggageAllowances',
  timestamps: false,
});

FareInfo.hasMany(BaggageAllowance, { foreignKey: 'fareInfoId' });
BaggageAllowance.belongsTo(FareInfo, { foreignKey: 'fareInfoId' });

module.exports = BaggageAllowance;
