const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');

const Equipment = agentsequelize.define('Equipments', {
  code: { type: DataTypes.STRING, allowNull: false, primaryKey: true },
  description: { type: DataTypes.STRING, allowNull: false },
}, {
  tableName: 'equipments',
  timestamps: false,
});

module.exports = Equipment;
