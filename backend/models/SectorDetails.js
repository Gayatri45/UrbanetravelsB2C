// models/SectorDetails.js
const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { SearchRequest } = require('./SearchRequest');

const SectorDetails = agentsequelize.define('SectorDetails', {
  sectorDetailsId: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  searchRequestId: {
    type: DataTypes.BIGINT,
    allowNull: true,
    references: {
      model: 'SearchRequest',
      key: 'searchRequestId',
    },
  },
  origin: DataTypes.STRING,
  destination: DataTypes.STRING,
  originAirport: DataTypes.TEXT,
  destinationAirport: DataTypes.TEXT,
  departureDate: DataTypes.DATE,
  returnDate: DataTypes.DATE,
}, {
  tableName: 'SectorDetails',
  timestamps: false,
});

SearchRequest.hasMany(SectorDetails, { foreignKey: 'searchRequestId' });
SectorDetails.belongsTo(SearchRequest, { foreignKey: 'searchRequestId' });

module.exports = SectorDetails;
