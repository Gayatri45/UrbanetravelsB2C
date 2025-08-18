const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');

const Agents = agentsequelize.define('Agents', {
  agentId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  orgName: DataTypes.STRING,
  orgAddress: DataTypes.TEXT,
  gst: DataTypes.STRING,
  yearOfIncorporation: DataTypes.INTEGER,
  description: DataTypes.TEXT,
  contactPersonName: DataTypes.STRING,
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: {
      name: 'unique_email',
      msg: 'Email must be unique',
    },
  },
  phoneNo: DataTypes.STRING,
  agentUniqueKey: {
    type: DataTypes.STRING,
    unique: {
      name: 'agent_Unique_key',
      msg: 'Agent unique key must be unique',
    },
  },
  isApproved: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  isLoginAvailable: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      isIn: [[0, 1]],
    },
  },
  username: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  rejectionReason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: true, defaultValue: 0.00 },
  pincode: { type: DataTypes.STRING, allowNull: true },
  state: { type: DataTypes.STRING, allowNull: true },
  city: { type: DataTypes.STRING, allowNull: true },
  fax: { type: DataTypes.STRING, allowNull: true },
  country: { type: DataTypes.STRING, allowNull: true },
  website_url: { type: DataTypes.STRING, allowNull: true },
  orgLogo: { type: DataTypes.STRING, allowNull: true },
}, {
  tableName: 'Agents',
});

module.exports = { Agents };