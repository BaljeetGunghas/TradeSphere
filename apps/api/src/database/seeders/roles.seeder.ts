import { createLogger } from '../../utils/logger.js';
import Role from '../models/Role.model.js';

const logger = createLogger('RolesSeeder');

export const SEED_ROLES = [
  {
    name: 'SUPER_ADMIN',
    description: 'Super Administrator with full system access',
    permissions: ['*'],
    isSystem: true,
  },
  {
    name: 'ADMIN',
    description: 'Administrator with system management access',
    permissions: [
      'users.create',
      'users.read',
      'users.update',
      'users.delete',
      'roles.read',
      'providers.create',
      'providers.read',
      'providers.update',
      'providers.delete',
      'clients.read',
      'subscriptions.read',
    ],
    isSystem: true,
  },
  {
    name: 'SERVICE_PROVIDER',
    description: 'Service Provider user',
    permissions: [
      'profile.read',
      'profile.update',
      'clients.read',
      'clients.create',
      'services.read',
      'services.create',
      'services.update',
      'bookings.read',
      'bookings.create',
      'payments.read',
      'analytics.read',
    ],
    isSystem: true,
  },
  {
    name: 'CLIENT',
    description: 'Regular Client user',
    permissions: [
      'profile.read',
      'profile.update',
      'services.read',
      'providers.read',
      'bookings.create',
      'bookings.read',
      'bookings.update',
      'payments.create',
      'reviews.create',
      'reviews.read',
    ],
    isSystem: true,
  },
  {
    name: 'TRADER',
    description: 'Trader with trading permissions',
    permissions: [
      'portfolio.read',
      'portfolio.update',
      'orders.create',
      'orders.read',
      'orders.update',
      'orders.cancel',
      'positions.read',
      'watchlist.read',
      'watchlist.update',
      'market.read',
    ],
    isSystem: true,
  },
  {
    name: 'ANALYST',
    description: 'Analyst with analytics and reporting access',
    permissions: [
      'analytics.read',
      'reports.read',
      'reports.create',
      'benchmark.read',
      'competitions.read',
      'leaderboards.read',
    ],
    isSystem: true,
  },
];

export async function seedRoles(): Promise<void> {
  try {
    logger.info('Starting role seeding...');

    for (const roleData of SEED_ROLES) {
      const existingRole = await Role.findOne({ name: roleData.name });

      if (existingRole) {
        logger.info(`Role ${roleData.name} already exists, skipping...`);
        continue;
      }

      const newRole = new Role(roleData);
      await newRole.save();
      logger.info(`✓ Created role: ${roleData.name}`);
    }

    logger.info('Role seeding completed successfully');
  } catch (error) {
    logger.error('Role seeding failed:', error);
    throw error;
  }
}

export async function clearRoles(): Promise<void> {
  try {
    logger.info('Clearing system roles...');
    await Role.deleteMany({ isSystem: true });
    logger.info('System roles cleared');
  } catch (error) {
    logger.error('Failed to clear roles:', error);
    throw error;
  }
}
