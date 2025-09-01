const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const FareInfo = require('./FareInfo');
const { Agents } = require('./Agents');
const { Cooperate, Staff } = require('./Cooperate');

const Brand = agentsequelize.define('Brand', {
  fareBrandId: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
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
  Key: DataTypes.STRING,
  BrandID: DataTypes.STRING,
  Name: DataTypes.STRING,
  Carrier: DataTypes.STRING,
  BrandTier: DataTypes.STRING,
  BrandTitleIds: DataTypes.JSON,
  BrandTextIds: DataTypes.JSON,
}, {
  tableName: 'Brands',
  timestamps: false,
});

FareInfo.hasOne(Brand, { foreignKey: 'fareInfoId' });
Brand.belongsTo(FareInfo, { foreignKey: 'fareInfoId' });

module.exports = Brand;
