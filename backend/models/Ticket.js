const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const { Agents } = require('./Agents');
const { Cooperate, Staff } = require('./Cooperate');
const { FlightBooking } = require('./FlightBooking');

const Ticket = agentsequelize.define('Ticket', {
    ticketId: {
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
    Status: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    TicketNumber: {
      type: DataTypes.STRING, 
      allowNull: false,
    },
    AirPricingInfoRef: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    BookingTravelerRef: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    FirstName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    LastName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    CountryCode: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    IATANumber: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    TicketIssueDate: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    TicketingAgentSignOn: {
      type: DataTypes.STRING,
      allowNull: true,
    },
}, {
  tableName: 'Ticket',
  timestamps: true,
});

FlightBooking.hasMany(Ticket, { foreignKey: 'flightBookingId' });
Ticket.belongsTo(FlightBooking, { foreignKey: 'flightBookingId' });

module.exports = { Ticket };