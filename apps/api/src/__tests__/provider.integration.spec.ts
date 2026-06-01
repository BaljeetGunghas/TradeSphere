import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import ProviderService from '../services/provider.service.js';
import ProviderRepository from '../database/repositories/ProviderRepository.js';
import UserRepository from '../database/repositories/UserRepository.js';

describe('Provider Integration Tests', () => {
  let providerService: ProviderService;
  let providerRepository: ProviderRepository;
  let userRepository: UserRepository;

  beforeEach(() => {
    providerService = new ProviderService();
    providerRepository = new ProviderRepository();
    userRepository = new UserRepository();
  });

  afterEach(() => {
    // Cleanup
  });

  describe('Provider Creation and Retrieval', () => {
    it('should create and retrieve provider', async () => {
      const userData = {
        uuid: 'provider-user-uuid',
        email: 'provider@example.com',
        phone: '9999999900',
        password: 'Test@1234',
        firstName: 'Provider',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as const,
      };

      const user = await userRepository.create(userData);

      const provider = await providerService.createProvider({
        userId: user._id.toString(),
        businessName: 'Tech Solutions',
        displayName: 'TechSol',
        experienceYears: 5,
      });

      const retrieved = await providerService.getProviderById(provider._id.toString());
      expect(retrieved.businessName).toBe('Tech Solutions');
    });

    it('should retrieve provider by user ID', async () => {
      const userData = {
        uuid: 'provider-user-uuid-2',
        email: 'provider2@example.com',
        phone: '9999999901',
        password: 'Test@1234',
        firstName: 'Provider2',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as const,
      };

      const user = await userRepository.create(userData);

      await providerService.createProvider({
        userId: user._id.toString(),
        businessName: 'Consulting Inc',
        displayName: 'Consulting',
        experienceYears: 10,
      });

      const provider = await providerService.getProviderByUserId(user._id.toString());
      expect(provider.businessName).toBe('Consulting Inc');
    });
  });

  describe('Provider Updates', () => {
    it('should update provider information', async () => {
      const userData = {
        uuid: 'provider-user-uuid-3',
        email: 'provider3@example.com',
        phone: '9999999902',
        password: 'Test@1234',
        firstName: 'Provider3',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as const,
      };

      const user = await userRepository.create(userData);

      const provider = await providerService.createProvider({
        userId: user._id.toString(),
        businessName: 'Original Name',
        displayName: 'Original',
        experienceYears: 3,
      });

      const updated = await providerService.updateProvider(provider._id.toString(), {
        businessName: 'Updated Business Name',
        bio: 'Updated bio',
      });

      expect(updated.businessName).toBe('Updated Business Name');
      expect(updated.bio).toBe('Updated bio');
    });

    it('should update provider status', async () => {
      const userData = {
        uuid: 'provider-user-uuid-4',
        email: 'provider4@example.com',
        phone: '9999999903',
        password: 'Test@1234',
        firstName: 'Provider4',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as const,
      };

      const user = await userRepository.create(userData);

      const provider = await providerService.createProvider({
        userId: user._id.toString(),
        businessName: 'Status Test',
        displayName: 'Status',
        experienceYears: 2,
      });

      const updated = await providerService.updateStatus(provider._id.toString(), 'INACTIVE');

      expect(updated.status).toBe('INACTIVE');
    });
  });

  describe('Provider Verification and KYC', () => {
    it('should verify provider', async () => {
      const userData = {
        uuid: 'provider-user-uuid-5',
        email: 'provider5@example.com',
        phone: '9999999904',
        password: 'Test@1234',
        firstName: 'Provider5',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as const,
      };

      const user = await userRepository.create(userData);

      const provider = await providerService.createProvider({
        userId: user._id.toString(),
        businessName: 'Verify Test',
        displayName: 'Verify',
        experienceYears: 1,
      });

      const verified = await providerService.verifyProvider(provider._id.toString(), 'VERIFIED');

      expect(verified.isVerified).toBe(true);
      expect(verified.verificationStatus).toBe('VERIFIED');
    });

    it('should update KYC status', async () => {
      const userData = {
        uuid: 'provider-user-uuid-6',
        email: 'provider6@example.com',
        phone: '9999999905',
        password: 'Test@1234',
        firstName: 'Provider6',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as const,
      };

      const user = await userRepository.create(userData);

      const provider = await providerService.createProvider({
        userId: user._id.toString(),
        businessName: 'KYC Test',
        displayName: 'KYC',
        experienceYears: 4,
      });

      const updated = await providerService.updateKycStatus(provider._id.toString(), 'APPROVED');

      expect(updated.kycStatus).toBe('APPROVED');
    });
  });

  describe('Provider Listing and Search', () => {
    it('should list providers with pagination', async () => {
      const result = await providerService.listProviders(1, 10);

      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBeGreaterThanOrEqual(0);
    });

    it('should search providers', async () => {
      const userData = {
        uuid: 'provider-search-uuid',
        email: 'providersearch@example.com',
        phone: '9999999906',
        password: 'Test@1234',
        firstName: 'SearchProvider',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as const,
      };

      const user = await userRepository.create(userData);

      await providerService.createProvider({
        userId: user._id.toString(),
        businessName: 'Searchable Business',
        displayName: 'SearchBiz',
        experienceYears: 2,
      });

      const result = await providerService.searchProviders('searchable', 1, 10);

      expect(result.total).toBeGreaterThan(0);
    });

    it('should get active providers', async () => {
      const result = await providerService.getActiveProviders(1, 10);

      expect(result.providers.every(p => p.status === 'ACTIVE')).toBe(true);
      expect(result.providers.every(p => p.isVerified === true)).toBe(true);
    });
  });

  describe('Provider Capacity Management', () => {
    it('should check provider capacity', async () => {
      const userData = {
        uuid: 'provider-capacity-uuid',
        email: 'providercapacity@example.com',
        phone: '9999999907',
        password: 'Test@1234',
        firstName: 'CapacityProvider',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as const,
      };

      const user = await userRepository.create(userData);

      const provider = await providerService.createProvider({
        userId: user._id.toString(),
        businessName: 'Capacity Test',
        displayName: 'Capacity',
        experienceYears: 3,
        clientLimit: 10,
      });

      const hasCapacity = await providerService.hasCapacity(provider._id.toString());
      expect(hasCapacity).toBe(true);
    });

    it('should get capacity status', async () => {
      const userData = {
        uuid: 'provider-cap-status-uuid',
        email: 'providercapstatus@example.com',
        phone: '9999999908',
        password: 'Test@1234',
        firstName: 'CapStatusProvider',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as const,
      };

      const user = await userRepository.create(userData);

      const provider = await providerService.createProvider({
        userId: user._id.toString(),
        businessName: 'Cap Status Test',
        displayName: 'CapStatus',
        experienceYears: 2,
        clientLimit: 20,
      });

      const status = await providerService.getCapacityStatus(provider._id.toString());

      expect(status?.clientLimit).toBe(20);
      expect(status?.availableCapacity).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Provider Rating', () => {
    it('should update provider rating', async () => {
      const userData = {
        uuid: 'provider-rating-uuid',
        email: 'providerrating@example.com',
        phone: '9999999909',
        password: 'Test@1234',
        firstName: 'RatingProvider',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as const,
      };

      const user = await userRepository.create(userData);

      const provider = await providerService.createProvider({
        userId: user._id.toString(),
        businessName: 'Rating Test',
        displayName: 'Rating',
        experienceYears: 5,
      });

      const updated = await providerService.updateRating(provider._id.toString(), 4.5);

      expect(updated?.rating).toBe(4.5);
    });
  });

  describe('Provider Statistics', () => {
    it('should get provider statistics', async () => {
      const stats = await providerService.getStatistics();

      expect(stats.total).toBeGreaterThanOrEqual(0);
      expect(stats.active).toBeGreaterThanOrEqual(0);
      expect(stats.verified).toBeGreaterThanOrEqual(0);
      expect(stats.averageRating).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Provider Export', () => {
    it('should export providers', async () => {
      const exported = await providerService.exportProviders();

      expect(Array.isArray(exported)).toBe(true);
      if (exported.length > 0) {
        const provider = exported[0];
        expect(provider).toHaveProperty('providerCode');
        expect(provider).toHaveProperty('businessName');
        expect(provider).toHaveProperty('status');
      }
    });
  });

  describe('Provider Dashboard', () => {
    it('should get provider dashboard summary', async () => {
      const userData = {
        uuid: 'provider-dashboard-uuid',
        email: 'providerdashboard@example.com',
        phone: '9999999910',
        password: 'Test@1234',
        firstName: 'DashboardProvider',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as const,
      };

      const user = await userRepository.create(userData);

      const provider = await providerService.createProvider({
        userId: user._id.toString(),
        businessName: 'Dashboard Test',
        displayName: 'Dashboard',
        experienceYears: 7,
      });

      const dashboard = await providerService.getDashboardSummary(provider._id.toString());

      expect(dashboard.providerCode).toBeDefined();
      expect(dashboard.businessName).toBe('Dashboard Test');
      expect(dashboard.capacity).toBeDefined();
    });
  });

  describe('Provider Public Profile', () => {
    it('should get public profile of verified active provider', async () => {
      const userData = {
        uuid: 'provider-public-uuid',
        email: 'providerpublic@example.com',
        phone: '9999999911',
        password: 'Test@1234',
        firstName: 'PublicProvider',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as const,
      };

      const user = await userRepository.create(userData);

      const provider = await providerService.createProvider({
        userId: user._id.toString(),
        businessName: 'Public Test',
        displayName: 'Public',
        experienceYears: 6,
      });

      await providerService.verifyProvider(provider._id.toString(), 'VERIFIED');

      const profile = await providerService.getPublicProfile(provider._id.toString());

      expect(profile.businessName).toBe('Public Test');
      expect(profile).toHaveProperty('displayName');
      expect(profile).toHaveProperty('rating');
    });
  });

  describe('Provider Deletion', () => {
    it('should soft delete provider', async () => {
      const userData = {
        uuid: 'provider-delete-uuid',
        email: 'providerdelete@example.com',
        phone: '9999999912',
        password: 'Test@1234',
        firstName: 'DeleteProvider',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as const,
      };

      const user = await userRepository.create(userData);

      const provider = await providerService.createProvider({
        userId: user._id.toString(),
        businessName: 'Delete Test',
        displayName: 'Delete',
        experienceYears: 1,
      });

      await providerService.deleteProvider(provider._id.toString());

      const deleted = await providerRepository.findById(provider._id.toString());
      expect(deleted?.deletedAt).toBeDefined();
    });
  });
});
