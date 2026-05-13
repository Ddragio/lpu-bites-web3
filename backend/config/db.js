const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // We will get this from the .env file
    const uri = process.env.MONGO_URI;
    
    if (!uri) {
      console.warn("⚠️ MONGO_URI is missing in .env file. Running without database connection for now.");
      return;
    }

    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1); // Exit process with failure
  }
};

module.exports = connectDB;
