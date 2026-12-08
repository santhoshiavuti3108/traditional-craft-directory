require('dotenv').config();
const { connectDB, disconnectDB } = require('./config/db');
const { seedDatabase } = require('./seedData');

async function runSeed() {
  try {
    await connectDB();
    const shouldReset = process.argv.includes('--reset') || true;
    const summary = await seedDatabase({ reset: shouldReset });
    console.log('Seed completed successfully:', summary);
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    await disconnectDB().catch(() => {});
    process.exit(1);
  }
}

runSeed();
