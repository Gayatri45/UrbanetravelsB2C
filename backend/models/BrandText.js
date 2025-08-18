const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const Brand = require('./Brand');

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
  text: DataTypes.TEXT,
  Type: DataTypes.STRING
}, {
  tableName: 'BrandTexts',
  timestamps: false,
});

Brand.hasMany(BrandText, { foreignKey: 'fareBrandId' });
BrandText.belongsTo(Brand, { foreignKey: 'fareBrandId' });

module.exports = BrandText;
