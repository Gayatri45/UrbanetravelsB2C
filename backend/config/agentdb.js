const { Sequelize } = require('sequelize');

const agentsequelize = new Sequelize(
  process.env.DB2_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT,
    port:3306,
    logging: false,
  }
);

const testConnection = async () => {
  try {
    await agentsequelize.authenticate();
    console.log('MySQL db2 connection established successfully.');
  } catch (error) {
    console.error('Unable to connect to MySQL:', error);
  }
};

testConnection();

module.exports = { agentsequelize };


