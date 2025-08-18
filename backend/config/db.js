// const { Sequelize, DataTypes } = require('sequelize');
// require('dotenv').config();

// // Admin Database: adminurbane
// const sequelize = new Sequelize(
//   process.env.DB1_NAME || 'adminurbane',
//   process.env.DB_USER || 'root',
//   process.env.DB_PASSWORD || '',
//   {
//     host: process.env.DB_HOST || 'localhost',
//     port: 3306,
//     dialect: 'mysql',
//     logging: console.log,
//   }
// );

// // Agent Database: agenturbane
// const b2bsequelize = new Sequelize(
//   process.env.DB2_NAME || 'agenturbane',
//   process.env.DB_USER || 'root',
//   process.env.DB_PASSWORD || '',
//   {
//     host: process.env.DB_HOST || 'localhost',
//     port: 3306,
//     dialect: 'mysql',
//     logging: console.log,
//     charset: 'utf8mb4',
//     collate: 'utf8mb4_unicode_ci',
//   }
// );

// // Admin Models
// const AgentRegistrations = sequelize.define('AgentRegistrations', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   orgName: DataTypes.STRING,
//   orgAddress: DataTypes.TEXT,
//   gst: DataTypes.STRING,
//   yearOfIncorporation: DataTypes.INTEGER,
//   description: DataTypes.TEXT,
//   contactPersonName: DataTypes.STRING,
//   email: { type: DataTypes.STRING, allowNull: false, unique: { name: 'unique_email', msg: 'Email must be unique' } },
//   phoneNo: DataTypes.STRING,
//   agentUniqueKey: { type: DataTypes.STRING, unique: { name: 'agent_Unique_key', msg: 'Agent unique key must be unique' } },
//   isApproved: { type: DataTypes.BOOLEAN, defaultValue: false },
//   isLoginAvailable: { type: DataTypes.INTEGER, defaultValue: 0, validate: { isIn: [[0, 1]] } },
//   username: { type: DataTypes.STRING, allowNull: true },
//   password: { type: DataTypes.STRING, allowNull: true },
//   rejectionReason: { type: DataTypes.TEXT, allowNull: true },
//   amount: { type: DataTypes.DECIMAL(10, 2), allowNull: true, defaultValue: 0.00 },
//   pincode: { type: DataTypes.STRING, allowNull: true },
//   state: { type: DataTypes.STRING, allowNull: true },
//   city: { type: DataTypes.STRING, allowNull: true },
//   fax: { type: DataTypes.STRING, allowNull: true },
//   country: { type: DataTypes.STRING, allowNull: true },
//   website_url: { type: DataTypes.STRING, allowNull: true },
//   orgLogo: { type: DataTypes.STRING, allowNull: true },
// }, { tableName: 'AgentRegistrations' });

// const VisaCountry = sequelize.define('VisaCountry', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   name: { type: DataTypes.STRING(100), allowNull: false },
//   code: { type: DataTypes.STRING(10), allowNull: false },
//   image: { type: DataTypes.STRING(255), allowNull: true },
//   status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' },
// }, { tableName: 'visa_countries', timestamps: true });

// const VisaType = sequelize.define('VisaType', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   countryId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_countries', key: 'id' } },
//   typeOfVisa: { type: DataTypes.STRING(100), allowNull: false },
//   status: { type: DataTypes.ENUM('ACTIVE', 'INACTIVE'), defaultValue: 'ACTIVE' },
// }, { tableName: 'visa_types', timestamps: true });

// const VisaFees = sequelize.define('VisaFees', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   visaTypeId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'visa_types', key: 'id' } },
//   validity: { type: DataTypes.STRING(100), allowNull: false },
//   embassyFee: { type: DataTypes.FLOAT, allowNull: true },
//   vfsFee: { type: DataTypes.FLOAT, allowNull: true },
//   superPriorityFee: { type: DataTypes.FLOAT, allowNull: true },
//   applicationFee: { type: DataTypes.FLOAT, allowNull: true },
//   gstPercent: { type: DataTypes.FLOAT, allowNull: true },
//   remarks: { type: DataTypes.TEXT, allowNull: true },
//   currency: { type: DataTypes.STRING(10), defaultValue: 'INR' },
// }, { tableName: 'visa_fees', timestamps: true, indexes: [{ unique: true, fields: ['visaTypeId', 'validity'] }] });

// // Agent Models
// const Agents = b2bsequelize.define('Agents', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   orgName: { type: DataTypes.STRING, allowNull: false },
//   orgAddress: DataTypes.STRING,
//   gst: DataTypes.STRING,
//   yearOfIncorporation: DataTypes.STRING,
//   description: DataTypes.TEXT,
//   contactPersonName: { type: DataTypes.STRING, allowNull: false },
//   email: { type: DataTypes.STRING, allowNull: false },
//   phoneNo: DataTypes.STRING,
//   username: { type: DataTypes.STRING, allowNull: false },
//   agentUniqueKey: { type: DataTypes.STRING, allowNull: false, unique: true },
//   password: { type: DataTypes.STRING, allowNull: false },
//   isApproved: { type: DataTypes.BOOLEAN, defaultValue: false },
//   isLoginAvailable: { type: DataTypes.INTEGER, defaultValue: 0 },
//   rejectionReason: { type: DataTypes.TEXT, allowNull: true },
//   amount: { type: DataTypes.DECIMAL(10, 2), allowNull: true, defaultValue: 0.00 },
//   pincode: { type: DataTypes.STRING, allowNull: true },
//   state: { type: DataTypes.STRING, allowNull: true },
//   city: { type: DataTypes.STRING, allowNull: true },
//   fax: { type: DataTypes.STRING, allowNull: true },
//   country: { type: DataTypes.STRING, allowNull: true },
//   website_url: { type: DataTypes.STRING, allowNull: true },
// }, { tableName: 'Agents' });

