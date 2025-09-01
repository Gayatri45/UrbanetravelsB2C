const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { FlightTravelers } = require('./FlightTravelers');
const { Agents } = require('./Agents');
const { Cooperate, Staff } = require('./Cooperate');

const AirFreeSeatsAssigment = agentsequelize.define('AirFreeSeatsAssigments', {
  freeSeatAssignmentId: {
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
    allowNull: true,
    references: {
      model: Agents,
      key: 'agentId',
    },
  },
  agentUniqueKey: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  staffId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: Staff, key: 'StaffId' },
  },
  staffUniqueKey: {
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
  SegmentRef: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  Seat: {
    type: DataTypes.STRING(10),
    allowNull: true,
  },
  FlightDetailsRef: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  ElStat: {
    type: DataTypes.STRING(10),
    allowNull: true,
  }
}, {
  tableName: 'AirFreeSeatsAssigment',
  timestamps: true,
});

FlightTravelers.hasMany(AirFreeSeatsAssigment, { foreignKey: 'fightTravelersId' });
AirFreeSeatsAssigment.belongsTo(FlightTravelers, { foreignKey: 'fightTravelersId' });

module.exports = { AirFreeSeatsAssigment };
