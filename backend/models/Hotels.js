// const { b2bsequelize, DataTypes } = require('../config/db');
const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');

const HotelsBookings = agentsequelize.define('HotelsBookings', {
  id: { type: DataTypes.INTEGER, allowNull: false, autoIncrement: true, unique: true },
  booking_id: { type: DataTypes.STRING(255), primaryKey: true, allowNull: false, unique: true },
  agent_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'id' } },
  client_reference: DataTypes.STRING,
  creation_date: DataTypes.DATE,
  creation_user: DataTypes.STRING,
  status: DataTypes.STRING,
  hotel_name: DataTypes.STRING,
  hotel_code: DataTypes.STRING,
  category_code: DataTypes.STRING,
  category_name: DataTypes.STRING,
  destination_code: DataTypes.STRING,
  destination_name: DataTypes.STRING,
  zone_code: DataTypes.STRING,
  zone_name: DataTypes.STRING,
  latitude: DataTypes.STRING,
  longitude: DataTypes.STRING,
  check_in: DataTypes.DATE,
  check_out: DataTypes.DATE,
  total_net: DataTypes.DECIMAL(10, 2),
  pending_amount: DataTypes.DECIMAL(10, 2),
  currency: DataTypes.STRING,
  source_currency: DataTypes.STRING,
  remark: DataTypes.TEXT,
  modification_cancellation: DataTypes.JSON,
  modification_modification: DataTypes.JSON,
  invoice_company_code: DataTypes.STRING,
  invoice_company_name: DataTypes.STRING,
  invoice_registration_number: DataTypes.STRING,
  supplier_name: DataTypes.STRING,
  supplier_vat_number: DataTypes.STRING,
  amount: DataTypes.DECIMAL(10, 2),
  discounted_amount: DataTypes.DECIMAL(10, 2),
  taxes: DataTypes.JSON,
  update_count: DataTypes.INTEGER,
  group_id: DataTypes.STRING,
  group_name: DataTypes.STRING,
  booking_updates: DataTypes.JSON,
  payments: DataTypes.JSON,
  images: DataTypes.JSON,
  remarketing_amount: DataTypes.DECIMAL(10, 2),
  reconfirmation_number: DataTypes.STRING,
}, { tableName: 'hotels_bookings', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });

const HotelsUsers = agentsequelize.define('HotelsUsers', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  booking_id: { type: DataTypes.STRING(255), allowNull: false, unique: true, references: { model: 'hotels_bookings', key: 'booking_id' } },
  agent_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'id' } },
  holder_name: DataTypes.STRING,
  holder_surname: DataTypes.STRING,
  holder_email: DataTypes.STRING,
  guests: DataTypes.JSON,
}, { tableName: 'hotels_users', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });

const HotelsRates = agentsequelize.define('HotelsRates', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  booking_id: { type: DataTypes.STRING(255), allowNull: false, references: { model: 'hotels_bookings', key: 'booking_id' } },
  agent_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'id' } },
  room_id: { type: DataTypes.INTEGER, allowNull: false },
  rate_class: DataTypes.STRING(50),
  net: DataTypes.DECIMAL(10, 2),
  selling_rate: DataTypes.DECIMAL(10, 2),
  board_code: DataTypes.STRING(50),
}, { tableName: 'hotels_rates', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });

module.exports = { HotelsBookings, HotelsUsers, HotelsRates };