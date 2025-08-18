const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb'); // ✅ correct import

const CityAirport = agentsequelize.define("CityAirport", {
    code: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    cityName: DataTypes.STRING,
    airportName: DataTypes.STRING,
    countryCode: DataTypes.STRING,
    stateCode: DataTypes.STRING,
});

module.exports = CityAirport;

