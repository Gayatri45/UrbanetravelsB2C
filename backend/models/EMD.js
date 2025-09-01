const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { FlightBooking } = require('./FlightBooking');
const OptionalService = require('./OptionalService');
const { Agents } = require('./Agents');
const { Cooperate, Staff } = require('./Cooperate');

const EMD = agentsequelize.define('EMD', {
  emdId: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  optionalServiceId: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: OptionalService,
      key: 'optionalServiceId',
    },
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
  // === New Fields ===
  AssociatedItem: { type: DataTypes.STRING, allowNull: true },
  Booking: { type: DataTypes.STRING, allowNull: true },
  Commissionable: { type: DataTypes.STRING, allowNull: true },
  FulfillmentType: { type: DataTypes.STRING, allowNull: true },
  FulfillmentTypeDescription: { type: DataTypes.STRING, allowNull: true },
  RefundReissueIndicator: { type: DataTypes.STRING, allowNull: true },
}, {
  tableName: 'EMD',
  timestamps: true,
});

// Relations
OptionalService.hasMany(EMD, { foreignKey: 'optionalServiceId' });
EMD.belongsTo(OptionalService, { foreignKey: 'optionalServiceId' });

module.exports = EMD;
