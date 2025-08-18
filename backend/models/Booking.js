// const { b2bsequelize, DataTypes } = require('../config/db');
const { DataTypes } = require('sequelize');

const { agentsequelize } = require('../config/agentdb');

const Bookings = agentsequelize.define('Bookings', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  booking_id: { type: DataTypes.STRING(255), allowNull: false, unique: true },
  type_of_booking: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [['HOTEL', 'VISA']] } },
  reference_id: { type: DataTypes.STRING, allowNull: false },
  reference_table: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [['hotels_bookings', 'visa_bookings']] } },
  agent_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'id' } },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
}, { tableName: 'bookings', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });

module.exports = { Bookings };