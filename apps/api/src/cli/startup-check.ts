#!/usr/bin/env node

import 'dotenv/config.js';
import mongoose from 'mongoose';
import { createClient } from 'redis';
import { createLogger } from '../utils/logger.js';
import { validateEnv } from '../config/validateEnv.js';

const logger = createLogger('CLI:StartupCheck');

interface CheckResult {
  name: string;
  status: 'pass' | 'fail' | 'warn';
  message: string;
  details?: string;
}

const results: CheckResult[] = [];

function addResult(name: string, status: 'pass' | 'fail' | 'warn', message: string, details?: string) {
  results.push({ name, status, message, details });
}

async function checkEnvironment(): Promise<void> {
  logger.info('Checking environment variables...');
  try {
    const env = validateEnv();
    addResult('Environment', 'pass', 'All environment variables validated');
  } catch (error) {
    addResult(
      'Environment',
      'fail',
      'Environment validation failed',
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
}

async function checkMongoDB(): Promise<void> {
  logger.info('Checking MongoDB connection...');
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      addResult('MongoDB', 'fail', 'MONGODB_URI not configured');
      return;
    }

    await mongoose.connect(mongoUri);
    const state = mongoose.connection.readyState;

    if (state === 1) {
      addResult('MongoDB', 'pass', 'Connected', mongoUri.substring(0, 50) + '...');
    } else {
      addResult('MongoDB', 'fail', `Connection state: ${state}`);
    }

    await mongoose.disconnect();
  } catch (error) {
    addResult(
      'MongoDB',
      'fail',
      'Connection failed',
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
}

async function checkRedis(): Promise<void> {
  logger.info('Checking Redis connection...');
  let client;
  try {
    const redisUrl = process.env.REDIS_URL;
    if (!redisUrl) {
      addResult('Redis', 'fail', 'REDIS_URL not configured');
      return;
    }

    client = createClient({ url: redisUrl });
    await client.connect();
    const pong = await client.ping();

    if (pong === 'PONG') {
      addResult('Redis', 'pass', 'Connected', redisUrl);
    } else {
      addResult('Redis', 'fail', 'Ping failed');
    }
  } catch (error) {
    addResult(
      'Redis',
      'fail',
      'Connection failed',
      error instanceof Error ? error.message : 'Unknown error'
    );
  } finally {
    if (client) {
      await client.quit();
    }
  }
}

async function checkPorts(): Promise<void> {
  logger.info('Checking port configuration...');
  try {
    const port = parseInt(process.env.API_PORT || '3001', 10);

    if (isNaN(port) || port < 1 || port > 65535) {
      addResult('Port Configuration', 'fail', `Invalid port: ${process.env.API_PORT}`);
      return;
    }

    addResult('Port Configuration', 'pass', `API will run on port ${port}`);
  } catch (error) {
    addResult(
      'Port Configuration',
      'fail',
      'Port check failed',
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
}

async function checkJWT(): Promise<void> {
  logger.info('Checking JWT configuration...');
  const jwtSecret = process.env.JWT_SECRET;
  const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;

  if (!jwtSecret || !jwtRefreshSecret) {
    addResult('JWT Configuration', 'fail', 'JWT secrets not configured');
    return;
  }

  if (jwtSecret.length < 32 || jwtRefreshSecret.length < 32) {
    addResult(
      'JWT Configuration',
      'warn',
      'JWT secrets should be at least 32 characters',
      `JWT_SECRET: ${jwtSecret.length} chars, JWT_REFRESH_SECRET: ${jwtRefreshSecret.length} chars`
    );
  } else {
    addResult('JWT Configuration', 'pass', 'JWT secrets configured with sufficient length');
  }
}

async function checkEncryption(): Promise<void> {
  logger.info('Checking encryption configuration...');
  const encryptionKey = process.env.ENCRYPTION_KEY;

  if (!encryptionKey) {
    addResult('Encryption', 'warn', 'ENCRYPTION_KEY not configured');
    return;
  }

  if (encryptionKey.length !== 32) {
    addResult('Encryption', 'warn', 'ENCRYPTION_KEY should be 32 characters', `Current: ${encryptionKey.length}`);
  } else {
    addResult('Encryption', 'pass', 'Encryption key properly configured');
  }
}

async function printResults(): Promise<void> {
  logger.info('\n=== STARTUP VERIFICATION RESULTS ===\n');

  let passCount = 0;
  let failCount = 0;
  let warnCount = 0;

  for (const result of results) {
    const icon = result.status === 'pass' ? '✓' : result.status === 'fail' ? '✗' : '⚠';
    const color = {
      pass: '\x1b[32m', // Green
      fail: '\x1b[31m', // Red
      warn: '\x1b[33m', // Yellow
    }[result.status];
    const reset = '\x1b[0m';

    logger.info(`${color}${icon}${reset} ${result.name.padEnd(25)} : ${result.message}`);

    if (result.details) {
      logger.info(`  └─ ${result.details}`);
    }

    if (result.status === 'pass') passCount++;
    else if (result.status === 'fail') failCount++;
    else if (result.status === 'warn') warnCount++;
  }

  logger.info('\n=== SUMMARY ===');
  logger.info(`Passed: ${passCount}, Failed: ${failCount}, Warnings: ${warnCount}`);

  if (failCount === 0) {
    logger.info('\n✓ All critical checks passed! Ready to start development.');
    if (warnCount > 0) {
      logger.info(`⚠ ${warnCount} warning(s) found. Please review above.`);
    }
    process.exit(0);
  } else {
    logger.error('\n✗ Some critical checks failed. Please fix the issues above.');
    process.exit(1);
  }
}

async function main() {
  try {
    logger.info('=== TradeSphere Startup Verification ===\n');

    await checkEnvironment();
    await checkPorts();
    await checkJWT();
    await checkEncryption();
    await checkMongoDB();
    await checkRedis();

    await printResults();
  } catch (error) {
    logger.error('Verification failed with error:', error);
    process.exit(1);
  }
}

main();
