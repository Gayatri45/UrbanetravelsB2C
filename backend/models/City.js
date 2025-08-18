const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');

const City = agentsequelize.define('City', {
  code: { type: DataTypes.STRING, allowNull: false, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  countryCode: { type: DataTypes.STRING, allowNull: true },
  stateCode: { type: DataTypes.STRING, allowNull: true }, // <-- NEW FIELD
}, {
  tableName: 'cities',
  timestamps: false,
});

module.exports = City;
