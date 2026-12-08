const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connects to MongoDB using MONGODB_URI.
 * If USE_MEMORY_DB=true (or local evaluation fallback is enabled),
 * spins up an in-memory MongoDB instance via mongodb-memory-server.
 */
async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  let uri = process.env.MONGODB_URI;

  if (process.env.USE_MEMORY_DB === 'true' || !uri) {
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create({
        instance: {
          launchTimeout: 60000
        }
      });
      uri = memoryServer.getUri();
      console.log('Connected using in-memory MongoDB instance (local dev mode)');
    } catch (err) {
      if (!uri) {
        throw new Error('MONGODB_URI is not set and mongodb-memory-server is unavailable.');
      }
      console.warn('In-memory MongoDB fallback unavailable, using MONGODB_URI:', err.message);
    }
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000
  });

  console.log(`MongoDB connected: ${mongoose.connection.host}`);
  return mongoose.connection;
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = {
  connectDB,
  disconnectDB,
  isMemoryMode: () => Boolean(memoryServer)
};
