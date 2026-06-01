import ProviderClientMappingRepository from '../database/repositories/ProviderClientMappingRepository.js';
import ProviderRepository from '../database/repositories/ProviderRepository.js';
import ClientRepository from '../database/repositories/ClientRepository.js';
import RbacService from './rbac.service.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';

const logger = createLogger('ProviderClientMappingService');

class ProviderClientMappingService {
  private repository: any;
  private providerRepository: any;
  private clientRepository: any;
  private rbacService: RbacService;

  constructor() {
    this.repository = ProviderClientMappingRepository;
    this.providerRepository = ProviderRepository;
    this.clientRepository = ClientRepository;
    this.rbacService = new RbacService();
  }

  async assignClientToProvider(data: {
    providerId: string;
    clientId: string;
    assignedBy: string;
    commissionType?: string;
    commissionRate?: number;
    commissionFixed?: number;
  }) {
    const provider = await this.providerRepository.findById(data.providerId);
    if (!provider) throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);

    const client = await this.clientRepository.findById(data.clientId);
    if (!client) throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);

    const existingMapping = await this.repository.findByProviderAndClient(data.providerId, data.clientId);
    if (existingMapping) throw new AppError('MAPPING_EXISTS', 'Client already assigned to provider', 409);

    const mappingData = {
      providerId: data.providerId,
      clientId: data.clientId,
      provider: {
        code: provider.providerCode,
        name: provider.businessName || provider.userId,
      },
      client: {
        code: client.clientCode,
        riskProfile: client.riskProfile,
        investmentExperience: client.investmentExperience,
      },
      assignedBy: data.assignedBy,
      commissionType: data.commissionType || 'PERCENTAGE',
      commissionRate: data.commissionRate || 0,
      commissionFixed: data.commissionFixed || 0,
    };

    const mapping = await this.repository.create(mappingData);
    logger.info(`Client ${data.clientId} assigned to provider ${data.providerId}`, { mapping });
    return mapping;
  }

  async unassignClientFromProvider(providerId: string, clientId: string): Promise<void> {
    const mapping = await this.repository.findByProviderAndClient(providerId, clientId);
    if (!mapping) throw new AppError('MAPPING_NOT_FOUND', 'Mapping not found', 404);

    await this.repository.softDelete(mapping._id);
    logger.info(`Client ${clientId} unassigned from provider ${providerId}`);
  }

  async getMappingById(id: string) {
    const mapping = await this.repository.findById(id);
    if (!mapping) throw new AppError('MAPPING_NOT_FOUND', 'Mapping not found', 404);
    return mapping;
  }

  async getProviderClients(providerId: string, page: number = 1, limit: number = 10) {
    const provider = await this.providerRepository.findById(providerId);
    if (!provider) throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);

    const result = await this.repository.findByProvider(providerId, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      mappings: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async getClientProviders(clientId: string, page: number = 1, limit: number = 10) {
    const client = await this.clientRepository.findById(clientId);
    if (!client) throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);

    const result = await this.repository.getClientProviders(clientId, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      mappings: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async updateMappingStatus(id: string, status: string): Promise<any> {
    const validStatuses = ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'CLOSED'];
    if (!validStatuses.includes(status)) throw new AppError('INVALID_STATUS', 'Invalid status', 400);

    const mapping = await this.repository.updateStatus(id, status);
    if (!mapping) throw new AppError('MAPPING_NOT_FOUND', 'Mapping not found', 404);

    logger.info(`Mapping ${id} status updated to ${status}`);
    return mapping;
  }

  async updateCommission(id: string, commissionData: any) {
    const mapping = await this.repository.findById(id);
    if (!mapping) throw new AppError('MAPPING_NOT_FOUND', 'Mapping not found', 404);

    const updated = await this.repository.updateCommission(id, commissionData);
    logger.info(`Commission updated for mapping ${id}`, { commissionData });
    return updated;
  }

  async recordTransaction(id: string, tradeSize: number, commission: number): Promise<any> {
    const mapping = await this.repository.findById(id);
    if (!mapping) throw new AppError('MAPPING_NOT_FOUND', 'Mapping not found', 404);

    const updatedStats = {
      totalTrades: (mapping.statistics?.totalTrades || 0) + 1,
      totalCommission: (mapping.statistics?.totalCommission || 0) + commission,
      averageTradeSize: tradeSize,
      lastTradeAt: new Date(),
    };

    return this.repository.updateStatistics(id, updatedStats);
  }

  async listAllMappings(page: number = 1, limit: number = 10) {
    const result = await this.repository.findAll(page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      mappings: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async searchMappings(query: string, page: number = 1, limit: number = 10) {
    const result = await this.repository.search(query, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      mappings: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async getMappingsByStatus(status: string, page: number = 1, limit: number = 10) {
    const validStatuses = ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'CLOSED'];
    if (!validStatuses.includes(status)) throw new AppError('INVALID_STATUS', 'Invalid status', 400);

    const result = await this.repository.findByStatus(status, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      mappings: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async getStatistics() {
    return this.repository.getStatistics();
  }

  async getProviderStatistics(providerId: string) {
    const provider = await this.providerRepository.findById(providerId);
    if (!provider) throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);

    return this.repository.getProviderStatistics(providerId);
  }

  async updatePreferences(id: string, preferences: any) {
    const mapping = await this.repository.findById(id);
    if (!mapping) throw new AppError('MAPPING_NOT_FOUND', 'Mapping not found', 404);

    return this.repository.updatePreferences(id, preferences);
  }

  async bulkAssignClients(providerId: string, clientIds: string[], assignedBy: string) {
    const provider = await this.providerRepository.findById(providerId);
    if (!provider) throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);

    const mappings = [];
    for (const clientId of clientIds) {
      const client = await this.clientRepository.findById(clientId);
      if (client) {
        const existing = await this.repository.findByProviderAndClient(providerId, clientId);
        if (!existing) {
          mappings.push({
            providerId,
            clientId,
            provider: {
              code: provider.providerCode,
              name: provider.businessName || provider.userId,
            },
            client: {
              code: client.clientCode,
              riskProfile: client.riskProfile,
              investmentExperience: client.investmentExperience,
            },
            assignedBy,
          });
        }
      }
    }

    if (mappings.length === 0) throw new AppError('NO_MAPPINGS', 'No new mappings to create', 400);

    const created = await this.repository.bulkCreateMappings(mappings);
    logger.info(`Bulk assigned ${created.length} clients to provider ${providerId}`);
    return created;
  }

  async exportMappings() {
    return this.repository.exportMappings();
  }

  async addAuditLog(id: string, action: string, performedBy: string, details?: any) {
    const mapping = await this.repository.findById(id);
    if (!mapping) throw new AppError('MAPPING_NOT_FOUND', 'Mapping not found', 404);

    return this.repository.addAuditLog(id, action, performedBy, details);
  }

  async validateCommissionStructure(data: any): Promise<boolean> {
    if (data.commissionType === 'PERCENTAGE') {
      if (data.commissionRate < 0 || data.commissionRate > 100) return false;
    } else if (data.commissionType === 'FIXED') {
      if (data.commissionFixed < 0) return false;
    } else if (data.commissionType === 'HYBRID') {
      if (data.commissionRate < 0 || data.commissionRate > 100 || data.commissionFixed < 0) return false;
    }
    return true;
  }
}

export default ProviderClientMappingService;
