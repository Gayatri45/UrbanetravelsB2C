const { adminsequelize, b2bsequelize, DataTypes } = require('../config/db');
const { agentsequelize} = require('../config/agentdb');

// const VisaCountry = adminsequelize.define('VisaCountry', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   name: { type: DataTypes.STRING(100), allowNull: false },
//   code: { type: DataTypes.STRING(10), allowNull: false },
//   image: { type: DataTypes.STRING(255), allowNull: true },
//   status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' },
// }, { tableName: 'visa_countries', timestamps: true });

// const VisaType = adminsequelize.define('VisaType', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   countryId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_countries', key: 'id' } },
//   typeOfVisa: { type: DataTypes.STRING(100), allowNull: false },
//   status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' },
// }, { tableName: 'visa_types', timestamps: true });

// const VisaFees = adminsequelize.define('VisaFees', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   visaTypeId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_types', key: 'id' } },
//   validity: { type: DataTypes.STRING(100), allowNull: false },
//   visaCost: { type: DataTypes.FLOAT, allowNull: true },
//   embassyFee: { type: DataTypes.FLOAT, allowNull: true },
//   vfsFee: { type: DataTypes.FLOAT, allowNull: true },
//   superPriorityFee: { type: DataTypes.FLOAT, allowNull: true },
//   applicationFee: { type: DataTypes.FLOAT, allowNull: true },
//   gstPercent: { type: DataTypes.FLOAT, allowNull: true },
//   remarks: { type: DataTypes.TEXT, allowNull: true },
//   currency: { type: DataTypes.STRING(10), defaultValue: 'INR' },
// }, { tableName: 'visa_fees', timestamps: true, indexes: [{ unique: true, fields: ['visaTypeId', 'validity'] }] });

// const VisaBookings = agentsequelize.define('VisaBookings', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   applicationId: { type: DataTypes.STRING(255), allowNull: false, unique: true },
//   visaCountry: { type: DataTypes.STRING(100), allowNull: false },
//   countryId: { type: DataTypes.INTEGER, allowNull: false },
//   visaType: { type: DataTypes.STRING(100), allowNull: false },
//   visaValidity: { type: DataTypes.STRING(100), allowNull: false },
//   noOfTravellers: { type: DataTypes.INTEGER, allowNull: false },
//   visaDate: { type: DataTypes.DATE, allowNull: false },
//   visaCost: { type: DataTypes.FLOAT, allowNull: true },
//   embassyFee: { type: DataTypes.FLOAT },
//   vfsFee: { type: DataTypes.FLOAT },
//   applicationFee: { type: DataTypes.FLOAT },
//   gstPercent: { type: DataTypes.FLOAT },
//   total: { type: DataTypes.FLOAT, allowNull: false },
//   agentId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'id' } },
//   status: { type: DataTypes.ENUM('Pending', 'Approved', 'Rejected', 'Cancelled'), defaultValue: 'Pending' },
// }, { tableName: 'visa_bookings', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });

// const VisaTravellers = agentsequelize.define('VisaTravellers', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   applicationId: { type: DataTypes.STRING(255), allowNull: false, references: { model: 'visa_bookings', key: 'applicationId' } },
//   agentId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'id' } },
//   passport_number: DataTypes.STRING(20),
//   passport_issue_date: DataTypes.DATE,
//   passport_expiry_date: DataTypes.DATE,
//   passport_place_of_issue: DataTypes.STRING(100),
//   passport_issuing_authority: DataTypes.STRING(100),
//   passport_type: DataTypes.STRING(50),
//   passport_photo_front: DataTypes.STRING(255),
//   passport_photo_back: DataTypes.STRING(255),
//   aadhar_card_front: DataTypes.STRING(255),
//   aadhar_card_back: DataTypes.STRING(255),
//   photo: DataTypes.STRING(255),
//   encryption_iv: DataTypes.STRING(32),
//   passport_photo_front_iv: DataTypes.STRING(32),
//   passport_photo_back_iv: DataTypes.STRING(32),
//   aadhar_card_front_iv: DataTypes.STRING(32),
//   aadhar_card_back_iv: DataTypes.STRING(32),
//   photo_iv: DataTypes.STRING(32),
//   first_name: { type: DataTypes.STRING(100), allowNull: false },
//   last_name: { type: DataTypes.STRING(100), allowNull: false },
//   dob: { type: DataTypes.DATE, allowNull: false },
//   phone_no: DataTypes.STRING(15),
//   email_id: DataTypes.STRING(255),
//   nationality: DataTypes.STRING(100),
//   gender: { type: DataTypes.ENUM('MALE', 'FEMALE', 'OTHER'), allowNull: false },
// }, { tableName: 'visa_travellers', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });

