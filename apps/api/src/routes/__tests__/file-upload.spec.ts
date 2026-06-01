import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import FileUploadController from '../../controllers/file-upload.controller.js';
import fileUploadRoutes from '../file-upload.routes.js';

vi.mock('../../controllers/file-upload.controller.js');
vi.mock('../../middleware/auth.middleware.js', () => ({
  authMiddleware: (req: any, res: any, next: any) => {
    req.user = { id: 'user123', role: 'CLIENT' };
    next();
  },
  requireRole: () => (req: any, res: any, next: any) => next(),
}));
vi.mock('../../middleware/rbac.middleware.js', () => ({
  requirePermission: () => (req: any, res: any, next: any) => next(),
}));

describe('File Upload Routes', () => {
  let app: Express;
  let controller: any;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/uploads', fileUploadRoutes);

    controller = new FileUploadController();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /uploads/:id', () => {
    it('should get file', async () => {
      const mockFile = { _id: 'file123', fileName: 'doc.pdf' };
      vi.spyOn(controller, 'getFile').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { file: mockFile } });
      });

      const response = await request(app).get('/uploads/file123');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /uploads/:id/signed-url', () => {
    it('should get signed URL', async () => {
      vi.spyOn(controller, 'getSignedUrl').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { signedUrl: 'https://signed.url' } });
      });

      const response = await request(app).get('/uploads/file123/signed-url');

      expect(response.status).toBe(200);
    });
  });

  describe('DELETE /uploads/:id', () => {
    it('should delete file', async () => {
      vi.spyOn(controller, 'deleteFile').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: {} });
      });

      const response = await request(app).delete('/uploads/file123');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /uploads/list/all', () => {
    it('should list user files', async () => {
      vi.spyOn(controller, 'listUserFiles').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { files: [] } });
      });

      const response = await request(app).get('/uploads/list/all');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /uploads/statistics/summary', () => {
    it('should get statistics', async () => {
      vi.spyOn(controller, 'getStatistics').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { statistics: { total: 5 } } });
      });

      const response = await request(app).get('/uploads/statistics/summary');

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /uploads/:id/public', () => {
    it('should make file public', async () => {
      const file = { _id: 'file123', 'permissions.isPublic': true };
      vi.spyOn(controller, 'makePublic').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { file } });
      });

      const response = await request(app).patch('/uploads/file123/public');

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /uploads/:id/private', () => {
    it('should make file private', async () => {
      const file = { _id: 'file123', 'permissions.isPublic': false };
      vi.spyOn(controller, 'makePrivate').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { file } });
      });

      const response = await request(app).patch('/uploads/file123/private');

      expect(response.status).toBe(200);
    });
  });

  describe('POST /uploads/:id/share', () => {
    it('should share file with users', async () => {
      vi.spyOn(controller, 'shareWithUsers').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: {} });
      });

      const response = await request(app)
        .post('/uploads/file123/share')
        .send({ userIds: ['user1', 'user2'] });

      expect(response.status).toBe(200);
    });
  });
});
