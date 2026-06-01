import Certificate, { ICertificate } from '../models/Certificate.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('CertificateRepository');

export default class CertificateRepository {
  static async create(data: Partial<ICertificate>): Promise<ICertificate> {
    try {
      return await Certificate.create(data);
    } catch (error) {
      logger.error('Failed to create certificate', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<ICertificate | null> {
    try {
      return await Certificate.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find certificate', error);
      throw error;
    }
  }

  static async findByCertificateNumber(
    certificateNumber: string,
    tenantId: string
  ): Promise<ICertificate | null> {
    try {
      return await Certificate.findOne({
        certificateNumber,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find certificate by number', error);
      throw error;
    }
  }

  static async findByClient(
    clientId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICertificate[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Certificate.find({ clientId, tenantId, deletedAt: null })
          .sort({ issuedAt: -1 })
          .skip(skip)
          .limit(limit),
        Certificate.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find certificates by client', error);
      throw error;
    }
  }

  static async findByCourse(
    courseId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICertificate[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Certificate.find({ courseId, tenantId, deletedAt: null })
          .sort({ issuedAt: -1 })
          .skip(skip)
          .limit(limit),
        Certificate.countDocuments({ courseId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find certificates by course', error);
      throw error;
    }
  }

  static async findByProvider(
    providerId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICertificate[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Certificate.find({ providerId, tenantId, deletedAt: null })
          .sort({ issuedAt: -1 })
          .skip(skip)
          .limit(limit),
        Certificate.countDocuments({ providerId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find certificates by provider', error);
      throw error;
    }
  }

  static async findByType(
    certificateType: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICertificate[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Certificate.find({ certificateType, tenantId, deletedAt: null })
          .sort({ issuedAt: -1 })
          .skip(skip)
          .limit(limit),
        Certificate.countDocuments({ certificateType, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find certificates by type', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<ICertificate>
  ): Promise<ICertificate | null> {
    try {
      return await Certificate.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update certificate', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<ICertificate | null> {
    try {
      return await Certificate.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete certificate', error);
      throw error;
    }
  }
}
