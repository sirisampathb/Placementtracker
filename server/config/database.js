const mongoose = require('mongoose');

async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MongoDB connection string is required.');
  }

  await mongoose.connect(uri, { dbName: 'placementtracker' });
  console.log('Connected to MongoDB');
  return mongoose.connection;
}

module.exports = connectDatabase;