// const HotelsBookings = b2bsequelize.define('HotelsBookings', {
//   id: { type: DataTypes.INTEGER, allowNull: false, autoIncrement: true, unique: true },
//   booking_id: { type: DataTypes.STRING(255), primaryKey: true, allowNull: false, unique: true },
//   agent_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'id' } },
//   client_reference: DataTypes.STRING,
//   creation_date: DataTypes.DATE,
//   creation_user: DataTypes.STRING,
//   status: DataTypes.STRING,
//   hotel_name: DataTypes.STRING,
//   hotel_code: DataTypes.STRING,
//   category_code: DataTypes.STRING,
//   category_name: DataTypes.STRING,
//   destination_code: DataTypes.STRING,
//   destination_name: DataTypes.STRING,
//   zone_code: DataTypes.STRING,
//   zone_name: DataTypes.STRING,
//   latitude: DataTypes.STRING,
//   longitude: DataTypes.STRING,
//   check_in: DataTypes.DATE,
//   check_out: DataTypes.DATE,
//   total_net: DataTypes.DECIMAL(10, 2),
//   pending_amount: DataTypes.DECIMAL(10, 2),
//   currency: DataTypes.STRING,
//   source_currency: DataTypes.STRING,
//   remark: DataTypes.TEXT,
//   modification_cancellation: DataTypes.JSON,
//   modification_modification: DataTypes.JSON,
//   invoice_company_code: DataTypes.STRING,
//   invoice_company_name: DataTypes.STRING,
//   invoice_registration_number: DataTypes.STRING,
//   supplier_name: DataTypes.STRING,
//   supplier_vat_number: DataTypes.STRING,
//   amount: DataTypes.DECIMAL(10, 2),
//   discounted_amount: DataTypes.DECIMAL(10, 2),
//   taxes: DataTypes.JSON,
//   update_count: DataTypes.INTEGER,
//   group_id: DataTypes.STRING,
//   group_name: DataTypes.STRING,
//   booking_updates: DataTypes.JSON,
//   payments: DataTypes.JSON,
//   images: DataTypes.JSON,
//   remarketing_amount: DataTypes.DECIMAL(10, 2),
//   reconfirmation_number: DataTypes.STRING,
// }, { tableName: 'hotels_bookings', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });

// const HotelsUsers = b2bsequelize.define('HotelsUsers', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   booking_id: { type: DataTypes.STRING(255), allowNull: false, unique: true, references: { model: 'HotelsBookings', key: 'booking_id' } },
//   agent_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'id' } },
//   holder_name: DataTypes.STRING,
//   holder_surname: DataTypes.STRING,
//   holder_email: DataTypes.STRING,
//   guests: DataTypes.JSON,
// }, { tableName: 'hotels_users', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });

// const HotelsRates = b2bsequelize.define('HotelsRates', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   booking_id: { type: DataTypes.STRING(255), allowNull: false, references: { model: 'HotelsBookings', key: 'booking_id' } },
//   agent_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'id' } },
//   room_id: { type: DataTypes.INTEGER, allowNull: false },
//   rate_class: DataTypes.STRING(50),
//   net: DataTypes.DECIMAL(10, 2),
//   selling_rate: DataTypes.DECIMAL(10, 2),
//   board_code: DataTypes.STRING(50),
// }, { tableName: 'hotels_rates', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });

// const VisaBookings = b2bsequelize.define('VisaBookings', {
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

// const VisaTravellers = b2bsequelize.define('VisaTravellers', {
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
//   encryption_iv: DataTypes.STRING(32), // Single IV for all documents
//   first_name: { type: DataTypes.STRING(100), allowNull: false },
//   last_name: { type: DataTypes.STRING(100), allowNull: false },
//   dob: { type: DataTypes.DATE, allowNull: false },
//   phone_no: DataTypes.STRING(15),
//   email_id: DataTypes.STRING(255),
//   nationality: DataTypes.STRING(100),
//   gender: { type: DataTypes.ENUM('MALE', 'FEMALE', 'OTHER'), allowNull: false },
// }, { tableName: 'visa_travellers', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });

// const Bookings = b2bsequelize.define('Bookings', {
//   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//   booking_id: { type: DataTypes.STRING(255), allowNull: false, unique: true },
//   type_of_booking: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [['HOTEL', 'VISA']] } },
//   reference_id: { type: DataTypes.STRING, allowNull: false },
//   reference_table: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [['hotels_bookings', 'visa_bookings']] } },
//   agent_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Agents', key: 'id' } },
//   amount: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
// }, { tableName: 'bookings', charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });

