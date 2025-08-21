const { adminsequelize, b2bsequelize, DataTypes } = require('../config/db');
const { agentsequelize} = require('../config/agentdb');

const VisaCountry = adminsequelize.define('VisaCountry', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  code: { type: DataTypes.STRING(10), allowNull: false },
  image: { type: DataTypes.STRING(255), allowNull: true },
  status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' },
}, { tableName: 'visa_countries', timestamps: true });

const VisaType = adminsequelize.define('VisaType', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  countryId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_countries', key: 'id' } },
  typeOfVisa: { type: DataTypes.STRING(100), allowNull: false },
  status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' },
}, { tableName: 'visa_types', timestamps: true });

const VisaFees = adminsequelize.define('VisaFees', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  visaTypeId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_types', key: 'id' } },
  validity: { type: DataTypes.STRING(100), allowNull: false },
  visaCost: { type: DataTypes.FLOAT, allowNull: true },
  embassyFee: { type: DataTypes.FLOAT, allowNull: true },
  vfsFee: { type: DataTypes.FLOAT, allowNull: true },
  superPriorityFee: { type: DataTypes.FLOAT, allowNull: true },
  applicationFee: { type: DataTypes.FLOAT, allowNull: true },
  gstPercent: { type: DataTypes.FLOAT, allowNull: true },
  remarks: { type: DataTypes.TEXT, allowNull: true },
  currency: { type: DataTypes.STRING(10), defaultValue: 'INR' },
}, { tableName: 'visa_fees', timestamps: true, indexes: [{ unique: true, fields: ['visaTypeId', 'validity'] }] });

const VisaBookings = agentsequelize.define('VisaBookings', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  applicationId: { type: DataTypes.STRING(255), allowNull: false, unique: true },
  visaCountry: { type: DataTypes.STRING(100), allowNull: false },
  countryId: { type: DataTypes.INTEGER, allowNull: false },
  visaType: { type: DataTypes.STRING(100), allowNull: false },
  visaValidity: { type: DataTypes.STRING(100), allowNull: false },
  noOfTravellers: { type: DataTypes.INTEGER, allowNull: false },
  visaDate: { type: DataTypes.DATE, allowNull: false },
  visaCost: { type: DataTypes.FLOAT, allowNull: true },
  embassyFee: { type: DataTypes.FLOAT },
  vfsFee: { type: DataTypes.FLOAT },
  applicationFee: { type: DataTypes.FLOAT },
  gstPercent: { type: DataTypes.FLOAT },
  total: { type: DataTypes.FLOAT, allowNull: false },
  agentId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'id' } },
  status: { type: DataTypes.ENUM('Pending', 'Approved', 'Rejected', 'Cancelled'), defaultValue: 'Pending' },
}, { tableName: 'visa_bookings', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });

const VisaTravellers = agentsequelize.define('VisaTravellers', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  applicationId: { type: DataTypes.STRING(255), allowNull: false, references: { model: 'visa_bookings', key: 'applicationId' } },
  agentId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'id' } },
  passport_number: DataTypes.STRING(20),
  passport_issue_date: DataTypes.DATE,
  passport_expiry_date: DataTypes.DATE,
  passport_place_of_issue: DataTypes.STRING(100),
  passport_issuing_authority: DataTypes.STRING(100),
  passport_type: DataTypes.STRING(50),
  passport_photo_front: DataTypes.STRING(255),
  passport_photo_back: DataTypes.STRING(255),
  aadhar_card_front: DataTypes.STRING(255),
  aadhar_card_back: DataTypes.STRING(255),
  photo: DataTypes.STRING(255),
  encryption_iv: DataTypes.STRING(32),
  passport_photo_front_iv: DataTypes.STRING(32),
  passport_photo_back_iv: DataTypes.STRING(32),
  aadhar_card_front_iv: DataTypes.STRING(32),
  aadhar_card_back_iv: DataTypes.STRING(32),
  photo_iv: DataTypes.STRING(32),
  first_name: { type: DataTypes.STRING(100), allowNull: false },
  last_name: { type: DataTypes.STRING(100), allowNull: false },
  dob: { type: DataTypes.DATE, allowNull: false },
  phone_no: DataTypes.STRING(15),
  email_id: DataTypes.STRING(255),
  nationality: DataTypes.STRING(100),
  gender: { type: DataTypes.ENUM('MALE', 'FEMALE', 'OTHER'), allowNull: false },
}, { tableName: 'visa_travellers', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });

module.exports = { VisaCountry, VisaType, VisaFees, VisaBookings, VisaTravellers};