// module.exports = { VisaCountry, VisaType, VisaFees, VisaBookings, VisaTravellers};

// const { agentsequelize, adminsequelize, DataTypes } = require('../config/db');

const { Agents } = require('./Agents'); // Assuming Agents model is defined in Agents.js

const VisaCountry = agentsequelize.define('VisaCountry', {
  visaCountryId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  code: { type: DataTypes.STRING(10), allowNull: false },
  image: { type: DataTypes.STRING(255), allowNull: true },
  status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' },
}, { tableName: 'visacountries', timestamps: true });

const VisaType = agentsequelize.define('VisaType', {
  visaTypeId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  visaCountryId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visacountries', key: 'visaCountryId' } },
  typeOfVisa: { type: DataTypes.STRING(100), allowNull: false },
  applicationFees: { type: DataTypes.FLOAT, allowNull: false },
  status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' },
}, { tableName: 'visatypes', timestamps: true });

const VisaInquiry = agentsequelize.define('VisaInquiry', {
  visaInquiryId: { type: DataTypes.STRING(255), primaryKey: true, allowNull: false },
  agentId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'agentId' } },
  visaCountryId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visacountries', key: 'visaCountryId' } },
  visaTypeId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visatypes', key: 'visaTypeId' } },
  countryName: { type: DataTypes.STRING(100), allowNull: false },
  typeOfVisa: { type: DataTypes.STRING(100), allowNull: false },
  noOfTravellers: { type: DataTypes.INTEGER, allowNull: false },
  applicationFees: { type: DataTypes.FLOAT, allowNull: false },
  processingType: { type: DataTypes.ENUM('Standard', 'Priority', 'SuperPriority'), allowNull: false },
  odmv: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  premiumLounge: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  status: { type: DataTypes.ENUM('Pending', 'Confirmed', 'Declined'), defaultValue: 'Pending' },
  total: { type: DataTypes.FLOAT, allowNull: false },
}, { tableName: 'visainquiries', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci', timestamps: true });

const VisaRequestLog = agentsequelize.define('VisaRequestLog', {
  visaRequestLogId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  visaInquiryId: { type: DataTypes.STRING(255), allowNull: false, references: { model: 'visainquiries', key: 'visaInquiryId' } },
  agentId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'agentId' } },
  visaCountryId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visacountries', key: 'visaCountryId' } },
  visaTypeId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visatypes', key: 'visaTypeId' } },
  countryName: { type: DataTypes.STRING(100), allowNull: false },
  typeOfVisa: { type: DataTypes.STRING(100), allowNull: false },
  noOfTravellers: { type: DataTypes.INTEGER, allowNull: false },
  applicationFees: { type: DataTypes.FLOAT, allowNull: false },
  serviceCharges: { type: DataTypes.FLOAT, allowNull: false },
  processingType: { type: DataTypes.ENUM('Standard', 'Priority', 'SuperPriority'), allowNull: false },
  odmvFee: { type: DataTypes.FLOAT, allowNull: true },
  premiumLoungeFee: { type: DataTypes.FLOAT, allowNull: true },
  embassyFee: { type: DataTypes.FLOAT, allowNull: true },
  vfsFee: { type: DataTypes.FLOAT, allowNull: true },
  courierFee: { type: DataTypes.FLOAT, allowNull: true },
  gstPercent: { type: DataTypes.FLOAT, allowNull: true },
  total: { type: DataTypes.FLOAT, allowNull: false },
  status: { type: DataTypes.ENUM('Pending', 'Accepted', 'Declined'), defaultValue: 'Pending' },
}, { tableName: 'visarequestlogs', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci', timestamps: true });

const VisaBookings = agentsequelize.define('VisaBookings', {
  visaBookingsId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  applicationId: { type: DataTypes.STRING(255), allowNull: false, unique: true },
  visaInquiryId: { type: DataTypes.STRING(255), allowNull: false, references: { model: 'visainquiries', key: 'visaInquiryId' } },
  visaRequestLogId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visarequestlogs', key: 'visaRequestLogId' } },
  agentId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'agentId' } },
  visaCountryId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visacountries', key: 'visaCountryId' } },
  visaTypeId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visatypes', key: 'visaTypeId' } },
  countryName: { type: DataTypes.STRING(100), allowNull: false },
  typeOfVisa: { type: DataTypes.STRING(100), allowNull: false },
  noOfTravellers: { type: DataTypes.INTEGER, allowNull: false },
  serviceCharges: { type: DataTypes.FLOAT, allowNull: false },
  applicationFees: { type: DataTypes.FLOAT, allowNull: false },
  processingType: { type: DataTypes.ENUM('Standard', 'Priority', 'SuperPriority'), allowNull: false },
  odmvFee: { type: DataTypes.FLOAT, allowNull: true },
  premiumLoungeFee: { type: DataTypes.FLOAT, allowNull: true },
  embassyFee: { type: DataTypes.FLOAT, allowNull: true },
  vfsFee: { type: DataTypes.FLOAT, allowNull: true },
  courierFee: { type: DataTypes.FLOAT, allowNull: true },
  gstPercent: { type: DataTypes.FLOAT, allowNull: true },
  total: { type: DataTypes.FLOAT, allowNull: false },
  status: { type: DataTypes.ENUM('Pending', 'Approved', 'Rejected', 'Cancelled'), defaultValue: 'Pending' },
}, { tableName: 'visabookings', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci', timestamps: true });

const VisaTravellers = agentsequelize.define('VisaTravellers', {
  visaTravellersId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  visaInquiryId: { type: DataTypes.STRING(255), allowNull: true, references: { model: 'visainquiries', key: 'visaInquiryId' } },
  applicationId: { type: DataTypes.STRING(255), allowNull: true, references: { model: 'visabookings', key: 'applicationId' } },
  agentId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'agentId' } },
  passport_number: DataTypes.STRING(20),
  passport_issue_date: DataTypes.DATE,
  passport_expiry_date: DataTypes.DATE,
  passport_place_of_issue: DataTypes.STRING(100),
  passport_issuing_authority: DataTypes.STRING(100),
  passport_type: DataTypes.STRING(50),
  passport_photo_front: DataTypes.STRING(255),
  passport_photo_back: DataTypes.STRING(255),
  photo: DataTypes.STRING(255),
  passport_photo_front_iv: DataTypes.STRING(32),
  passport_photo_back_iv: DataTypes.STRING(32),
  photo_iv: DataTypes.STRING(32),
  first_name: { type: DataTypes.STRING(100), allowNull: false },
  last_name: { type: DataTypes.STRING(100), allowNull: false },
  dob: { type: DataTypes.DATE, allowNull: false },
  phone_no: DataTypes.STRING(15),
  email_id: DataTypes.STRING(255),
  nationality: DataTypes.STRING(100),
  gender: { type: DataTypes.ENUM('MALE', 'FEMALE', 'OTHER'), allowNull: false },
  place_of_birth: DataTypes.STRING(100),
  country_of_birth: DataTypes.STRING(100),
  visaStatus: { type: DataTypes.ENUM('Pending', 'Approved', 'Rejected', 'Cancelled'), allowNull: false, defaultValue: 'Pending' },
}, { tableName: 'visatravellers', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci', timestamps: true });

// Define associations
VisaCountry.hasMany(VisaType, { foreignKey: 'visaCountryId', as: 'VisaTypes' });
VisaType.belongsTo(VisaCountry, { foreignKey: 'visaCountryId', as: 'VisaCountry' });

VisaInquiry.belongsTo(Agents, { foreignKey: 'agentId', as: 'Agent' });

VisaInquiry.hasOne(VisaRequestLog, { foreignKey: 'visaInquiryId', as: 'RequestLog' });
VisaRequestLog.belongsTo(VisaInquiry, { foreignKey: 'visaInquiryId', as: 'VisaInquiry' });
VisaRequestLog.belongsTo(Agents, { foreignKey: 'agentId', as: 'Agent' });

VisaRequestLog.hasOne(VisaBookings, { foreignKey: 'visaRequestLogId', as: 'Booking' });
VisaBookings.belongsTo(VisaRequestLog, { foreignKey: 'visaRequestLogId', as: 'VisaRequestLog' });
VisaBookings.belongsTo(VisaInquiry, { foreignKey: 'visaInquiryId', as: 'VisaInquiry' });
VisaBookings.belongsTo(Agents, { foreignKey: 'agentId', as: 'Agent' });

VisaInquiry.hasMany(VisaTravellers, { foreignKey: 'visaInquiryId', as: 'Travellers' });
VisaBookings.hasMany(VisaTravellers, { foreignKey: 'applicationId', sourceKey: 'applicationId', as: 'Travellers' });
VisaTravellers.belongsTo(VisaInquiry, { foreignKey: 'visaInquiryId', as: 'VisaInquiry' });
VisaTravellers.belongsTo(VisaBookings, { foreignKey: 'applicationId', as: 'VisaBooking' });
VisaTravellers.belongsTo(Agents, { foreignKey: 'agentId', as: 'Agent' });

module.exports = { VisaCountry, VisaType, VisaInquiry, VisaRequestLog, VisaBookings, VisaTravellers };

// const VisaCountry = adminsequelize.define('VisaCountry', {
//   visaCountryId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   name: { type: DataTypes.STRING(100), allowNull: false },
//   code: { type: DataTypes.STRING(10), allowNull: false },
//   image: { type: DataTypes.STRING(255), allowNull: true },
//   status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' },
// }, { tableName: 'visa_countries', timestamps: true });

// const VisaType = adminsequelize.define('VisaType', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   countryId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_countries', key: 'id' } },
//   typeOfVisa: { type: DataTypes.STRING(100), allowNull: false },
//   applicationFees: { type: DataTypes.FLOAT, allowNull: false },
//   status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' },
// }, { tableName: 'visa_types', timestamps: true });

// const VisaInquiry = agentsequelize.define('VisaInquiry', {
//   id: { type: DataTypes.STRING(255), primaryKey: true, allowNull: false },
//   agentId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'agentId' } },
//   countryId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_countries', key: 'id' } },
//   visaTypeId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_types', key: 'id' } },
//   countryName: { type: DataTypes.STRING(100), allowNull: false },
//   typeOfVisa: { type: DataTypes.STRING(100), allowNull: false },
//   noOfTravellers: { type: DataTypes.INTEGER, allowNull: false },
//   applicationFees: { type: DataTypes.FLOAT, allowNull: false },
//   processingType: { type: DataTypes.ENUM('Standard', 'Priority', 'SuperPriority'), allowNull: false },
//   odmv: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
//   premiumLounge: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
//   status: { type: DataTypes.ENUM('Pending', 'Confirmed', 'Declined'), defaultValue: 'Pending' },
//   total: { type: DataTypes.FLOAT, allowNull: false },
// }, { tableName: 'visa_inquiries', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci', timestamps: true });

// const VisaRequestLog = agentsequelize.define('VisaRequestLog', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   inquiryId: { type: DataTypes.STRING(255), allowNull: false, references: { model: 'visa_inquiries', key: 'id' } },
//   agentId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'agentId' } },
//   countryId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_countries', key: 'id' } },
//   visaTypeId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_types', key: 'id' } },
//   countryName: { type: DataTypes.STRING(100), allowNull: false },
//   typeOfVisa: { type: DataTypes.STRING(100), allowNull: false },
//   noOfTravellers: { type: DataTypes.INTEGER, allowNull: false },
//   applicationFees: { type: DataTypes.FLOAT, allowNull: false },
//   serviceCharges: { type: DataTypes.FLOAT, allowNull: false },
//   processingType: { type: DataTypes.ENUM('Standard', 'Priority', 'SuperPriority'), allowNull: false },
//   odmvFee: { type: DataTypes.FLOAT, allowNull: true },
//   premiumLoungeFee: { type: DataTypes.FLOAT, allowNull: true },
//   embassyFee: { type: DataTypes.FLOAT, allowNull: true },
//   vfsFee: { type: DataTypes.FLOAT, allowNull: true },
//   courierFee: { type: DataTypes.FLOAT, allowNull: true },
//   gstPercent: { type: DataTypes.FLOAT, allowNull: true },
//   total: { type: DataTypes.FLOAT, allowNull: false },
//   status: { type: DataTypes.ENUM('Pending', 'Accepted', 'Declined'), defaultValue: 'Pending' },
// }, { tableName: 'visa_request_logs', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci', timestamps: true });

// const VisaBookings = agentsequelize.define('VisaBookings', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   applicationId: { type: DataTypes.STRING(255), allowNull: false, unique: true },
//   inquiryId: { type: DataTypes.STRING(255), allowNull: false, references: { model: 'visa_inquiries', key: 'id' } },
//   requestLogId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_request_logs', key: 'id' } },
//   agentId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'agentId' } },
//   countryId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_countries', key: 'id' } },
//   visaTypeId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_types', key: 'id' } },
//   countryName: { type: DataTypes.STRING(100), allowNull: false },
//   typeOfVisa: { type: DataTypes.STRING(100), allowNull: false },
//   noOfTravellers: { type: DataTypes.INTEGER, allowNull: false },
//   serviceCharges: { type: DataTypes.FLOAT, allowNull: false },
//   applicationFees: { type: DataTypes.FLOAT, allowNull: false },
//   processingType: { type: DataTypes.ENUM('Standard', 'Priority', 'SuperPriority'), allowNull: false },
//   odmvFee: { type: DataTypes.FLOAT, allowNull: true },
//   premiumLoungeFee: { type: DataTypes.FLOAT, allowNull: true },
//   embassyFee: { type: DataTypes.FLOAT, allowNull: true },
//   vfsFee: { type: DataTypes.FLOAT, allowNull: true },
//   courierFee: { type: DataTypes.FLOAT, allowNull: true },
//   gstPercent: { type: DataTypes.FLOAT, allowNull: true },
//   total: { type: DataTypes.FLOAT, allowNull: false },
//   status: { type: DataTypes.ENUM('Pending', 'Approved', 'Rejected', 'Cancelled'), defaultValue: 'Pending' },
// }, { tableName: 'visa_bookings', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci', timestamps: true });

// const VisaTravellers = agentsequelize.define('VisaTravellers', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   inquiryId: { type: DataTypes.STRING(255), allowNull: true, references: { model: 'visa_inquiries', key: 'id' } },
//   applicationId: { type: DataTypes.STRING(255), allowNull: true, references: { model: 'visa_bookings', key: 'applicationId' } },
//   agentId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'agentId' } },
//   passport_number: DataTypes.STRING(20),
//   passport_issue_date: DataTypes.DATE,
//   passport_expiry_date: DataTypes.DATE,
//   passport_place_of_issue: DataTypes.STRING(100),
//   passport_issuing_authority: DataTypes.STRING(100),
//   passport_type: DataTypes.STRING(50),
//   passport_photo_front: DataTypes.STRING(255),
//   passport_photo_back: DataTypes.STRING(255),
//   photo: DataTypes.STRING(255),
//   passport_photo_front_iv: DataTypes.STRING(32),
//   passport_photo_back_iv: DataTypes.STRING(32),
//   photo_iv: DataTypes.STRING(32),
//   first_name: { type: DataTypes.STRING(100), allowNull: false },
//   last_name: { type: DataTypes.STRING(100), allowNull: false },
//   dob: { type: DataTypes.DATE, allowNull: false },
//   phone_no: DataTypes.STRING(15),
//   email_id: DataTypes.STRING(255),
//   nationality: DataTypes.STRING(100),
//   gender: { type: DataTypes.ENUM('MALE', 'FEMALE', 'OTHER'), allowNull: false },
//   place_of_birth: DataTypes.STRING(100),
//   country_of_birth: DataTypes.STRING(100),
//   visaStatus: { type: DataTypes.ENUM('Pending', 'Approved', 'Rejected', 'Cancelled'), allowNull: false, defaultValue: 'Pending' },
// }, { tableName: 'visa_travellers', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci', timestamps: true });

// // Define associations
// VisaCountry.hasMany(VisaType, { foreignKey: 'countryId', as: 'VisaTypes' });
// VisaType.belongsTo(VisaCountry, { foreignKey: 'countryId', as: 'VisaCountry' });

// VisaCountry.hasMany(VisaInquiry, { foreignKey: 'countryId', as: 'Inquiries' });
// VisaType.hasMany(VisaInquiry, { foreignKey: 'visaTypeId', as: 'Inquiries' });

// VisaInquiry.belongsTo(agentsequelize.models.Agents, { foreignKey: 'agentId', as: 'Agent' });


// VisaInquiry.hasOne(VisaRequestLog, { foreignKey: 'inquiryId', as: 'RequestLog' });
// VisaRequestLog.belongsTo(VisaInquiry, { foreignKey: 'inquiryId', as: 'VisaInquiry' });
// VisaRequestLog.belongsTo(agentsequelize.models.Agents, { foreignKey: 'agentId', as: 'Agent' });

// VisaRequestLog.hasOne(VisaBookings, { foreignKey: 'requestLogId', as: 'Booking' });
// VisaBookings.belongsTo(VisaRequestLog, { foreignKey: 'requestLogId', as: 'VisaRequestLog' });
// VisaBookings.belongsTo(VisaInquiry, { foreignKey: 'inquiryId', as: 'VisaInquiry' });
// VisaBookings.belongsTo(agentsequelize.models.Agents, { foreignKey: 'agentId', as: 'Agent' });

// VisaInquiry.hasMany(VisaTravellers, { foreignKey: 'inquiryId', as: 'Travellers' });
// VisaBookings.hasMany(VisaTravellers, { foreignKey: 'applicationId', sourceKey: 'applicationId', as: 'Travellers' });
// VisaTravellers.belongsTo(VisaInquiry, { foreignKey: 'inquiryId', as: 'VisaInquiry' });
// VisaTravellers.belongsTo(VisaBookings, { foreignKey: 'applicationId', as: 'VisaBooking' });
// VisaTravellers.belongsTo(agentsequelize.models.Agents, { foreignKey: 'agentId', as: 'Agent' });

// module.exports = { VisaCountry, VisaType, VisaInquiry, VisaRequestLog, VisaBookings, VisaTravellers };