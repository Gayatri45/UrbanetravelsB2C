const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { FlightBooking } = require('./FlightBooking');
const { Agents } = require('./Agents');
const { Cooperate, Staff } = require('./Cooperate');

const SSRs = agentsequelize.define('SSR', {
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
  tableName: 'SSR',
  timestamps: true,
});

FlightBooking.hasMany(SSRs, { foreignKey: 'flightBookingId' });
SSRs.belongsTo(FlightBooking, { foreignKey: 'flightBookingId' });

module.exports = { SSRs };
