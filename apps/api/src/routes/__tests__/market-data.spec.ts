import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import MarketDataController from '../../controllers/market-data.controller.js';
import marketDataRoutes from '../market-data.routes.js';

vi.mock('../../controllers/market-data.controller.js');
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

describe('Market Data Routes', () => {
  let app: Express;
  let controller: any;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/market', marketDataRoutes);
    controller = new MarketDataController();
  });

  describe('GET /market/status', () => {
    it('should get market status', async () => {
      vi.spyOn(controller, 'getMarketStatus').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { isOpen: true } });
      });

      const response = await request(app).get('/market/status?exchange=NSE');
      expect(response.status).toBe(200);
    });
  });

  describe('GET /market/instruments', () => {
    it('should list instruments', async () => {
      vi.spyOn(controller, 'listInstruments').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { instruments: [] } });
      });

      const response = await request(app).get('/market/instruments');
      expect(response.status).toBe(200);
    });
  });

  describe('GET /market/gainers', () => {
    it('should get gainers', async () => {
      vi.spyOn(controller, 'getGainers').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { gainers: [] } });
      });

      const response = await request(app).get('/market/gainers?exchange=NSE');
      expect(response.status).toBe(200);
    });
  });

  describe('GET /market/losers', () => {
    it('should get losers', async () => {
      vi.spyOn(controller, 'getLosers').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { losers: [] } });
      });

      const response = await request(app).get('/market/losers?exchange=NSE');
      expect(response.status).toBe(200);
    });
  });

  describe('GET /market/price/:symbol/:exchange', () => {
    it('should get price', async () => {
      vi.spyOn(controller, 'getPrice').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { price: { ltp: 1500 } } });
      });

      const response = await request(app).get('/market/price/INFY/NSE');
      expect(response.status).toBe(200);
    });
  });

  describe('POST /market/sync/instruments', () => {
    it('should sync instruments', async () => {
      vi.spyOn(controller, 'syncInstruments').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { synced: 100 } });
      });

      const response = await request(app)
        .post('/market/sync/instruments')
        .send({ exchange: 'NSE', instruments: [] });

      expect(response.status).toBe(200);
    });
  });
});
