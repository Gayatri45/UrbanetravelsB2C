const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const Brand = require('./Brand');
const { Agents } = require('./Agents');
const { Cooperate } = require('./Cooperate');

const BrandTitle = agentsequelize.define('BrandTitle', {
  brandTitleId: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  fareBrandId: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: Brand,
      key: 'fareBrandId',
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
  text: DataTypes.TEXT,
  Type: DataTypes.STRING
}, {
  tableName: 'BrandTitles',
  timestamps: false,
});

Brand.hasMany(BrandTitle, { foreignKey: 'fareBrandId' });
BrandTitle.belongsTo(Brand, { foreignKey: 'fareBrandId' });

module.exports = BrandTitle;
