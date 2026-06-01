import FileUploadRepository from '../database/repositories/FileUploadRepository.js';
import UserRepository from '../database/repositories/UserRepository.js';
import StorageService from './storage.service.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';
import * as sharp from 'sharp';

const logger = createLogger('FileUploadService');

class FileUploadService {
  private repository: any;
  private userRepository: any;
  private storageService: StorageService;

  constructor() {
    this.repository = FileUploadRepository;
    this.userRepository = UserRepository;
    this.storageService = new StorageService();
  }

  async uploadDocument(userId: string, file: Buffer, originalFileName: string, relatedEntity?: any) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    await this.storageService.validateFileSize(file.length);
    const ext = originalFileName.split('.').pop() || '';
    await this.storageService.validateFileExtension(originalFileName);

    const upload = await this.storageService.uploadFile({
      userId,
      file,
      fileName: `doc-${Date.now()}.${ext}`,
      originalFileName,
      mimeType: this.getMimeType(ext),
      category: 'DOCUMENT',
      relatedEntity,
    });

    logger.info(`Document uploaded: ${upload._id} by user ${userId}`);
    return upload;
  }

  async uploadImage(userId: string, file: Buffer, originalFileName: string, resize?: { width: number; height: number }) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    await this.storageService.validateFileSize(file.length);

    let processedBuffer = file;

    if (resize) {
      try {
        processedBuffer = await sharp(file).resize(resize.width, resize.height, { fit: 'cover' }).toBuffer();
      } catch (error) {
        logger.warn(`Image resizing failed, using original`, error);
      }
    }

    const ext = originalFileName.split('.').pop() || 'jpg';
    const upload = await this.storageService.uploadFile({
      userId,
      file: processedBuffer,
      fileName: `img-${Date.now()}.${ext}`,
      originalFileName,
      mimeType: 'image/' + (ext === 'jpg' ? 'jpeg' : ext),
      category: 'IMAGE',
    });

    logger.info(`Image uploaded: ${upload._id} by user ${userId}`);
    return upload;
  }

  async uploadCertificate(userId: string, file: Buffer, originalFileName: string, certificateData?: any) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    await this.storageService.validateFileSize(file.length);
    await this.storageService.validateFileExtension(originalFileName);

    const ext = originalFileName.split('.').pop() || '';
    const upload = await this.storageService.uploadFile({
      userId,
      file,
      fileName: `cert-${Date.now()}.${ext}`,
      originalFileName,
      mimeType: this.getMimeType(ext),
      category: 'CERTIFICATE',
      relatedEntity: certificateData,
    });

    logger.info(`Certificate uploaded: ${upload._id} by user ${userId}`);
    return upload;
  }

  async uploadLearningAsset(userId: string, file: Buffer, originalFileName: string, assetMetadata?: any) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    await this.storageService.validateFileSize(file.length);

    const ext = originalFileName.split('.').pop() || '';
    const upload = await this.storageService.uploadFile({
      userId,
      file,
      fileName: `asset-${Date.now()}.${ext}`,
      originalFileName,
      mimeType: this.getMimeType(ext),
      category: 'LEARNING_ASSET',
      relatedEntity: assetMetadata,
    });

    logger.info(`Learning asset uploaded: ${upload._id} by user ${userId}`);
    return upload;
  }

  async uploadReport(userId: string, file: Buffer, originalFileName: string, reportData?: any) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    await this.storageService.validateFileSize(file.length);

    const ext = originalFileName.split('.').pop() || 'pdf';
    const upload = await this.storageService.uploadFile({
      userId,
      file,
      fileName: `report-${Date.now()}.${ext}`,
      originalFileName,
      mimeType: this.getMimeType(ext),
      category: 'REPORT',
      relatedEntity: reportData,
    });

    logger.info(`Report uploaded: ${upload._id} by user ${userId}`);
    return upload;
  }

  async getFileById(fileId: string) {
    const file = await this.repository.findById(fileId);
    if (!file) throw new AppError('FILE_NOT_FOUND', 'File not found', 404);
    return file;
  }

  async getSignedUrl(fileId: string, expirySeconds?: number): Promise<string> {
    const file = await this.repository.findById(fileId);
    if (!file) throw new AppError('FILE_NOT_FOUND', 'File not found', 404);

    return this.storageService.generateSignedUrl(fileId, expirySeconds);
  }

  async deleteFile(fileId: string) {
    const file = await this.repository.findById(fileId);
    if (!file) throw new AppError('FILE_NOT_FOUND', 'File not found', 404);

    await this.storageService.deleteFile(fileId);
    logger.info(`File deleted: ${fileId}`);
  }

  async listUserFiles(userId: string, category?: string, page: number = 1, limit: number = 10) {
    return this.storageService.listUserFiles(userId, category, page, limit);
  }

  async getStatistics(userId?: string) {
    return this.storageService.getStatistics(userId);
  }

  async makePublic(fileId: string) {
    const file = await this.repository.findById(fileId);
    if (!file) throw new AppError('FILE_NOT_FOUND', 'File not found', 404);

    return this.repository.update(fileId, { 'permissions.isPublic': true });
  }

  async makePrivate(fileId: string) {
    const file = await this.repository.findById(fileId);
    if (!file) throw new AppError('FILE_NOT_FOUND', 'File not found', 404);

    return this.repository.update(fileId, { 'permissions.isPublic': false });
  }

  async shareWithUsers(fileId: string, userIds: string[]) {
    const file = await this.repository.findById(fileId);
    if (!file) throw new AppError('FILE_NOT_FOUND', 'File not found', 404);

    return this.repository.update(fileId, { 'permissions.visibleTo': userIds });
  }

  async updateProcessingStatus(fileId: string, status: string, progress?: number, error?: string) {
    const file = await this.repository.findById(fileId);
    if (!file) throw new AppError('FILE_NOT_FOUND', 'File not found', 404);

    const processingData = {
      status,
      progress,
      error,
      completedAt: status === 'COMPLETED' ? new Date() : undefined,
    };

    return this.repository.updateProcessingStatus(fileId, processingData);
  }

  private getMimeType(extension: string): string {
    const mimeTypes: Record<string, string> = {
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xls: 'application/vnd.ms-excel',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      mp4: 'video/mp4',
      mov: 'video/quicktime',
      avi: 'video/x-msvideo',
      mp3: 'audio/mpeg',
      wav: 'audio/wav',
      zip: 'application/zip',
      txt: 'text/plain',
      csv: 'text/csv',
      json: 'application/json',
    };

    return mimeTypes[extension.toLowerCase()] || 'application/octet-stream';
  }
}

export default FileUploadService;
