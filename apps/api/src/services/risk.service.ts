import { v4 as uuidv4 } from 'uuid';
import RiskAlertRepository from '../database/repositories/RiskAlertRepository.js';
import PortfolioRepository from '../database/repositories/PortfolioRepository.js';
import HoldingRepository from '../database/repositories/HoldingRepository.js';
import PositionRepository from '../database/repositories/PositionRepository.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('RiskService');

export default class RiskService {
  static async calculateRiskScore(portfolioId: string, tenantId: string): Promise<number> {
    try {
      const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const holdings = await HoldingRepository.findByPortfolioId(portfolioId, tenantId);
      const positions = await PositionRepository.findByClient(portfolio.clientId, tenantId);

      let riskScore = 0;

      const maxWeightage = holdings.length > 0 ? Math.max(...holdings.map(h => h.weightage)) : 0;
      if (maxWeightage > 50) riskScore += 40;
      else if (maxWeightage > 30) riskScore += 30;
      else if (maxWeightage > 20) riskScore += 20;
      else if (maxWeightage > 10) riskScore += 10;

      const volatility = portfolio.performanceMetrics?.volatility || 0;
      if (volatility > 30) riskScore += 35;
      else if (volatility > 20) riskScore += 25;
      else if (volatility > 10) riskScore += 15;

      const maxDrawdown = Math.abs(portfolio.performanceMetrics?.maxDrawdown || 0);
      if (maxDrawdown > 30) riskScore += 25;
      else if (maxDrawdown > 20) riskScore += 15;
      else if (maxDrawdown > 10) riskScore += 10;

      return Math.min(riskScore, 100);
    } catch (error) {
      logger.error('Failed to calculate risk score', error);
      throw error;
    }
  }

  static async getPositionExposure(clientId: string, tenantId: string): Promise<any> {
    try {
      const positions = await PositionRepository.findByClient(clientId, tenantId);
      const longExposure = positions
        .filter(p => p.netQuantity > 0)
        .reduce((sum, p) => sum + p.marketValue, 0);
      const shortExposure = positions
        .filter(p => p.netQuantity < 0)
        .reduce((sum, p) => sum + Math.abs(p.marketValue), 0);
      const netExposure = longExposure - shortExposure;

      return {
        longExposure,
        shortExposure,
        netExposure,
        longPositions: positions.filter(p => p.netQuantity > 0).length,
        shortPositions: positions.filter(p => p.netQuantity < 0).length,
      };
    } catch (error) {
      logger.error('Failed to get position exposure', error);
      throw error;
    }
  }

  static async getSectorExposure(clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await HoldingRepository.getSectorAllocation(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get sector exposure', error);
      throw error;
    }
  }

  static async getConcentrationRisk(portfolioId: string, tenantId: string): Promise<any> {
    try {
      const holdings = await HoldingRepository.findByPortfolioId(portfolioId, tenantId);

      if (holdings.length === 0) {
        return { concentration: 0, level: 'LOW' };
      }

      const maxWeightage = Math.max(...holdings.map(h => h.weightage));
      const herfindahlIndex = holdings.reduce((sum, h) => sum + Math.pow(h.weightage, 2), 0);

      let level = 'LOW';
      if (maxWeightage > 50) level = 'CRITICAL';
      else if (maxWeightage > 30) level = 'HIGH';
      else if (maxWeightage > 20) level = 'MEDIUM';

      return {
        maxHolding: maxWeightage,
        herfindahlIndex,
        level,
        concentration: herfindahlIndex / 100,
      };
    } catch (error) {
      logger.error('Failed to get concentration risk', error);
      throw error;
    }
  }

  static async getRiskSummary(portfolioId: string, tenantId: string): Promise<any> {
    try {
      const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const riskScore = await this.calculateRiskScore(portfolioId, tenantId);
      const exposure = await this.getPositionExposure(portfolio.clientId, tenantId);
      const sectorRisk = await this.getSectorExposure(portfolio.clientId, tenantId);
      const concentration = await this.getConcentrationRisk(portfolioId, tenantId);

      return {
        riskScore,
        level: riskScore > 70 ? 'HIGH' : riskScore > 50 ? 'MEDIUM' : 'LOW',
        exposure,
        sectorRisk,
        concentration,
        metrics: {
          sharpeRatio: portfolio.performanceMetrics?.sharpeRatio || 0,
          sortinoRatio: portfolio.performanceMetrics?.sortinoRatio || 0,
          beta: portfolio.performanceMetrics?.beta || 0,
          alpha: portfolio.performanceMetrics?.alpha || 0,
          maxDrawdown: portfolio.performanceMetrics?.maxDrawdown || 0,
          volatility: portfolio.performanceMetrics?.volatility || 0,
        },
      };
    } catch (error) {
      logger.error('Failed to get risk summary', error);
      throw error;
    }
  }

