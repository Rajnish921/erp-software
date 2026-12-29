const mongoose = require('mongoose');
const env = require('./env');

let memoryServer = null;

async function connectDB(overrideUri) {
  let uri = overrideUri || env.mongodbUri;

  if (!overrideUri && env.useInMemoryDb && env.nodeEnv !== 'production') {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('[DB] Using in-memory MongoDB instance for development/testing');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    autoIndex: env.nodeEnv !== 'production',
    serverSelectionTimeoutMS: 8000,
  });

  console.log(`[DB] Connected to MongoDB (${mongoose.connection.name})`);
  return mongoose.connection;
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
