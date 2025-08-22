// const { DataTypes } = require('sequelize');
// const { agentsequelize } = require('../config/agentdb');
// const { Agents } = require('./Agents');
// const SearchRequest = require('./SearchRequest');

// const PNR = agentsequelize.define('PNR', {
//   id: {
//     type: DataTypes.BIGINT,
//     primaryKey: true,
//     autoIncrement: true,
//   },
//   agentId: {
//     type: DataTypes.INTEGER,
//     allowNull: false,
//     references: {
//       model: Agents,
//       key: 'id',
//     },
//   },
//   agentUniqueKey: {
//     type: DataTypes.STRING,
//     allowNull: false,
//   },
//   agentName: {
//     type: DataTypes.STRING,
//     allowNull: false,
//   },
//   searchRequestId: {
//     type: DataTypes.INTEGER,
//     allowNull: true, // Nullable to support existing PNRs; set to false if all PNRs must link to RequestLog
//     references: {
//       model: SearchRequest,
//       key: 'id',
//     },
//   },
//   TraceId: {
//     type: DataTypes.STRING,
//     allowNull: true,
//   },
//   TransactionId: {
//     type: DataTypes.STRING,
//     allowNull: true,
//   },
//   ResponseTime: {
//     type: DataTypes.STRING,
//     allowNull: true,
//   },
//   ResponseMessage: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   Version: {
//     type: DataTypes.STRING,
//     allowNull: true,
//   },
//   Status: {
//     type: DataTypes.STRING,
//     allowNull: true,
//   },
//   ActionStatus: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   ProviderReservationInfo: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   GeneralRemark: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   AgencyInfo: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   AgencyContactInfo: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   FormOfPayment: {
//     type: DataTypes.JSON,
//     allowNull: true,
//   },
//   LocatorCode: {
//     type: DataTypes.STRING,
//     allowNull: true,
//   },
// }, {
//   tableName: 'PNR',
//   timestamps: true,
//   createdAt: 'createdAt',
//   updatedAt: 'updatedAt',
// });

// module.exports = { PNR };
