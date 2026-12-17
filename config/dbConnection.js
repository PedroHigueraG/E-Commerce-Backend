require('dotenv').config(); // Ensure we can read the .env variables
const { Sequelize } = require('sequelize');
const { models } = require('../models'); // Import the models function

const sequelize = new Sequelize(
    process.env.DB_NAME,       // Name of your local database
    process.env.DB_USER,       // Your PostgreSQL username (often 'postgres')
    process.env.DB_PASSWORD,   // Your PostgreSQL password
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: false,          // Set to console.log to see raw SQL queries in the terminal
    }
);

sequelize.authenticate()
    .then(() => {
        console.log('✅ PostgreSQL database connected successfully!');
    })
    .catch((error) => {
        console.error('❌ Unable to connect to the database:', error);
    });

models(sequelize);

module.exports = { sequelize };