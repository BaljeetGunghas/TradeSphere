/**
 * MongoDB Connection Setup
 */

import mongoose from 'mongoose';
import { config } from '../config/index.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('Database');

export async function connectDatabase(): Promise<void> {
  try {
    await mongoose.connect(config.database.uri, {
      maxPoolSize: config.database.poolSize,
      minPoolSize: 10,
      socketTimeoutMS: 45000,
      serverSelectionTimeoutMS: 5000,
    });

    logger.info('MongoDB connected successfully');

    // Connection event handlers
    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });

    mongoose.connection.on('error', (error) => {
      logger.error('MongoDB connection error', error);
    });

    // Create indexes
    await createIndexes();
  } catch (error) {
    logger.error('Failed to connect to MongoDB', error);
    throw error;
  }
}

async function createIndexes(): Promise<void> {
  // Indexes will be created by individual models
  logger.info('Indexes will be created by individual models');
}

export async function disconnectDatabase(): Promise<void> {
  try {
    await mongoose.disconnect();
    logger.info('MongoDB disconnected successfully');
  } catch (error) {
    logger.error('Failed to disconnect from MongoDB', error);
    throw error;
  }
}

export default mongoose;
