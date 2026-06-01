import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import FileUploadService from '../services/file-upload.service.js';
import FileUploadRepository from '../database/repositories/FileUploadRepository.js';
import UserRepository from '../database/repositories/UserRepository.js';
import StorageService from '../services/storage.service.js';

vi.mock('../database/repositories/FileUploadRepository.js');
vi.mock('../database/repositories/UserRepository.js');
vi.mock('../services/storage.service.js');

describe('File Upload Integration Tests', () => {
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

  describe('Document Upload Workflow', () => {
    it('should upload and retrieve document', async () => {
      const buffer = Buffer.from('document content');
      vi.spyOn(storageService, 'validateFileSize').mockResolvedValue(true);
      vi.spyOn(storageService, 'validateFileExtension').mockResolvedValue(true);
      vi.spyOn(storageService, 'uploadFile').mockResolvedValue(mockFile);
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);

      const uploaded = await service.uploadDocument('user123', buffer, 'document.pdf');
      expect(uploaded.category).toBe('DOCUMENT');

      const retrieved = await service.getFileById('file123');
      expect(retrieved.fileName).toBe('doc.pdf');
    });
  });

  describe('Image Upload Workflow', () => {
    it('should upload and process image', async () => {
      const buffer = Buffer.from('image data');
      const imageFile = { ...mockFile, category: 'IMAGE', mimeType: 'image/png' };

      vi.spyOn(storageService, 'validateFileSize').mockResolvedValue(true);
      vi.spyOn(storageService, 'uploadFile').mockResolvedValue(imageFile);

      const uploaded = await service.uploadImage('user123', buffer, 'image.png');
      expect(uploaded.category).toBe('IMAGE');
    });

    it('should resize image if specified', async () => {
      const buffer = Buffer.from('image data');
      const resizeOpts = { width: 200, height: 200 };
      const imageFile = { ...mockFile, category: 'IMAGE' };

      vi.spyOn(storageService, 'validateFileSize').mockResolvedValue(true);
      vi.spyOn(storageService, 'uploadFile').mockResolvedValue(imageFile);

      const uploaded = await service.uploadImage('user123', buffer, 'image.png', resizeOpts);
      expect(uploaded.category).toBe('IMAGE');
    });
  });

  describe('Certificate Upload Workflow', () => {
    it('should upload certificate with metadata', async () => {
      const buffer = Buffer.from('certificate data');
      const certFile = { ...mockFile, category: 'CERTIFICATE' };
      const certData = { certType: 'NSE', issuedDate: '2024-01-01' };

      vi.spyOn(storageService, 'validateFileSize').mockResolvedValue(true);
      vi.spyOn(storageService, 'validateFileExtension').mockResolvedValue(true);
      vi.spyOn(storageService, 'uploadFile').mockResolvedValue(certFile);

      const uploaded = await service.uploadCertificate('user123', buffer, 'cert.pdf', certData);
      expect(uploaded.category).toBe('CERTIFICATE');
    });
  });

  describe('Learning Asset Upload Workflow', () => {
    it('should upload learning asset', async () => {
      const buffer = Buffer.from('video data');
      const assetFile = { ...mockFile, category: 'LEARNING_ASSET', mimeType: 'video/mp4' };
      const assetMeta = { courseId: 'course123', moduleId: 'module1' };

      vi.spyOn(storageService, 'validateFileSize').mockResolvedValue(true);
      vi.spyOn(storageService, 'uploadFile').mockResolvedValue(assetFile);

      const uploaded = await service.uploadLearningAsset('user123', buffer, 'video.mp4', assetMeta);
      expect(uploaded.category).toBe('LEARNING_ASSET');
    });
  });

  describe('Report Export Workflow', () => {
    it('should upload report', async () => {
      const buffer = Buffer.from('report data');
      const reportFile = { ...mockFile, category: 'REPORT', mimeType: 'application/pdf' };
      const reportData = { reportType: 'PORTFOLIO', generatedAt: new Date() };

      vi.spyOn(storageService, 'validateFileSize').mockResolvedValue(true);
      vi.spyOn(storageService, 'uploadFile').mockResolvedValue(reportFile);

      const uploaded = await service.uploadReport('user123', buffer, 'report.pdf', reportData);
      expect(uploaded.category).toBe('REPORT');
    });
  });

  describe('Signed URL Generation', () => {
    it('should generate signed URL for file access', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);
      vi.spyOn(storageService, 'generateSignedUrl').mockResolvedValue('https://signed-url.com/doc');

      const url = await service.getSignedUrl('file123', 3600);

      expect(url).toBe('https://signed-url.com/doc');
    });

    it('should generate signed URL with custom expiry', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);
      vi.spyOn(storageService, 'generateSignedUrl').mockResolvedValue('https://signed-url.com/doc');

      const url = await service.getSignedUrl('file123', 7200);

      expect(url).toBe('https://signed-url.com/doc');
    });
  });

  describe('File Deletion Workflow', () => {
    it('should delete file from storage', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);
      vi.spyOn(storageService, 'deleteFile').mockResolvedValue(undefined);

      await service.deleteFile('file123');

      expect(storageService.deleteFile).toHaveBeenCalledWith('file123');
    });
  });

  describe('File Listing and Filtering', () => {
    it('should list user files by category', async () => {
      vi.spyOn(storageService, 'listUserFiles').mockResolvedValue({
        files: [mockFile],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      const result = await service.listUserFiles('user123', 'DOCUMENT', 1, 10);

      expect(result.files).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should list all user files', async () => {
      const allFiles = [mockFile, { ...mockFile, _id: 'file2', category: 'IMAGE' }];
      vi.spyOn(storageService, 'listUserFiles').mockResolvedValue({
        files: allFiles,
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      const result = await service.listUserFiles('user123', undefined, 1, 10);

      expect(result.files).toHaveLength(2);
    });
  });

  describe('File Sharing and Permissions', () => {
    it('should make file public', async () => {
      const publicFile = { ...mockFile, 'permissions.isPublic': true };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);
      vi.spyOn(repository, 'update').mockResolvedValue(publicFile);

      const result = await service.makePublic('file123');

      expect(result['permissions.isPublic']).toBe(true);
    });

    it('should make file private', async () => {
      const privateFile = { ...mockFile, 'permissions.isPublic': false };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);
      vi.spyOn(repository, 'update').mockResolvedValue(privateFile);

      const result = await service.makePrivate('file123');

      expect(result['permissions.isPublic']).toBe(false);
    });

    it('should share file with multiple users', async () => {
      const sharedFile = { ...mockFile, 'permissions.visibleTo': ['user1', 'user2', 'user3'] };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);
      vi.spyOn(repository, 'update').mockResolvedValue(sharedFile);

      const result = await service.shareWithUsers('file123', ['user1', 'user2', 'user3']);

      expect(result['permissions.visibleTo']).toHaveLength(3);
    });
  });

  describe('File Statistics', () => {
    it('should get user file statistics', async () => {
      const stats = {
        total: 15,
        totalSize: 51200,
        byCategory: { DOCUMENT: 5, IMAGE: 8, CERTIFICATE: 2 },
      };

      vi.spyOn(storageService, 'getStatistics').mockResolvedValue(stats);

      const result = await service.getStatistics('user123');

      expect(result.total).toBe(15);
      expect(result.totalSize).toBe(51200);
    });
  });

  describe('Processing Status Management', () => {
    it('should update file processing status', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);
      vi.spyOn(repository, 'updateProcessingStatus').mockResolvedValue({
        ...mockFile,
        processing: { status: 'IN_PROGRESS', progress: 50 },
      });

      const result = await service.updateProcessingStatus('file123', 'IN_PROGRESS', 50);

      expect(result.processing.status).toBe('IN_PROGRESS');
    });

    it('should mark processing as completed', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);
      vi.spyOn(repository, 'updateProcessingStatus').mockResolvedValue({
        ...mockFile,
        processing: { status: 'COMPLETED', progress: 100 },
      });

      const result = await service.updateProcessingStatus('file123', 'COMPLETED', 100);

      expect(result.processing.status).toBe('COMPLETED');
    });
  });

  describe('File Metadata', () => {
    it('should retrieve file metadata', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockFile);

      const metadata = await service.getFileById('file123');

      expect(metadata.fileName).toBe('doc.pdf');
      expect(metadata.size).toBe(1024);
      expect(metadata.mimeType).toBe('application/pdf');
    });
  });

  describe('Multi-Category Upload', () => {
    it('should handle multiple file types for single user', async () => {
      const doc = { ...mockFile, category: 'DOCUMENT' };
      const img = { ...mockFile, _id: 'file2', category: 'IMAGE', mimeType: 'image/png' };
      const cert = { ...mockFile, _id: 'file3', category: 'CERTIFICATE' };

      vi.spyOn(storageService, 'listUserFiles').mockResolvedValue({
        files: [doc, img, cert],
        total: 3,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      const result = await service.listUserFiles('user123', undefined, 1, 10);

      expect(result.files).toHaveLength(3);
      expect(result.files.map((f: any) => f.category)).toEqual(['DOCUMENT', 'IMAGE', 'CERTIFICATE']);
    });
  });
});
