import bcryptjs from 'bcryptjs';
import { createLogger } from '../../utils/logger.js';
import User from '../models/User.model.js';
import Role from '../models/Role.model.js';

const logger = createLogger('UsersSeeder');

interface SeedUser {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleNames: string[];
  isVerified?: boolean;
}

const SEED_USERS: SeedUser[] = [
  {
    email: 'super@tradesphere.com',
    password: 'SuperAdmin@123456',
    firstName: 'Super',
    lastName: 'Admin',
    roleNames: ['SUPER_ADMIN'],
    isVerified: true,
  },
  {
    email: 'admin@tradesphere.com',
    password: 'Admin@123456',
    firstName: 'Admin',
    lastName: 'User',
    roleNames: ['ADMIN'],
    isVerified: true,
  },
  {
    email: 'provider@tradesphere.com',
    password: 'Provider@123456',
    firstName: 'Service',
    lastName: 'Provider',
    roleNames: ['SERVICE_PROVIDER'],
    isVerified: true,
  },
  {
    email: 'client@tradesphere.com',
    password: 'Client@123456',
    firstName: 'John',
    lastName: 'Client',
    roleNames: ['CLIENT', 'TRADER'],
    isVerified: true,
  },
  {
    email: 'trader@tradesphere.com',
    password: 'Trader@123456',
    firstName: 'Jane',
    lastName: 'Trader',
    roleNames: ['TRADER', 'ANALYST'],
    isVerified: true,
  },
  {
    email: 'analyst@tradesphere.com',
    password: 'Analyst@123456',
    firstName: 'Alex',
    lastName: 'Analyst',
    roleNames: ['ANALYST'],
    isVerified: true,
  },
];

export async function seedUsers(): Promise<void> {
  try {
    logger.info('Starting user seeding...');

    for (const userData of SEED_USERS) {
      const existingUser = await User.findOne({ email: userData.email });

      if (existingUser) {
        logger.info(`User ${userData.email} already exists, skipping...`);
        continue;
      }

      // Hash password
      const hashedPassword = await bcryptjs.hash(userData.password, 10);

      // Get role IDs
      const roles = await Role.find({ name: { $in: userData.roleNames } });
      const roleIds = roles.map((r) => r._id);

      if (roleIds.length === 0) {
        logger.warn(`No roles found for user ${userData.email}, skipping...`);
        continue;
      }

      const newUser = new User({
        email: userData.email,
        password: hashedPassword,
        firstName: userData.firstName,
        lastName: userData.lastName,
        roles: roleIds,
        isVerified: userData.isVerified ?? true,
        isActive: true,
      });

      await newUser.save();
      logger.info(`✓ Created user: ${userData.email} with roles: ${userData.roleNames.join(', ')}`);
    }

    logger.info('User seeding completed successfully');
  } catch (error) {
    logger.error('User seeding failed:', error);
    throw error;
  }
}

export async function clearUsers(): Promise<void> {
  try {
    logger.info('Clearing seeded users...');
    await User.deleteMany({
      email: { $in: SEED_USERS.map((u) => u.email) },
    });
    logger.info('Seeded users cleared');
  } catch (error) {
    logger.error('Failed to clear users:', error);
    throw error;
  }
}
