import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import * as Minio from 'minio';
import StorageProviderRepository from '../database/repositories/StorageProviderRepository.js';
import FileUploadRepository from '../database/repositories/FileUploadRepository.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';
import * as crypto from 'crypto';

const logger = createLogger('StorageService');

class StorageService {
  private s3Client?: S3Client;
  private minioClient?: Minio.Client;
  private storageRepository: any;
  private fileRepository: any;
  private activeProvider?: any;

  constructor() {
    this.storageRepository = StorageProviderRepository;
    this.fileRepository = FileUploadRepository;
  }

  async initializeProvider() {
    const provider = await this.storageRepository.findActive();
    if (!provider) throw new AppError('NO_STORAGE_PROVIDER', 'No active storage provider configured', 500);

    this.activeProvider = provider;

    if (provider.provider === 'S3') {
      this.s3Client = new S3Client({
        region: provider.config.region || 'us-east-1',
        credentials: {
          accessKeyId: provider.config.accessKeyId,
          secretAccessKey: provider.config.secretAccessKey,
        },
      });
    } else if (provider.provider === 'MINIO') {
      this.minioClient = new Minio.Client({
        endPoint: provider.config.endpoint || 'localhost',
        port: 9000,
        useSSL: provider.config.sslEnabled !== false,
        accessKey: provider.config.accessKeyId,
        secretKey: provider.config.secretAccessKey,
      });
    }

    logger.info(`Storage provider initialized: ${provider.provider}`);
  }

  async uploadFile(data: {
    userId: string;
    file: Buffer;
    fileName: string;
    originalFileName: string;
    mimeType: string;
    category: string;
    relatedEntity?: any;
  }): Promise<any> {
    await this.initializeProvider();
    if (!this.activeProvider) throw new AppError('NO_STORAGE_PROVIDER', 'No active storage provider', 500);

    const fileId = crypto.randomBytes(16).toString('hex');
    const storageKey = `${data.category.toLowerCase()}/${data.userId}/${fileId}`;
    const storagePath = `${this.activeProvider.paths[data.category.toLowerCase()] || data.category}/${data.userId}/${fileId}`;

    const fileUpload = await this.fileRepository.create({
      userId: data.userId,
      fileName: data.fileName,
      originalFileName: data.originalFileName,
      mimeType: data.mimeType,
      size: data.file.length,
      category: data.category,
      storageKey,
      storagePath,
      storageProvider: this.activeProvider.provider,
      status: 'UPLOADING',
      relatedEntity: data.relatedEntity,
      metadata: {
        checksum: crypto.createHash('sha256').update(data.file).digest('hex'),
      },
    });

    try {
      if (this.activeProvider.provider === 'S3') {
        await this.uploadToS3(storageKey, data.file, data.mimeType);
      } else if (this.activeProvider.provider === 'MINIO') {
        await this.uploadToMinio(storageKey, data.file, data.mimeType);
      }

      await this.fileRepository.updateStatus(fileUpload._id, 'UPLOADED');
      logger.info(`File uploaded successfully: ${fileUpload._id}`);

      return fileUpload;
    } catch (error) {
      await this.fileRepository.updateStatus(fileUpload._id, 'FAILED');
      logger.error(`File upload failed: ${fileUpload._id}`, error);
      throw new AppError('UPLOAD_FAILED', 'Failed to upload file', 500);
    }
  }

  private async uploadToS3(key: string, buffer: Buffer, contentType: string): Promise<void> {
    if (!this.s3Client || !this.activeProvider) throw new AppError('S3_NOT_CONFIGURED', 'S3 not configured', 500);

    const command = new PutObjectCommand({
      Bucket: this.activeProvider.config.bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      Metadata: {
        'uploaded-at': new Date().toISOString(),
      },
    });

    await this.s3Client.send(command);
  }

  private async uploadToMinio(key: string, buffer: Buffer, contentType: string): Promise<void> {
    if (!this.minioClient || !this.activeProvider) throw new AppError('MINIO_NOT_CONFIGURED', 'MinIO not configured', 500);

    await this.minioClient.putObject(this.activeProvider.config.bucket, key, buffer, buffer.length, {
      'Content-Type': contentType,
    });
  }

  async generateSignedUrl(fileId: string, expirySeconds?: number): Promise<string> {
    await this.initializeProvider();
    if (!this.activeProvider) throw new AppError('NO_STORAGE_PROVIDER', 'No active storage provider', 500);

    const file = await this.fileRepository.findById(fileId);
    if (!file) throw new AppError('FILE_NOT_FOUND', 'File not found', 404);

    const expiry = expirySeconds || this.activeProvider.settings.signedUrlExpiry || 3600;

    let signedUrl: string;

    if (this.activeProvider.provider === 'S3') {
      signedUrl = await this.generateS3SignedUrl(file.storageKey, expiry);
    } else if (this.activeProvider.provider === 'MINIO') {
      signedUrl = await this.generateMinioSignedUrl(file.storageKey, expiry);
    } else {
      throw new AppError('INVALID_PROVIDER', 'Invalid storage provider', 500);
    }

    const expiresAt = new Date(Date.now() + expiry * 1000);
    await this.fileRepository.updateSignedUrl(fileId, signedUrl, expiresAt);

    return signedUrl;
  }

