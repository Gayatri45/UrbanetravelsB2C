const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb'); // ✅ correct import

const Airport = agentsequelize.define('Airport', {
  code: { type: DataTypes.STRING, allowNull: false, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  cityCode: { type: DataTypes.STRING, allowNull: true },
  countryCode: { type: DataTypes.STRING, allowNull: true },
  stateCode: { type: DataTypes.STRING, allowNull: true }, // 👈 Add this line
}, {
  tableName: 'airports',
  timestamps: false,
});

module.exports = Airport;
