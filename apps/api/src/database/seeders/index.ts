import { createLogger } from '../../utils/logger.js';
import { seedRoles, clearRoles } from './roles.seeder.js';
import { seedUsers, clearUsers } from './users.seeder.js';

const logger = createLogger('DatabaseSeeder');

export async function seedDatabase(): Promise<void> {
  try {
    logger.info('=== Starting database seeding ===');

    // Seed roles first (users depend on roles)
    await seedRoles();

    // Seed users
    await seedUsers();

    logger.info('=== Database seeding completed successfully ===');
  } catch (error) {
    logger.error('Database seeding failed:', error);
    throw error;
  }
}

export async function clearDatabase(): Promise<void> {
  try {
    logger.info('=== Starting database clear ===');

    // Clear in reverse order (users first, then roles)
    await clearUsers();
    await clearRoles();

    logger.info('=== Database clear completed successfully ===');
  } catch (error) {
    logger.error('Database clear failed:', error);
    throw error;
  }
}

export async function resetDatabase(): Promise<void> {
  try {
    logger.info('=== Starting database reset ===');
    await clearDatabase();
    await seedDatabase();
    logger.info('=== Database reset completed successfully ===');
  } catch (error) {
    logger.error('Database reset failed:', error);
    throw error;
  }
}
