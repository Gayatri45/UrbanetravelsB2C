const { DataTypes } = require('sequelize');
const { Agents } = require('./Agents');
const { agentsequelize } = require('../config/agentdb');
const { FlightBooking } = require('./FlightBooking');
const { Cooperate, Staff } = require('./Cooperate');

const AirSegment = agentsequelize.define('AirSegments', {
  segmentId: {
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
  ArrivalTime: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  AvailabilitySource: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  CabinClass: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Carrier: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ChangeOfPlane: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ClassOfService: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  DepartureTime: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Destination: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Distance: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Equipment: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ETicketability: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ElStat: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  FlightNumber: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  GuaranteedPaymentCarrier: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Group: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Key: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  LinkAvailability: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  MarriageGroup: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  OptionalServicesIndicator: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Origin: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ParticipantLevel: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  PolledAvailabilityOption: {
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
  ProviderSegmentOrder: {
    type: DataTypes.STRING,
    allowNull: true,
  },  
  Status: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  TravelOrder: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  TravelTime: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  AutomatedCheckin: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
  },
  DestinationTerminal: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  FlightDetailsElStat: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Equipment: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  FlightTime: {
    type: DataTypes.STRING,
    allowNull: true,
  }, 
  OriginTerminal: {
    type: DataTypes.STRING,
    allowNull: true,
  }, 
  TravelTime: {
    type: DataTypes.STRING,
    allowNull: true,
  }, 
  SellMessage: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'SellMessage',
  },
  airConnection: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'airConnection',
  }
}, {
  tableName: 'AirSegments',
  timestamps: true,
});

FlightBooking.hasMany(AirSegment, { foreignKey: 'flightBookingId' });
AirSegment.belongsTo(FlightBooking, { foreignKey: 'flightBookingId' });

module.exports = { AirSegment };
