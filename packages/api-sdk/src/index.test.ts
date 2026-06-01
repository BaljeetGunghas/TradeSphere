import { describe, it, expect } from 'vitest';
import { TradeSphere, TradeSphereClient } from './index';
import { AuthModule } from './modules/auth';
import { TradingModule } from './modules/trading';
import { PortfolioModule } from './modules/portfolio';
import { MarketModule } from './modules/market';
import { AnalyticsModule } from './modules/analytics';
import { ReportingModule } from './modules/reporting';
import { CompetitionModule } from './modules/competition';
import { LearningModule } from './modules/learning';
import { RealTimeModule } from './modules/real-time';

describe('TradeSphere SDK', () => {
  const tradeSphere = new TradeSphere({
    baseURL: 'http://localhost:3000',
  });

  it('should initialize SDK with all modules', () => {
    expect(tradeSphere).toBeDefined();
    expect(tradeSphere.auth).toBeInstanceOf(AuthModule);
    expect(tradeSphere.trading).toBeInstanceOf(TradingModule);
    expect(tradeSphere.portfolio).toBeInstanceOf(PortfolioModule);
    expect(tradeSphere.market).toBeInstanceOf(MarketModule);
    expect(tradeSphere.analytics).toBeInstanceOf(AnalyticsModule);
    expect(tradeSphere.reporting).toBeInstanceOf(ReportingModule);
    expect(tradeSphere.competition).toBeInstanceOf(CompetitionModule);
    expect(tradeSphere.learning).toBeInstanceOf(LearningModule);
    expect(tradeSphere.realTime).toBeInstanceOf(RealTimeModule);
  });

  it('should provide access to client', () => {
    const client = tradeSphere.getClient();
    expect(client).toBeInstanceOf(TradeSphereClient);
  });

  it('should initialize client with default config', () => {
    const client = tradeSphere.getClient();
    expect(client.getAxiosInstance()).toBeDefined();
  });

  it('all modules should have correct client', () => {
    const client = tradeSphere.getClient();
    expect(tradeSphere.auth['client']).toBe(client);
    expect(tradeSphere.trading['client']).toBe(client);
    expect(tradeSphere.portfolio['client']).toBe(client);
  });
});

describe('Module Exports', () => {
  it('should export all auth types', () => {
    expect(AuthModule).toBeDefined();
  });

  it('should export all trading types', () => {
    expect(TradingModule).toBeDefined();
  });

  it('should export all portfolio types', () => {
    expect(PortfolioModule).toBeDefined();
  });

  it('should export all market types', () => {
    expect(MarketModule).toBeDefined();
  });

  it('should export all analytics types', () => {
    expect(AnalyticsModule).toBeDefined();
  });

  it('should export all reporting types', () => {
    expect(ReportingModule).toBeDefined();
  });

  it('should export all competition types', () => {
    expect(CompetitionModule).toBeDefined();
  });

  it('should export all learning types', () => {
    expect(LearningModule).toBeDefined();
  });

  it('should export all real-time types', () => {
    expect(RealTimeModule).toBeDefined();
  });
});
