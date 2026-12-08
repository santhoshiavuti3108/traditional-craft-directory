require('dotenv').config();
const app = require('./app');
const { connectDB, isMemoryMode } = require('./config/db');
const { seedDatabase } = require('./seedData');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    // Auto-seed when database is empty or running in local in-memory mode
    const seedResult = await seedDatabase({ reset: false });
    if (!seedResult.skipped) {
      console.log('Database initialized with verified Indian craft seed data:', seedResult);
    } else if (isMemoryMode()) {
      console.log('In-memory MongoDB ready.');
    }

    app.listen(PORT, () => {
      console.log(`Traditional Craft Directory server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
