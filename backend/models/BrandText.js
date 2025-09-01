const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const Brand = require('./Brand');
const { Agents } = require('./Agents');
const { Cooperate, Staff } = require('./Cooperate');

const BrandText = agentsequelize.define('BrandText', {
  brandTextId: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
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
  staffId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: Staff, key: 'StaffId' },
  },
  staffUniqueKey: {
    type: DataTypes.STRING,
    allowNull: true,
  }, 
  text: DataTypes.TEXT,
  Type: DataTypes.STRING
}, {
  tableName: 'BrandTexts',
  timestamps: false,
});

Brand.hasMany(BrandText, { foreignKey: 'fareBrandId' });
BrandText.belongsTo(Brand, { foreignKey: 'fareBrandId' });

module.exports = BrandText;
