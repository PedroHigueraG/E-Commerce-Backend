require('dotenv').config();

const app = require('./app');
const { sequelize, connectDB } = require('./config/dbConnection');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await sequelize.sync({ alter: true }); // 'alter: true' safely updates tables to match models
    console.log('✅ Database synchronized successfully.');

    app.listen(PORT, () => {
      console.log(`🚀 Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (err) {
    console.error('❌ Unable to start server / connect to the database:', err);
    process.exit(1);
  }
};

startServer();