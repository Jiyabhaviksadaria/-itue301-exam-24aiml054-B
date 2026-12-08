const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI?.trim();
  if (!uri) throw new Error('Set MONGO_URI in backend/.env before connecting.');
  try {
    await mongoose.connect(uri, {
      dbName: 'medislot',
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 8000,
    });
  } catch (error) {
    const hint = error.code === 18 ? 'Check database credentials.' :
      'Check the URI format, credentials, network access and whether MongoDB is running.';
    throw new Error('MongoDB connection failed. ' + hint);
  }
  console.log('Connected to MongoDB.');
}

module.exports = connectDB;
