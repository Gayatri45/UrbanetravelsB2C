const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');

const Country = agentsequelize.define('Country', {
  code: { type: DataTypes.STRING, allowNull: false, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  currencyCode: { type: DataTypes.STRING, allowNull: false },
}, {
  tableName: 'Country',
  timestamps: false,
});

module.exports = Country;
