const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const FareInfo = require('./FareInfo');
const { Agents } = require('./Agents');
const { Cooperate } = require('./Cooperate');

const Endorsement = agentsequelize.define('Endorsement', {
  endorsementId: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  fareInfoId: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: FareInfo,
      key: 'fareInfoId',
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
  corporateId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: Cooperate, key: 'id' },
  },
  corporateUniqueKey: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  Value: DataTypes.TEXT
}, {
  tableName: 'Endorsements',
  timestamps: false,
});

FareInfo.hasMany(Endorsement, { foreignKey: 'fareInfoId' });
Endorsement.belongsTo(FareInfo, { foreignKey: 'fareInfoId' });

module.exports = Endorsement;