  static async checkConcentrationRisk(portfolioId: string, tenantId: string, threshold: number = 30): Promise<any[]> {
    try {
      const alerts: any[] = [];
      const holdings = await HoldingRepository.findByPortfolioId(portfolioId, tenantId);

      holdings.forEach(h => {
        if (h.weightage > threshold) {
          alerts.push({
            alertType: 'CONCENTRATION',
            severity: h.weightage > 50 ? 'CRITICAL' : h.weightage > 40 ? 'HIGH' : 'MEDIUM',
            message: `${h.symbol} concentration is ${h.weightage.toFixed(2)}%`,
            metric: h.symbol,
            currentValue: h.weightage,
            threshold,
          });
        }
      });

      return alerts;
    } catch (error) {
      logger.error('Failed to check concentration risk', error);
      throw error;
    }
  }

  static async checkVolatilityRisk(portfolioId: string, tenantId: string, threshold: number = 20): Promise<any[]> {
    try {
      const alerts: any[] = [];
      const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const volatility = portfolio.performanceMetrics?.volatility || 0;
      if (volatility > threshold) {
        alerts.push({
          alertType: 'VOLATILITY',
          severity: volatility > 30 ? 'HIGH' : 'MEDIUM',
          message: `Portfolio volatility is ${volatility.toFixed(2)}%`,
          metric: 'Volatility',
          currentValue: volatility,
          threshold,
        });
      }

      return alerts;
    } catch (error) {
      logger.error('Failed to check volatility risk', error);
      throw error;
    }
  }

  static async checkDrawdownRisk(portfolioId: string, tenantId: string, threshold: number = 15): Promise<any[]> {
    try {
      const alerts: any[] = [];
      const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const maxDrawdown = Math.abs(portfolio.performanceMetrics?.maxDrawdown || 0);
      if (maxDrawdown > threshold) {
        alerts.push({
          alertType: 'DRAWDOWN',
          severity: maxDrawdown > 30 ? 'CRITICAL' : maxDrawdown > 20 ? 'HIGH' : 'MEDIUM',
          message: `Maximum drawdown is ${maxDrawdown.toFixed(2)}%`,
          metric: 'Max Drawdown',
          currentValue: maxDrawdown,
          threshold,
        });
      }

      return alerts;
    } catch (error) {
      logger.error('Failed to check drawdown risk', error);
      throw error;
    }
  }

  static async createRiskAlert(clientId: string, tenantId: string, alertData: any): Promise<any> {
    try {
      return await RiskAlertRepository.create({
        _id: uuidv4(),
        clientId,
        alertType: alertData.alertType,
        severity: alertData.severity,
        message: alertData.message,
        metric: alertData.metric,
        currentValue: alertData.currentValue,
        threshold: alertData.threshold,
        isActive: true,
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to create risk alert', error);
      throw error;
    }
  }

  static async getRiskAlerts(clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await RiskAlertRepository.findActiveAlerts(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get risk alerts', error);
      throw error;
    }
  }

  static async getAlertSummary(clientId: string, tenantId: string): Promise<any> {
    try {
      return await RiskAlertRepository.getAlertSummary(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get alert summary', error);
      throw error;
    }
  }

  static async acknowledgeAlert(alertId: string, tenantId: string, userId: string): Promise<any> {
    try {
      return await RiskAlertRepository.acknowledgeAlert(alertId, tenantId, userId);
    } catch (error) {
      logger.error('Failed to acknowledge alert', error);
      throw error;
    }
  }

  static async getDiversificationScore(portfolioId: string, tenantId: string): Promise<number> {
    try {
      const holdings = await HoldingRepository.findByPortfolioId(portfolioId, tenantId);

      if (holdings.length === 0) return 0;
      if (holdings.length === 1) return 10;

      const herfindahlIndex = holdings.reduce((sum, h) => sum + Math.pow(h.weightage / 100, 2), 0);
      const maxDiversification = 1 / holdings.length;
      const diversificationScore = (herfindahlIndex / (1 / holdings.length)) * 100;

      return Math.max(0, Math.min(100, 100 - diversificationScore));
    } catch (error) {
      logger.error('Failed to get diversification score', error);
      throw error;
    }
  }
}
