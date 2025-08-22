const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { FlightTravelers } = require('./FlightTravelers');
const { Agents } = require('./Agents');
const { Cooperate } = require('./Cooperate');

const TravelersSSRs = agentsequelize.define('TravelersSSRs', {
  travelersSSRsId: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  fightTravelersId: {
    type: DataTypes.BIGINT,
    references: {
      model: FlightTravelers,
      key: 'fightTravelersId'
    }
  },
  agentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Agents,
      key: 'agentId',
    },
  },
  agentUniqueKey: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  corporateId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: Cooperate, key: 'id' },
  },
  corporateUniqueKey: {
    type: DataTypes.STRING,
    allowNull: true,
  }, 
  Key: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  Status: {
    type: DataTypes.STRING(10),
    allowNull: false,
  },
  Type: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  FreeText: {
    type: DataTypes.TEXT, // long text, since address can be large
    allowNull: true,
  },
  Carrier: {
    type: DataTypes.STRING(10),
    allowNull: true,
  },
  ProviderReservationInfoRef: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  ElStat: {
    type: DataTypes.STRING(10),
    allowNull: true,
  }
}, {
  tableName: 'TravelersSSRs',
  timestamps: true,
});

FlightTravelers.hasMany(TravelersSSRs, { foreignKey: 'fightTravelersId' });
TravelersSSRs.belongsTo(FlightTravelers, { foreignKey: 'fightTravelersId' });

module.exports = { TravelersSSRs };
