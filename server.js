require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const routes = require('./routes');

const app = express();

// --- Middleware ---
app.use(cors());
app.use(express.json());
app.use('/api', routes); 


// --- Basic Health Check Route ---
app.get('/', (req, res) => {
  res.send('E-commerce API is running!');
});

// --- Database Sync & Server Initialization ---
const PORT = process.env.PORT || 5000;

// --- Sync Sequelize models with the database ---
sequelize.sync({ alter: true }) // 'alter: true' safely updates tables to match models
  .then(() => {
    console.log('✅ Database synchronized successfully.');
    
    // Start the server only after the DB is synced
    app.listen(PORT, () => {
      console.log(`🚀 Server is running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Unable to connect to the database:', err);
  });