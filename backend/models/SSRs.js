const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { FlightBooking } = require('./FlightBooking');
const { Agents } = require('./Agents');
const { Cooperate } = require('./Cooperate');

const SSRs = agentsequelize.define('SSRs', {
  ssrsId: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  flightBookingId: {
    type: DataTypes.BIGINT,
    references: {
      model: FlightBooking,
      key: 'flightBookingId'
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
  tableName: 'SSRs',
  timestamps: true,
});

FlightBooking.hasMany(SSRs, { foreignKey: 'flightBookingId' });
SSRs.belongsTo(FlightBooking, { foreignKey: 'flightBookingId' });

module.exports = { SSRs };
