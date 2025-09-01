const { DataTypes } = require('sequelize');
const { Agents } = require('./Agents');
const { agentsequelize } = require('../config/agentdb');
const { FlightBooking } = require('./FlightBooking');
const { Cooperate, Staff } = require('./Cooperate');

const AirPricingInfo = agentsequelize.define('AirPricingInfo', {
  airPricingInfoId: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  flightBookingId: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: FlightBooking,
      key: 'flightBookingId',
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
  AirPricingInfoGroup: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  AirPricingModifiers: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'AirPricingModifiers',
  },
  ApproximateBasePrice: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ApproximateTotalPrice: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  BasePrice: {
    type: DataTypes.STRING,
    allowNull: true,
  }, 
  BookingTravelerRef: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'BookingTravelerRef',
  },
  CancelPenalty: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'CancelPenalty',
  },
  ChangePenalty: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'ChangePenalty',
  },
  ElStat: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ETicketability: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Exchangeable: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  FareCalc: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'FareCalc',
  },
  FareCalculationInd: {
    type: DataTypes.STRING,
    allowNull: true,
  }, 
  IncludesVAT: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Key: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  LatestTicketingTime: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  PlatingCarrier: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  PricingMethod: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  PricingType: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ProviderCode: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ProviderReservationInfoRef: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Refundable: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Taxes: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  TicketingModifiersRef: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'TicketingModifiersRef',
  },
  TotalPrice: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  TrueLastDateToTicket: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  BookingInfoIds: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  PassengerTypeIds: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  FareInfoIds: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  TaxInfoIds: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  SellPrice: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  tableName: 'AirPricingInfo',
  timestamps: true,
});

FlightBooking.hasMany(AirPricingInfo, { foreignKey: 'flightBookingId' });
AirPricingInfo.belongsTo(FlightBooking, { foreignKey: 'flightBookingId' });

module.exports = {
  AirPricingInfo
};
