import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import FileUploadService from '../../services/file-upload.service.js';
import FileUploadRepository from '../../database/repositories/FileUploadRepository.js';
import UserRepository from '../../database/repositories/UserRepository.js';
import StorageService from '../../services/storage.service.js';

vi.mock('../../database/repositories/FileUploadRepository.js');
vi.mock('../../database/repositories/UserRepository.js');
vi.mock('../../services/storage.service.js');

describe('FileUploadService', () => {
  let service: FileUploadService;
  let repository: any;
  let userRepository: any;
  let storageService: any;

  const mockUser = { _id: 'user123', email: 'user@test.com' };
  const mockFile = {
    _id: 'file123',
    userId: 'user123',
    fileName: 'doc.pdf',
    originalFileName: 'document.pdf',
    mimeType: 'application/pdf',
    size: 1024,
    category: 'DOCUMENT',
    status: 'UPLOADED',
  };

  beforeEach(() => {
    service = new FileUploadService();
    repository = FileUploadRepository;
    userRepository = UserRepository;
    storageService = StorageService;

    vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('uploadDocument', () => {
    it('should upload a document', async () => {
      const buffer = Buffer.from('test content');
      vi.spyOn(storageService, 'validateFileSize').mockResolvedValue(true);
      vi.spyOn(storageService, 'validateFileExtension').mockResolvedValue(true);
      vi.spyOn(storageService, 'uploadFile').mockResolvedValue(mockFile);

      const result = await service.uploadDocument('user123', buffer, 'document.pdf');

      expect(result.fileName).toBe('doc.pdf');
    });

    it('should throw error if user not found', async () => {
      vi.spyOn(userRepository, 'findById').mockResolvedValue(null);

      await expect(
        service.uploadDocument('invalid', Buffer.from('test'), 'doc.pdf')
      ).rejects.toThrow();
    });
  });

  describe('uploadImage', () => {
    it('should upload an image', async () => {
      const buffer = Buffer.from('image data');
      const imageFile = { ...mockFile, category: 'IMAGE', mimeType: 'image/png' };

      vi.spyOn(storageService, 'validateFileSize').mockResolvedValue(true);
      vi.spyOn(storageService, 'uploadFile').mockResolvedValue(imageFile);

      const result = await service.uploadImage('user123', buffer, 'image.png');

      expect(result.category).toBe('IMAGE');
    });
  });

  describe('uploadCertificate', () => {
    it('should upload a certificate', async () => {
      const buffer = Buffer.from('cert data');
      const certFile = { ...mockFile, category: 'CERTIFICATE' };

      vi.spyOn(storageService, 'validateFileSize').mockResolvedValue(true);
      vi.spyOn(storageService, 'validateFileExtension').mockResolvedValue(true);
      vi.spyOn(storageService, 'uploadFile').mockResolvedValue(certFile);

      const result = await service.uploadCertificate('user123', buffer, 'cert.pdf');

      expect(result.category).toBe('CERTIFICATE');
    });
  });

  describe('uploadLearningAsset', () => {
    it('should upload a learning asset', async () => {
      const buffer = Buffer.from('asset data');
      const assetFile = { ...mockFile, category: 'LEARNING_ASSET' };

      vi.spyOn(storageService, 'validateFileSize').mockResolvedValue(true);
      vi.spyOn(storageService, 'uploadFile').mockResolvedValue(assetFile);

      const result = await service.uploadLearningAsset('user123', buffer, 'asset.mp4');

      expect(result.category).toBe('LEARNING_ASSET');
    });
  });

  describe('uploadReport', () => {
    it('should upload a report', async () => {
      const buffer = Buffer.from('report data');
      const reportFile = { ...mockFile, category: 'REPORT' };

      vi.spyOn(storageService, 'validateFileSize').mockResolvedValue(true);
      vi.spyOn(storageService, 'uploadFile').mockResolvedValue(reportFile);

      const result = await service.uploadReport('user123', buffer, 'report.pdf');

      expect(result.category).toBe('REPORT');
    });
  });

  describe('getFileById', () => {
    it('should get file by ID', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);

      const result = await service.getFileById('file123');

      expect(result.fileName).toBe('doc.pdf');
    });

    it('should throw error if file not found', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(null);

      await expect(service.getFileById('invalid')).rejects.toThrow();
    });
  });

  describe('getSignedUrl', () => {
    it('should generate signed URL', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);
      vi.spyOn(storageService, 'generateSignedUrl').mockResolvedValue('https://signed-url.com');

      const result = await service.getSignedUrl('file123');

      expect(result).toBe('https://signed-url.com');
    });
  });

  describe('deleteFile', () => {
    it('should delete file', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);
      vi.spyOn(storageService, 'deleteFile').mockResolvedValue(undefined);

      await expect(service.deleteFile('file123')).resolves.toBeUndefined();
    });
  });

  describe('listUserFiles', () => {
    it('should list user files', async () => {
      vi.spyOn(storageService, 'listUserFiles').mockResolvedValue({
        files: [mockFile],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      const result = await service.listUserFiles('user123', undefined, 1, 10);

      expect(result.files).toHaveLength(1);
    });
  });

  describe('getStatistics', () => {
    it('should get statistics', async () => {
      const stats = { total: 5, totalSize: 5120 };
      vi.spyOn(storageService, 'getStatistics').mockResolvedValue(stats);

      const result = await service.getStatistics('user123');

      expect(result.total).toBe(5);
    });
  });

  describe('makePublic', () => {
    it('should make file public', async () => {
      const publicFile = { ...mockFile, 'permissions.isPublic': true };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);
      vi.spyOn(repository, 'update').mockResolvedValue(publicFile);

      const result = await service.makePublic('file123');

      expect(result['permissions.isPublic']).toBe(true);
    });
  });

  describe('makePrivate', () => {
    it('should make file private', async () => {
      const privateFile = { ...mockFile, 'permissions.isPublic': false };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);
      vi.spyOn(repository, 'update').mockResolvedValue(privateFile);

      const result = await service.makePrivate('file123');

      expect(result['permissions.isPublic']).toBe(false);
    });
  });

  describe('shareWithUsers', () => {
    it('should share file with users', async () => {
      const sharedFile = { ...mockFile, 'permissions.visibleTo': ['user1', 'user2'] };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);
      vi.spyOn(repository, 'update').mockResolvedValue(sharedFile);

      const result = await service.shareWithUsers('file123', ['user1', 'user2']);

      expect(result['permissions.visibleTo']).toHaveLength(2);
    });
  });
});
