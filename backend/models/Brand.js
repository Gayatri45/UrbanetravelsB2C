const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const FareInfo = require('./FareInfo');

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
