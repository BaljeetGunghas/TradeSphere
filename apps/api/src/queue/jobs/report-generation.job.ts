import { Job } from 'bullmq';
import { createLogger } from '../../utils/logger.js';
import GeneratedReportRepository from '../../database/repositories/GeneratedReportRepository.js';
import ReportJobRepository from '../../database/repositories/ReportJobRepository.js';
import PortfolioRepository from '../../database/repositories/PortfolioRepository.js';
import HoldingRepository from '../../database/repositories/HoldingRepository.js';

const logger = createLogger('ReportGenerationJob');

export interface ReportGenerationData {
  jobId: string;
  reportId: string;
  templateId: string;
  reportType: string;
  exportFormat: string;
  tenantId: string;
  generatedBy: string;
  generatedFor?: string;
  filters?: Record<string, any>;
  scheduleId?: string;
  recipients?: string[];
  deliveryMethod?: string;
}

export async function reportGenerationProcessor(job: Job<ReportGenerationData>): Promise<any> {
  try {
    const { jobId, reportId, reportType, exportFormat, tenantId, generatedBy, filters } = job.data;

    logger.info(`Processing report generation job: ${jobId}`, {
      reportId,
      reportType,
      exportFormat,
    });

    await ReportJobRepository.updateStatus(jobId, tenantId, 'PROCESSING');
    await job.updateProgress(10);

    let reportData = {};
    await job.updateProgress(20);

    switch (reportType) {
      case 'PORTFOLIO':
        reportData = await generatePortfolioReport(tenantId, filters, job);
        break;
      case 'PERFORMANCE':
        reportData = await generatePerformanceReport(tenantId, filters, job);
        break;
      case 'PNL':
        reportData = await generatePnLReport(tenantId, filters, job);
        break;
      case 'RISK':
        reportData = await generateRiskReport(tenantId, filters, job);
        break;
      default:
        reportData = { type: reportType, message: 'Custom report type' };
    }

    await job.updateProgress(70);

    const generatedReport = await generateReportFile(
      reportData,
      exportFormat,
      reportType
    );

    await job.updateProgress(85);

    await GeneratedReportRepository.update(reportId, tenantId, {
      status: 'COMPLETED',
      fileSize: Buffer.byteLength(JSON.stringify(generatedReport)),
      storageUrl: `s3://tradesphere-reports/${reportId}.${exportFormat.toLowerCase()}`,
      metadata: {
        ...reportData,
        generatedAt: new Date().toISOString(),
      },
    });

    await job.updateProgress(95);

    await ReportJobRepository.updateStatus(jobId, tenantId, 'COMPLETED', {
      fileSize: Buffer.byteLength(JSON.stringify(generatedReport)),
      storageUrl: `s3://tradesphere-reports/${reportId}.${exportFormat.toLowerCase()}`,
    });

    await job.updateProgress(100);

    logger.info(`Report generation completed: ${jobId}`, {
      reportId,
      fileSize: Buffer.byteLength(JSON.stringify(generatedReport)),
    });

    return {
      success: true,
      reportId,
      fileSize: Buffer.byteLength(JSON.stringify(generatedReport)),
      storageUrl: `s3://tradesphere-reports/${reportId}.${exportFormat.toLowerCase()}`,
    };
  } catch (error) {
    logger.error(`Report generation failed: ${job.data.jobId}`, error);

    const { jobId, reportId, tenantId } = job.data;

    await ReportJobRepository.updateStatus(jobId, tenantId, 'FAILED', {
      errorMessage: (error as any).message,
      errorStack: (error as any).stack,
    });

    await GeneratedReportRepository.update(reportId, tenantId, {
      status: 'FAILED',
      errorMessage: (error as any).message,
    });

    throw error;
  }
}

async function generatePortfolioReport(
  tenantId: string,
  filters: Record<string, any> | undefined,
  job: Job
): Promise<any> {
  try {
    const portfolioId = filters?.portfolioId;
    const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);

    if (!portfolio) {
      throw new Error('Portfolio not found');
    }

    const holdings = await HoldingRepository.findByPortfolio(portfolioId, tenantId);

    await job.updateProgress(40);

    return {
      portfolioId,
      totalCapital: portfolio.totalCapital,
      availableCapital: portfolio.availableCapital,
      marketValue: portfolio.marketValue,
      pnl: portfolio.totalPnL,
      holdings: holdings.map(h => ({
        symbol: h.symbol,
        exchange: h.exchange,
        quantity: h.quantity,
        marketValue: h.marketValue,
        pnl: h.unrealizedPnL,
      })),
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    logger.error('Error generating portfolio report', error);
    throw error;
  }
}

async function generatePerformanceReport(
  tenantId: string,
  filters: Record<string, any> | undefined,
  job: Job
): Promise<any> {
  try {
    const portfolioId = filters?.portfolioId;
    const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);

    if (!portfolio) {
      throw new Error('Portfolio not found');
    }

    await job.updateProgress(40);

    return {
      portfolioId,
      totalReturn: portfolio.portfolioReturn || 0,
      dayReturn: portfolio.dayPnL || 0,
      weekReturn: portfolio.totalPnL || 0,
      monthReturn: portfolio.totalPnL || 0,
      xirr: portfolio.xirr || 0,
      cagr: portfolio.cagr || 0,
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    logger.error('Error generating performance report', error);
    throw error;
  }
}

async function generatePnLReport(
  tenantId: string,
  filters: Record<string, any> | undefined,
  job: Job
): Promise<any> {
  try {
    const portfolioId = filters?.portfolioId;
    const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);

    if (!portfolio) {
      throw new Error('Portfolio not found');
    }

    await job.updateProgress(40);

    return {
      portfolioId,
      realizedPnL: portfolio.realizedPnL || 0,
      unrealizedPnL: portfolio.unrealizedPnL || 0,
      dayPnL: portfolio.dayPnL || 0,
      totalPnL: portfolio.totalPnL || 0,
      totalPnLPercent: portfolio.totalPnLPercent || 0,
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    logger.error('Error generating PnL report', error);
    throw error;
  }
}

async function generateRiskReport(
  tenantId: string,
  filters: Record<string, any> | undefined,
  job: Job
): Promise<any> {
  try {
    const portfolioId = filters?.portfolioId;
    const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);

    if (!portfolio) {
      throw new Error('Portfolio not found');
    }

    await job.updateProgress(40);

    return {
      portfolioId,
      riskScore: portfolio.riskScore || 0,
      volatility: 0,
      drawdown: 0,
      sharpeRatio: 0,
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    logger.error('Error generating risk report', error);
    throw error;
  }
}

async function generateReportFile(
  data: any,
  format: string,
  reportType: string
): Promise<any> {
  switch (format) {
    case 'JSON':
      return JSON.stringify(data);
    case 'CSV':
      return convertToCSV(data);
    case 'XLSX':
      return convertToXLSX(data);
    case 'PDF':
      return convertToPDF(data);
    default:
      return JSON.stringify(data);
  }
}

function convertToCSV(data: any): string {
  if (Array.isArray(data)) {
    const headers = Object.keys(data[0]);
    const rows = data.map(item => Object.values(item).join(','));
    return [headers.join(','), ...rows].join('\n');
  }
  return JSON.stringify(data);
}

function convertToXLSX(data: any): string {
  return JSON.stringify(data);
}

function convertToPDF(data: any): string {
  return JSON.stringify(data);
}
