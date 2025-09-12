const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { Agents } = require('./Agents');
const { Cooperate, Staff } = require('./Cooperate');

const SearchRequest = agentsequelize.define('SearchRequest', {
  searchRequestId: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  agentId: DataTypes.INTEGER,
  agentUniqueKey: DataTypes.STRING,
  staffId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: Staff, key: 'StaffId' },
  },
  staffUniqueKey: {
    type: DataTypes.STRING,
    allowNull: true,
  }, 
  UploadImageDocumentUrl: {
    type: DataTypes.STRING,
    allowNull: true,   
  },
  orgName: DataTypes.STRING,
  adults: DataTypes.INTEGER,
  children: DataTypes.INTEGER,
  infants: DataTypes.INTEGER,
  bookingClass: DataTypes.STRING,
  tripType: DataTypes.STRING,
  isInternationalTrip: DataTypes.BOOLEAN,
  multiCity: DataTypes.TEXT,
  sectorDetailsIds: DataTypes.JSON,
  flightBookingIds: DataTypes.JSON,
  locatorCodes: DataTypes.JSON,
  airlineLocatorCodes: DataTypes.JSON,
  gdsLocatorCodes: DataTypes.JSON,
  ProductionId: DataTypes.BIGINT,
  ProjectId: DataTypes.BIGINT,
  IsImportPNR: DataTypes.BOOLEAN,
}, {
  tableName: 'SearchRequest',
  timestamps: false,
});

Agents.hasMany(SearchRequest, { foreignKey: 'agentId' });
SearchRequest.belongsTo(Agents, { foreignKey: 'agentId' });

module.exports = {SearchRequest};