// // Associations
// VisaCountry.hasMany(VisaType, { foreignKey: 'countryId', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
// VisaType.belongsTo(VisaCountry, { foreignKey: 'countryId', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
// VisaType.hasMany(VisaFees, { foreignKey: 'visaTypeId', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
// VisaFees.belongsTo(VisaType, { foreignKey: 'visaTypeId', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });

// Agents.hasMany(HotelsBookings, { foreignKey: 'agent_id', sourceKey: 'id' });
// HotelsBookings.belongsTo(Agents, { foreignKey: 'agent_id', targetKey: 'id' });
// Agents.hasMany(Bookings, { foreignKey: 'agent_id', sourceKey: 'id' });
// Bookings.belongsTo(Agents, { foreignKey: 'agent_id', targetKey: 'id' });
// HotelsBookings.hasOne(Bookings, { foreignKey: 'booking_id', sourceKey: 'booking_id', constraints: false, scope: { reference_table: 'hotels_bookings' } });
// Bookings.belongsTo(HotelsBookings, { foreignKey: 'booking_id', targetKey: 'booking_id', constraints: false });
// Agents.hasMany(HotelsUsers, { foreignKey: 'agent_id', sourceKey: 'id' });
// HotelsUsers.belongsTo(Agents, { foreignKey: 'agent_id', targetKey: 'id' });
// HotelsBookings.hasOne(HotelsUsers, { foreignKey: 'booking_id', sourceKey: 'booking_id' });
// HotelsUsers.belongsTo(HotelsBookings, { foreignKey: 'booking_id', targetKey: 'booking_id' });
// Agents.hasMany(HotelsRates, { foreignKey: 'agent_id', sourceKey: 'id' });
// HotelsRates.belongsTo(Agents, { foreignKey: 'agent_id', targetKey: 'id' });
// HotelsBookings.hasMany(HotelsRates, { foreignKey: 'booking_id', sourceKey: 'booking_id' });
// HotelsRates.belongsTo(HotelsBookings, { foreignKey: 'booking_id', targetKey: 'booking_id' });
// Agents.hasMany(VisaBookings, { foreignKey: 'agentId', sourceKey: 'id' });
// VisaBookings.belongsTo(Agents, { foreignKey: 'agentId', targetKey: 'id' });
// Agents.hasMany(VisaTravellers, { foreignKey: 'agentId', sourceKey: 'id' });
// VisaTravellers.belongsTo(Agents, { foreignKey: 'agentId', targetKey: 'id' });
// VisaBookings.hasMany(VisaTravellers, { foreignKey: 'applicationId', sourceKey: 'applicationId' });
// VisaTravellers.belongsTo(VisaBookings, { foreignKey: 'applicationId', targetKey: 'applicationId' });
// VisaBookings.hasOne(Bookings, { foreignKey: 'booking_id', sourceKey: 'applicationId', constraints: false, scope: { reference_table: 'visa_bookings' } });
// Bookings.belongsTo(VisaBookings, { foreignKey: 'booking_id', targetKey: 'applicationId', constraints: false });

// const testConnections = async () => {
//   try {
//     await sequelize.authenticate();
//     console.log('✅ MySQL adminurbane connection established.');
//     await b2bsequelize.authenticate();
//     console.log('✅ MySQL agenturbane connection established.');
//   } catch (error) {
//     console.error('❌ Unable to connect to MySQL:', error.message);
//     process.exit(1);
//   }
// };
// testConnections();

// module.exports = {
//   sequelize,
//   b2bsequelize,
//   AgentRegistrations,
//   VisaCountry,
//   VisaType,
//   VisaFees,
//   Agents,
//   HotelsBookings,
//   HotelsUsers,
//   HotelsRates,
//   VisaBookings,
//   VisaTravellers,
//   Bookings,
// };


const { Sequelize, DataTypes } = require('sequelize');
require('dotenv').config();

// Admin Database: adminurbane
const sequelize = new Sequelize(
  process.env.DB1_NAME || 'adminurbane',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: 3306,
    dialect: 'mysql',
    logging: console.log,
  }
);

// // Agent Database: agenturbane
// const b2bsequelize = new Sequelize(
//   process.env.DB2_NAME || 'agenturbane',
//   process.env.DB_USER || 'root',
//   process.env.DB_PASSWORD || '',
//   {
//     host: process.env.DB_HOST || 'localhost',
//     port: 3306,
//     dialect: 'mysql',
//     logging: console.log,
//     charset: 'utf8mb4',
//     collate: 'utf8mb4_unicode_ci',
//   }
// );

// const agentsequelize = new Sequelize(
//   process.env.DB2_NAME,
//   process.env.DB_USER,
//   process.env.DB_PASSWORD,
//   {
//     host: process.env.DB_HOST,
//     dialect: process.env.DB_DIALECT,
//     port:3306,
//     logging: false,
//   }
// );

module.exports = { sequelize, DataTypes };