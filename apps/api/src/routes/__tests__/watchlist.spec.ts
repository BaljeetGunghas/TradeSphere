import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import WatchlistController from '../../controllers/watchlist.controller.js';
import watchlistRoutes from '../watchlist.routes.js';

vi.mock('../../controllers/watchlist.controller.js');
vi.mock('../../middleware/auth.middleware.js', () => ({
  authMiddleware: (req: any, res: any, next: any) => {
    req.user = { id: 'user1', role: 'CLIENT' };
    req.tenantId = 'tenant1';
    next();
  },
  requireRole: () => (req: any, res: any, next: any) => next(),
}));
vi.mock('../../middleware/rbac.middleware.js', () => ({
  requirePermission: () => (req: any, res: any, next: any) => next(),
}));
vi.mock('../../middleware/rate-limit.middleware.js', () => ({
  rateLimit: () => (req: any, res: any, next: any) => next(),
}));
vi.mock('../../middleware/validation.middleware.js', () => ({
  validateRequest: () => (req: any, res: any, next: any) => next(),
}));

describe('Watchlist Routes', () => {
  let app: Express;
  let controller: any;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/watchlists', watchlistRoutes);
    controller = new WatchlistController();
  });

  describe('POST /watchlists', () => {
    it('should create watchlist', async () => {
      vi.spyOn(controller, 'createWatchlist').mockImplementation((req: any, res: any) => {
        res.status(201).json({ success: true, data: { _id: 'w1', name: 'Test' } });
      });

      const response = await request(app)
        .post('/watchlists')
        .send({ name: 'Test Watchlist' });

      expect(response.status).toBe(201);
    });
  });

  describe('GET /watchlists', () => {
    it('should list watchlists', async () => {
      vi.spyOn(controller, 'listWatchlists').mockImplementation((req: any, res: any) => {
        res.json({ success: true, data: [], total: 0 });
      });

      const response = await request(app).get('/watchlists');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /watchlists/:id', () => {
    it('should get watchlist', async () => {
      vi.spyOn(controller, 'getWatchlist').mockImplementation((req: any, res: any) => {
        res.json({ success: true, data: { _id: 'w1', name: 'Test' } });
      });

      const response = await request(app).get('/watchlists/w1');

      expect(response.status).toBe(200);
    });
  });

  describe('PUT /watchlists/:id', () => {
    it('should update watchlist', async () => {
      vi.spyOn(controller, 'updateWatchlist').mockImplementation((req: any, res: any) => {
        res.json({ success: true, data: { _id: 'w1', name: 'Updated' } });
      });

      const response = await request(app)
        .put('/watchlists/w1')
        .send({ name: 'Updated' });

      expect(response.status).toBe(200);
    });
  });

  describe('DELETE /watchlists/:id', () => {
    it('should delete watchlist', async () => {
      vi.spyOn(controller, 'deleteWatchlist').mockImplementation((req: any, res: any) => {
        res.json({ success: true, message: 'Deleted' });
      });

      const response = await request(app).delete('/watchlists/w1');

      expect(response.status).toBe(200);
    });
  });

  describe('POST /watchlists/:id/clone', () => {
    it('should clone watchlist', async () => {
      vi.spyOn(controller, 'cloneWatchlist').mockImplementation((req: any, res: any) => {
        res.status(201).json({ success: true, data: { _id: 'w2', name: 'Clone' } });
      });

      const response = await request(app)
        .post('/watchlists/w1/clone')
        .send({ name: 'Clone' });

      expect(response.status).toBe(201);
    });
  });

  describe('POST /watchlists/:id/items', () => {
    it('should add item', async () => {
      vi.spyOn(controller, 'addItem').mockImplementation((req: any, res: any) => {
        res.status(201).json({ success: true, data: { _id: 'i1' } });
      });

      const response = await request(app)
        .post('/watchlists/w1/items')
        .send({ symbol: 'INFY', exchange: 'NSE', instrumentId: 'inst1' });

      expect(response.status).toBe(201);
    });
  });

  describe('DELETE /watchlists/:id/items/:itemId', () => {
    it('should remove item', async () => {
      vi.spyOn(controller, 'removeItem').mockImplementation((req: any, res: any) => {
        res.json({ success: true, message: 'Removed' });
      });

      const response = await request(app).delete('/watchlists/w1/items/i1');

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /watchlists/:id/items/reorder', () => {
    it('should reorder items', async () => {
      vi.spyOn(controller, 'reorderItems').mockImplementation((req: any, res: any) => {
        res.json({ success: true, message: 'Reordered' });
      });

      const response = await request(app)
        .patch('/watchlists/w1/items/reorder')
        .send({ items: [{ id: 'i1', displayOrder: 1 }] });

      expect(response.status).toBe(200);
    });
  });

  describe('POST /watchlists/:id/share', () => {
    it('should share watchlist', async () => {
      vi.spyOn(controller, 'shareWatchlist').mockImplementation((req: any, res: any) => {
        res.status(201).json({ success: true, data: { _id: 's1' } });
      });

      const response = await request(app)
        .post('/watchlists/w1/share')
        .send({ userId: 'u1', userType: 'CLIENT', permissions: ['VIEW'] });

      expect(response.status).toBe(201);
    });
  });

  describe('DELETE /watchlists/:id/share/:shareId', () => {
    it('should revoke access', async () => {
      vi.spyOn(controller, 'revokeAccess').mockImplementation((req: any, res: any) => {
        res.json({ success: true, message: 'Revoked' });
      });

      const response = await request(app).delete('/watchlists/w1/share/s1');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /watchlists/:id/statistics', () => {
    it('should get statistics', async () => {
      vi.spyOn(controller, 'getStatistics').mockImplementation((req: any, res: any) => {
        res.json({ success: true, data: { totalItems: 1 } });
      });

      const response = await request(app).get('/watchlists/w1/statistics');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /watchlists/:id/export', () => {
    it('should export watchlist', async () => {
      vi.spyOn(controller, 'exportWatchlist').mockImplementation((req: any, res: any) => {
        res.json({ success: true, data: { items: [] } });
      });

      const response = await request(app).get('/watchlists/w1/export');

      expect(response.status).toBe(200);
    });
  });

  describe('POST /watchlists/import/data', () => {
    it('should import watchlist', async () => {
      vi.spyOn(controller, 'importWatchlist').mockImplementation((req: any, res: any) => {
        res.status(201).json({ success: true, data: { _id: 'w2' } });
      });

      const response = await request(app)
        .post('/watchlists/import/data')
        .send({ name: 'Imported', data: {} });

      expect(response.status).toBe(201);
    });
  });
});
