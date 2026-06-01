import type { Request, Response } from 'express';
import FileUploadService from '../services/file-upload.service.js';
import StorageService from '../services/storage.service.js';
import { createLogger } from '../utils/logger.js';
import { createSuccessResponse, createErrorResponse } from '@repo/utils';
import { AppError } from '@repo/types';

const logger = createLogger('FileUploadController');

export class FileUploadController {
  private service: FileUploadService;
  private storageService: StorageService;

  constructor() {
    this.service = new FileUploadService();
    this.storageService = new StorageService();
  }

  async uploadDocument(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const file = (req as any).file;

      if (!file) throw new AppError('NO_FILE', 'No file provided', 400);

      const relatedEntity = req.body.relatedEntity ? JSON.parse(req.body.relatedEntity) : undefined;

      const upload = await this.service.uploadDocument(userId, file.buffer, file.originalname, relatedEntity);

      res.status(201).json(createSuccessResponse({ upload }, 'Document uploaded successfully'));
    } catch (error) {
      logger.error('Error uploading document', error);
      const appError = error instanceof AppError ? error : new AppError('UPLOAD_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async uploadImage(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const file = (req as any).file;

      if (!file) throw new AppError('NO_FILE', 'No file provided', 400);

      const resize = req.body.resize ? JSON.parse(req.body.resize) : undefined;

      const upload = await this.service.uploadImage(userId, file.buffer, file.originalname, resize);

      res.status(201).json(createSuccessResponse({ upload }, 'Image uploaded successfully'));
    } catch (error) {
      logger.error('Error uploading image', error);
      const appError = error instanceof AppError ? error : new AppError('UPLOAD_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async uploadCertificate(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const file = (req as any).file;

      if (!file) throw new AppError('NO_FILE', 'No file provided', 400);

      const certificateData = req.body.certificateData ? JSON.parse(req.body.certificateData) : undefined;

      const upload = await this.service.uploadCertificate(userId, file.buffer, file.originalname, certificateData);

      res.status(201).json(createSuccessResponse({ upload }, 'Certificate uploaded successfully'));
    } catch (error) {
      logger.error('Error uploading certificate', error);
      const appError = error instanceof AppError ? error : new AppError('UPLOAD_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async uploadLearningAsset(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const file = (req as any).file;

      if (!file) throw new AppError('NO_FILE', 'No file provided', 400);

      const assetMetadata = req.body.assetMetadata ? JSON.parse(req.body.assetMetadata) : undefined;

      const upload = await this.service.uploadLearningAsset(userId, file.buffer, file.originalname, assetMetadata);

      res.status(201).json(createSuccessResponse({ upload }, 'Learning asset uploaded successfully'));
    } catch (error) {
      logger.error('Error uploading learning asset', error);
      const appError = error instanceof AppError ? error : new AppError('UPLOAD_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async uploadReport(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const file = (req as any).file;

      if (!file) throw new AppError('NO_FILE', 'No file provided', 400);

      const reportData = req.body.reportData ? JSON.parse(req.body.reportData) : undefined;

      const upload = await this.service.uploadReport(userId, file.buffer, file.originalname, reportData);

      res.status(201).json(createSuccessResponse({ upload }, 'Report uploaded successfully'));
    } catch (error) {
      logger.error('Error uploading report', error);
      const appError = error instanceof AppError ? error : new AppError('UPLOAD_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getFile(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const file = await this.service.getFileById(id);

      res.status(200).json(createSuccessResponse({ file }, 'File retrieved successfully'));
    } catch (error) {
      logger.error('Error getting file', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getSignedUrl(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const expiry = req.query.expiry ? parseInt(req.query.expiry as string) : undefined;

      const signedUrl = await this.service.getSignedUrl(id, expiry);

      res.status(200).json(createSuccessResponse({ signedUrl }, 'Signed URL generated successfully'));
    } catch (error) {
      logger.error('Error generating signed URL', error);
      const appError = error instanceof AppError ? error : new AppError('URL_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async deleteFile(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.service.deleteFile(id);

      res.status(200).json(createSuccessResponse({}, 'File deleted successfully'));
    } catch (error) {
      logger.error('Error deleting file', error);
      const appError = error instanceof AppError ? error : new AppError('DELETE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async listUserFiles(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const category = req.query.category as string;

      const result = await this.service.listUserFiles(userId, category, page, limit);

      res.status(200).json(createSuccessResponse(result, 'Files retrieved successfully'));
    } catch (error) {
      logger.error('Error listing files', error);
      const appError = error instanceof AppError ? error : new AppError('LIST_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getStatistics(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const statistics = await this.service.getStatistics(userId);

      res.status(200).json(createSuccessResponse({ statistics }, 'Statistics retrieved successfully'));
    } catch (error) {
      logger.error('Error getting statistics', error);
      const appError = error instanceof AppError ? error : new AppError('STATS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async makePublic(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const file = await this.service.makePublic(id);

      res.status(200).json(createSuccessResponse({ file }, 'File made public successfully'));
    } catch (error) {
      logger.error('Error making file public', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async makePrivate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const file = await this.service.makePrivate(id);

      res.status(200).json(createSuccessResponse({ file }, 'File made private successfully'));
    } catch (error) {
      logger.error('Error making file private', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async shareWithUsers(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { userIds } = req.body;

      if (!Array.isArray(userIds)) throw new AppError('INVALID_INPUT', 'userIds must be an array', 400);

      const file = await this.service.shareWithUsers(id, userIds);

      res.status(200).json(createSuccessResponse({ file }, 'File shared successfully'));
    } catch (error) {
      logger.error('Error sharing file', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }
}

export default FileUploadController;
