import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import NotificationController from '../../controllers/notification.controller.js';
import notificationRoutes from '../notification.routes.js';

vi.mock('../../controllers/notification.controller.js');
vi.mock('../../middleware/auth.middleware.js', () => ({
  authMiddleware: (req: any, res: any, next: any) => {
    req.user = { id: 'user123', role: 'ADMIN' };
    next();
  },
  requireRole: () => (req: any, res: any, next: any) => next(),
}));
vi.mock('../../middleware/rbac.middleware.js', () => ({
  requirePermission: () => (req: any, res: any, next: any) => next(),
}));

describe('Notification Routes', () => {
  let app: Express;
  let controller: any;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/notifications', notificationRoutes);

    controller = new NotificationController();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /notifications', () => {
    it('should create notification', async () => {
      const mockNotif = { _id: 'notif123', type: 'TRADE', title: 'Trade' };
      vi.spyOn(controller, 'createNotification').mockImplementation((req: any, res: any) => {
        res.status(201).json({ success: true, data: { notification: mockNotif } });
      });

      const response = await request(app).post('/notifications').send({
        userId: 'user123',
        type: 'TRADE',
        title: 'Trade Executed',
        message: 'Trade message',
        channels: ['IN_APP'],
      });

      expect(response.status).toBe(201);
    });
  });

  describe('GET /notifications', () => {
    it('should list notifications', async () => {
      vi.spyOn(controller, 'listNotifications').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { notifications: [] } });
      });

      const response = await request(app).get('/notifications');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /notifications/:id', () => {
    it('should get notification by ID', async () => {
      const mockNotif = { _id: 'notif123' };
      vi.spyOn(controller, 'getNotification').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { notification: mockNotif } });
      });

      const response = await request(app).get('/notifications/notif123');

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /notifications/:id/read', () => {
    it('should mark as read', async () => {
      const updated = { _id: 'notif123', status: 'READ' };
      vi.spyOn(controller, 'markAsRead').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { notification: updated } });
      });

      const response = await request(app).patch('/notifications/notif123/read');

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /notifications/read-all', () => {
    it('should mark all as read', async () => {
      vi.spyOn(controller, 'markAllAsRead').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: {} });
      });

      const response = await request(app).patch('/notifications/read-all');

      expect(response.status).toBe(200);
    });
  });

  describe('DELETE /notifications/:id', () => {
    it('should delete notification', async () => {
      vi.spyOn(controller, 'deleteNotification').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: {} });
      });

      const response = await request(app).delete('/notifications/notif123');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /notifications/count/unread', () => {
    it('should get unread count', async () => {
      vi.spyOn(controller, 'getUnreadCount').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { count: 5 } });
      });

      const response = await request(app).get('/notifications/count/unread');

      expect(response.status).toBe(200);
    });
  });
});
