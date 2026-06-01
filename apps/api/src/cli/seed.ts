#!/usr/bin/env node

import 'dotenv/config.js';
import mongoose from 'mongoose';
import { connectDatabase } from '../database/connection.js';
import { seedDatabase, resetDatabase, clearDatabase } from '../database/seeders/index.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('CLI:Seed');

async function main() {
  const command = process.argv[2];

  try {
    // Connect to database
    logger.info('Connecting to database...');
    await connectDatabase();
    logger.info('✓ Connected to database');

    switch (command) {
      case 'seed':
        logger.info('Running: pnpm seed');
        await seedDatabase();
        break;

      case 'reset':
        logger.info('Running: pnpm reset-db');
        await resetDatabase();
        break;

      case 'clear':
        logger.info('Running: clear database');
        await clearDatabase();
        break;

      default:
        logger.info('Usage:');
        logger.info('  pnpm seed         - Seed database with initial data');
        logger.info('  pnpm reset-db     - Reset database (clear and seed)');
        logger.info('  pnpm clear        - Clear all seeded data');
    }

    logger.info('✓ Completed successfully');
  } catch (error) {
    logger.error('Error:', error);
    process.exit(1);
  } finally {
    // Close database connection
    await mongoose.disconnect();
    logger.info('Database connection closed');
  }
}

main();
