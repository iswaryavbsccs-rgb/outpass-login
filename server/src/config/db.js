const mongoose = require('mongoose');

let isConnected = false;
let isInMemoryMode = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gasc_outpass_db', {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`[GASC Database] MongoDB Connected: ${conn.connection.host}`);
    isConnected = true;
    isInMemoryMode = false;
  } catch (error) {
    console.warn(`[GASC Database Warning] Local MongoDB connection skipped (${error.message}).`);
    console.log(`[GASC Database] Activating resilient in-memory database store for seamless demo execution.`);
    isConnected = true;
    isInMemoryMode = true;
  }
};

const getDBState = () => ({
  isConnected,
  isInMemoryMode,
});

module.exports = { connectDB, getDBState };
