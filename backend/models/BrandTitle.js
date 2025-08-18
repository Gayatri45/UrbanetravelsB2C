const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const Brand = require('./Brand');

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
  text: DataTypes.TEXT,
  Type: DataTypes.STRING
}, {
  tableName: 'BrandTitles',
  timestamps: false,
});

Brand.hasMany(BrandTitle, { foreignKey: 'fareBrandId' });
BrandTitle.belongsTo(Brand, { foreignKey: 'fareBrandId' });

module.exports = BrandTitle;
