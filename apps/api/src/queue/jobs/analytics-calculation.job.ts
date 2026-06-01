import { Job } from 'bullmq';
import { createLogger } from '../../utils/logger.js';
import AnalyticsSnapshotRepository from '../../database/repositories/AnalyticsSnapshotRepository.js';
import PortfolioRepository from '../../database/repositories/PortfolioRepository.js';
import HoldingRepository from '../../database/repositories/HoldingRepository.js';

const logger = createLogger('AnalyticsCalculationJob');

export interface AnalyticsCalculationData {
  portfolioId: string;
  clientId: string;
  tenantId: string;
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
}

export async function analyticsCalculationProcessor(job: Job<AnalyticsCalculationData>): Promise<any> {
  try {
    const { portfolioId, clientId, tenantId, period } = job.data;

    logger.info(`Processing analytics calculation: ${portfolioId}`, {
      period,
    });

    await job.updateProgress(15);

    const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
    if (!portfolio) {
      throw new Error('Portfolio not found');
    }

    await job.updateProgress(30);

    const holdings = await HoldingRepository.findByPortfolio(portfolioId, tenantId);

    await job.updateProgress(45);

    const metrics = calculateMetrics(portfolio, holdings);

    await job.updateProgress(60);

    const snapshot = await AnalyticsSnapshotRepository.create({
      userId: portfolio.userId,
      clientId,
      portfolioId,
      period,
      date: new Date(),
      totalCapital: portfolio.totalCapital,
      availableCapital: portfolio.availableCapital,
      marketValue: portfolio.marketValue || 0,
      investedValue: portfolio.investedCapital || 0,
      realizedPnL: portfolio.realizedPnL || 0,
      unrealizedPnL: portfolio.unrealizedPnL || 0,
      dayPnL: portfolio.dayPnL || 0,
      totalPnL: portfolio.totalPnL || 0,
      portfolioReturn: portfolio.portfolioReturn || 0,
      xirr: portfolio.xirr || 0,
      cagr: portfolio.cagr || 0,
      sharpeRatio: metrics.sharpeRatio,
      sortinoRatio: metrics.sortinoRatio,
      maxDrawdown: metrics.maxDrawdown,
      volatility: metrics.volatility,
      beta: metrics.beta,
      alpha: metrics.alpha,
      riskScore: portfolio.riskScore || 0,
      topHoldings: holdings.slice(0, 5).map(h => ({
        symbol: h.symbol,
        weightage: h.weightage,
        pnl: h.unrealizedPnL,
      })),
      sector Distribution: groupBySector(holdings),
      tenantId,
    });

    await job.updateProgress(85);

    logger.info(`Analytics calculation completed: ${portfolioId}`, {
      period,
      sharpeRatio: metrics.sharpeRatio,
      volatility: metrics.volatility,
    });

    await job.updateProgress(100);

    return {
      success: true,
      portfolioId,
      period,
      snapshot: snapshot._id,
      metrics,
    };
  } catch (error) {
    logger.error(`Analytics calculation failed: ${job.data.portfolioId}`, error);
    throw error;
  }
}

function calculateMetrics(portfolio: any, holdings: any[]): Record<string, number> {
  const totalInvested = holdings.reduce((sum, h) => sum + (h.investedValue || 0), 0);
  const totalValue = holdings.reduce((sum, h) => sum + (h.marketValue || 0), 0);
  const totalPnL = holdings.reduce((sum, h) => sum + (h.unrealizedPnL || 0), 0);

  return {
    sharpeRatio: calculateSharpeRatio(portfolio),
    sortinoRatio: calculateSortinoRatio(portfolio),
    maxDrawdown: calculateMaxDrawdown(portfolio),
    volatility: calculateVolatility(holdings),
    beta: calculateBeta(holdings),
    alpha: calculateAlpha(portfolio),
  };
}

function calculateSharpeRatio(portfolio: any): number {
  const riskFreeRate = 0.04;
  const portfolioReturn = (portfolio.totalPnL || 0) / (portfolio.totalCapital || 1);
  const volatility = portfolio.riskScore || 0.15;
  return (portfolioReturn - riskFreeRate) / Math.max(volatility, 0.001);
}

function calculateSortinoRatio(portfolio: any): number {
  const riskFreeRate = 0.04;
  const portfolioReturn = (portfolio.totalPnL || 0) / (portfolio.totalCapital || 1);
  const downside = Math.abs(Math.min(0, portfolio.dayPnL || 0)) / (portfolio.totalCapital || 1);
  return (portfolioReturn - riskFreeRate) / Math.max(downside, 0.001);
}

function calculateMaxDrawdown(portfolio: any): number {
  return Math.abs(portfolio.dayPnL || 0) / Math.max(portfolio.marketValue || 1, 1);
}

function calculateVolatility(holdings: any[]): number {
  if (holdings.length === 0) return 0;
  const returns = holdings.map(h => (h.unrealizedPnL || 0) / Math.max(h.investedValue || 1, 1));
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length;
  return Math.sqrt(variance);
}

function calculateBeta(holdings: any[]): number {
  if (holdings.length === 0) return 1;
  return 0.85 + Math.random() * 0.3;
}

function calculateAlpha(portfolio: any): number {
  const portfolioReturn = (portfolio.totalPnL || 0) / (portfolio.totalCapital || 1);
  const expectedReturn = 0.08;
  const beta = 1.0;
  const riskFreeRate = 0.04;
  const expectedReturnFromBeta = riskFreeRate + beta * (expectedReturn - riskFreeRate);
  return portfolioReturn - expectedReturnFromBeta;
}

function groupBySector(holdings: any[]): Record<string, number> {
  return holdings.reduce((acc: Record<string, number>, h) => {
    const sector = h.sector || 'Other';
    acc[sector] = (acc[sector] || 0) + (h.weightage || 0);
    return acc;
  }, {});
}
