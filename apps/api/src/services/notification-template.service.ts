import NotificationTemplateRepository from '../database/repositories/NotificationTemplateRepository.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';

const logger = createLogger('NotificationTemplateService');

class NotificationTemplateService {
  private repository: any;

  constructor() {
    this.repository = NotificationTemplateRepository;
  }

  async createTemplate(data: {
    code: string;
    name: string;
    type: string;
    channels: string[];
    content: any;
    variables?: any[];
    priority?: string;
    tags?: string[];
    createdBy: string;
  }) {
    const existing = await this.repository.findByCode(data.code);
    if (existing) throw new AppError('TEMPLATE_EXISTS', 'Template with this code already exists', 409);

    const templateData = {
      ...data,
      isActive: true,
      updatedBy: data.createdBy,
    };

    const template = await this.repository.create(templateData);
    logger.info(`Notification template ${data.code} created`, { templateId: template._id });
    return template;
  }

  async getTemplateById(id: string) {
    const template = await this.repository.findById(id);
    if (!template) throw new AppError('TEMPLATE_NOT_FOUND', 'Template not found', 404);
    return template;
  }

  async getTemplateByCode(code: string) {
    const template = await this.repository.findByCode(code);
    if (!template) throw new AppError('TEMPLATE_NOT_FOUND', 'Template not found', 404);
    return template;
  }

  async listTemplates(page: number = 1, limit: number = 10) {
    const result = await this.repository.findAll(page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      templates: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async listActiveTemplates(page: number = 1, limit: number = 10) {
    const result = await this.repository.findActive(page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      templates: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async getTemplatesByType(type: string, page: number = 1, limit: number = 10) {
    const result = await this.repository.findByType(type, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      templates: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async searchTemplates(query: string, page: number = 1, limit: number = 10) {
    const result = await this.repository.search(query, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      templates: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async updateTemplate(id: string, data: any, updatedBy: string) {
    const template = await this.repository.findById(id);
    if (!template) throw new AppError('TEMPLATE_NOT_FOUND', 'Template not found', 404);

    const updateData = {
      ...data,
      updatedBy,
    };

    const updated = await this.repository.update(id, updateData);
    logger.info(`Notification template ${id} updated`);
    return updated;
  }

  async activateTemplate(id: string) {
    const template = await this.repository.findById(id);
    if (!template) throw new AppError('TEMPLATE_NOT_FOUND', 'Template not found', 404);

    const updated = await this.repository.activate(id);
    logger.info(`Notification template ${id} activated`);
    return updated;
  }

  async deactivateTemplate(id: string) {
    const template = await this.repository.findById(id);
    if (!template) throw new AppError('TEMPLATE_NOT_FOUND', 'Template not found', 404);

    const updated = await this.repository.deactivate(id);
    logger.info(`Notification template ${id} deactivated`);
    return updated;
  }

  async deleteTemplate(id: string) {
    const template = await this.repository.findById(id);
    if (!template) throw new AppError('TEMPLATE_NOT_FOUND', 'Template not found', 404);

    await this.repository.softDelete(id);
    logger.info(`Notification template ${id} deleted`);
  }

  async getStatistics() {
    return this.repository.getStatistics();
  }

  async getTemplatesByChannel(channel: string) {
    return this.repository.findByChannel(channel);
  }

  async getTemplatesByTag(tag: string) {
    return this.repository.findByTag(tag);
  }

  async validateTemplate(data: any): Promise<boolean> {
    if (!data.code || !data.name || !data.type || !data.channels || !data.content) {
      return false;
    }

    const validTypes = ['SYSTEM', 'TRADE', 'PORTFOLIO', 'WATCHLIST', 'PROVIDER', 'CLIENT', 'SUBSCRIPTION', 'PAYMENT', 'LEARNING', 'COMPETITION', 'AI'];
    const validChannels = ['IN_APP', 'EMAIL', 'SMS', 'WHATSAPP', 'PUSH'];

    if (!validTypes.includes(data.type)) return false;

    for (const channel of data.channels) {
      if (!validChannels.includes(channel)) return false;
    }

    return true;
  }
}

export default NotificationTemplateService;
