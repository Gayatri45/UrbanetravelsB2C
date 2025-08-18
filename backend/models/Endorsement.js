const { DataTypes } = require('sequelize');
const { agentsequelize } = require('../config/agentdb');
const FareInfo = require('./FareInfo');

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
  Value: DataTypes.TEXT
}, {
  tableName: 'Endorsements',
  timestamps: false,
});

FareInfo.hasMany(Endorsement, { foreignKey: 'fareInfoId' });
Endorsement.belongsTo(FareInfo, { foreignKey: 'fareInfoId' });

module.exports = Endorsement;
