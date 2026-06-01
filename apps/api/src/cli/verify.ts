#!/usr/bin/env node

import 'dotenv/config.js';
import mongoose from 'mongoose';
import { createClient } from 'redis';
import { connectDatabase } from '../database/connection.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('CLI:Verify');

interface VerifyResult {
  service: string;
  status: 'ok' | 'error';
  message: string;
}

async function verifyMongoDB(): Promise<VerifyResult> {
  try {
    await connectDatabase();
    logger.info('✓ MongoDB connection successful');
    return {
      service: 'MongoDB',
      status: 'ok',
      message: `Connected to: ${process.env.MONGODB_URI || 'default'}`,
    };
  } catch (error) {
    logger.error('✗ MongoDB connection failed:', error);
    return {
      service: 'MongoDB',
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function verifyRedis(): Promise<VerifyResult> {
  let client;
  try {
    client = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
    });

    await client.connect();
    const pong = await client.ping();

    if (pong === 'PONG') {
      logger.info('✓ Redis connection successful');
      return {
        service: 'Redis',
        status: 'ok',
        message: `Connected to: ${process.env.REDIS_URL || 'default'}`,
      };
    } else {
      throw new Error('Ping failed');
    }
  } catch (error) {
    logger.error('✗ Redis connection failed:', error);
    return {
      service: 'Redis',
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  } finally {
    if (client) {
      await client.quit();
    }
  }
}

async function verifyEnvironment(): Promise<VerifyResult> {
  try {
    const required = [
      'NODE_ENV',
      'API_PORT',
      'MONGODB_URI',
      'REDIS_URL',
      'JWT_SECRET',
      'JWT_REFRESH_SECRET',
    ];

    const missing = required.filter((env) => !process.env[env]);

    if (missing.length > 0) {
      return {
        service: 'Environment',
        status: 'error',
        message: `Missing: ${missing.join(', ')}`,
      };
    }

    logger.info('✓ All required environment variables present');
    return {
      service: 'Environment',
      status: 'ok',
      message: 'All required variables configured',
    };
  } catch (error) {
    return {
      service: 'Environment',
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function verifyPorts(): Promise<VerifyResult> {
  try {
    const port = parseInt(process.env.API_PORT || '3001', 10);

    if (isNaN(port) || port < 1 || port > 65535) {
      return {
        service: 'Port Configuration',
        status: 'error',
        message: `Invalid port: ${process.env.API_PORT}`,
      };
    }

    logger.info(`✓ Port ${port} is valid`);
    return {
      service: 'Port Configuration',
      status: 'ok',
      message: `API will run on port ${port}`,
    };
  } catch (error) {
    return {
      service: 'Port Configuration',
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function main() {
  logger.info('=== Starting Verification ===\n');

  const results: VerifyResult[] = [];

  // Verify environment
  results.push(await verifyEnvironment());

  // Verify ports
  results.push(await verifyPorts());

  // Verify MongoDB
  results.push(await verifyMongoDB());

  // Verify Redis
  results.push(await verifyRedis());

  logger.info('\n=== Verification Results ===\n');

  let allOk = true;
  for (const result of results) {
    const icon = result.status === 'ok' ? '✓' : '✗';
    logger.info(`${icon} ${result.service.padEnd(20)} : ${result.message}`);
    if (result.status === 'error') {
      allOk = false;
    }
  }

  logger.info('\n=== Summary ===');
  if (allOk) {
    logger.info('✓ All checks passed! Ready to start development.');
    process.exit(0);
  } else {
    logger.error('✗ Some checks failed. Please fix the issues above.');
    process.exit(1);
  }
}

main();