  private async generateS3SignedUrl(key: string, expirySeconds: number): Promise<string> {
    if (!this.s3Client || !this.activeProvider) throw new AppError('S3_NOT_CONFIGURED', 'S3 not configured', 500);

    const command = new GetObjectCommand({
      Bucket: this.activeProvider.config.bucket,
      Key: key,
    });

    return getSignedUrl(this.s3Client, command, { expiresIn: expirySeconds });
  }

  private async generateMinioSignedUrl(key: string, expirySeconds: number): Promise<string> {
    if (!this.minioClient || !this.activeProvider) throw new AppError('MINIO_NOT_CONFIGURED', 'MinIO not configured', 500);

    return this.minioClient.presignedGetObject(this.activeProvider.config.bucket, key, expirySeconds);
  }

  async deleteFile(fileId: string): Promise<void> {
    await this.initializeProvider();
    if (!this.activeProvider) throw new AppError('NO_STORAGE_PROVIDER', 'No active storage provider', 500);

    const file = await this.fileRepository.findById(fileId);
    if (!file) throw new AppError('FILE_NOT_FOUND', 'File not found', 404);

    try {
      if (this.activeProvider.provider === 'S3') {
        await this.deleteFromS3(file.storageKey);
      } else if (this.activeProvider.provider === 'MINIO') {
        await this.deleteFromMinio(file.storageKey);
      }

      await this.fileRepository.softDelete(fileId);
      logger.info(`File deleted successfully: ${fileId}`);
    } catch (error) {
      logger.error(`File deletion failed: ${fileId}`, error);
      throw new AppError('DELETE_FAILED', 'Failed to delete file', 500);
    }
  }

  private async deleteFromS3(key: string): Promise<void> {
    if (!this.s3Client || !this.activeProvider) throw new AppError('S3_NOT_CONFIGURED', 'S3 not configured', 500);

    const command = new DeleteObjectCommand({
      Bucket: this.activeProvider.config.bucket,
      Key: key,
    });

    await this.s3Client.send(command);
  }

  private async deleteFromMinio(key: string): Promise<void> {
    if (!this.minioClient || !this.activeProvider) throw new AppError('MINIO_NOT_CONFIGURED', 'MinIO not configured', 500);

    await this.minioClient.removeObject(this.activeProvider.config.bucket, key);
  }

  async getFileMetadata(fileId: string): Promise<any> {
    const file = await this.fileRepository.findById(fileId);
    if (!file) throw new AppError('FILE_NOT_FOUND', 'File not found', 404);

    return {
      id: file._id,
      fileName: file.fileName,
      originalFileName: file.originalFileName,
      mimeType: file.mimeType,
      size: file.size,
      category: file.category,
      status: file.status,
      metadata: file.metadata,
      createdAt: file.createdAt,
    };
  }

  async listUserFiles(userId: string, category?: string, page: number = 1, limit: number = 10) {
    let result;

    if (category) {
      result = await this.fileRepository.findByUserIdAndCategory(userId, category, page, limit);
    } else {
      result = await this.fileRepository.findByUserId(userId, page, limit);
    }

    const totalPages = Math.ceil(result.total / limit);

    return {
      files: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async getStatistics(userId?: string) {
    return this.fileRepository.getStatistics(userId);
  }

  async cleanupOldTempFiles(olderThanDays: number = 7) {
    const files = await this.fileRepository.findOldTempFiles(olderThanDays);

    for (const file of files) {
      try {
        await this.deleteFile(file._id);
      } catch (error) {
        logger.warn(`Failed to cleanup temp file: ${file._id}`, error);
      }
    }

    return files.length;
  }

  async validateFileSize(fileSize: number): Promise<boolean> {
    await this.initializeProvider();
    if (!this.activeProvider) throw new AppError('NO_STORAGE_PROVIDER', 'No active storage provider', 500);

    return fileSize <= this.activeProvider.limits.maxFileSize;
  }

  async validateMimeType(mimeType: string): Promise<boolean> {
    await this.initializeProvider();
    if (!this.activeProvider) throw new AppError('NO_STORAGE_PROVIDER', 'No active storage provider', 500);

    if (this.activeProvider.limits.allowedMimeTypes.length === 0) return true;
    return this.activeProvider.limits.allowedMimeTypes.includes(mimeType);
  }

  async validateFileExtension(fileName: string): Promise<boolean> {
    await this.initializeProvider();
    if (!this.activeProvider) throw new AppError('NO_STORAGE_PROVIDER', 'No active storage provider', 500);

    if (this.activeProvider.limits.allowedExtensions.length === 0) return true;

    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    return this.activeProvider.limits.allowedExtensions.includes(ext);
  }
}

export default StorageService;
