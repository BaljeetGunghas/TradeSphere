import { createLogger } from '../utils/logger.js';
import { v4 as uuidv4 } from 'uuid';
import AuditLogRepository from '../database/repositories/AuditLogRepository.js';
import CompliancePolicyRepository from '../database/repositories/CompliancePolicyRepository.js';
import ComplianceViolationRepository from '../database/repositories/ComplianceViolationRepository.js';
import DataRetentionPolicyRepository from '../database/repositories/DataRetentionPolicyRepository.js';

const logger = createLogger('ComplianceService');

export default class ComplianceService {
  static async checkCompliance(
    userId: string,
    action: string,
    resourceType: string,
    userRole: string,
    tenantId: string
  ): Promise<{ compliant: boolean; violations: string[] }> {
    try {
      const violations: string[] = [];
      const policies = await CompliancePolicyRepository.findApplicableTo(resourceType, userRole, tenantId);

      for (const policy of policies) {
        for (const rule of policy.rules || []) {
          if (!rule.enabled) continue;

          const ruleMatches = this.evaluateRule(rule.condition, {
            userId,
            action,
            resourceType,
            userRole,
          });

          if (ruleMatches) {
            if (rule.action === 'DENY') {
              violations.push(`Policy violation: ${rule.ruleName}`);
            } else if (rule.action === 'REQUIRE_APPROVAL') {
              violations.push(`Action requires approval: ${rule.ruleName}`);
            }
          }
        }
      }

      if (violations.length > 0) {
        await this.recordViolation(
          policies[0]._id,
          policies[0].name,
          userId,
          resourceType,
          tenantId,
          violations
        );
      }

      return {
        compliant: violations.length === 0,
        violations,
      };
    } catch (error) {
      logger.error('Failed to check compliance', error);
      throw error;
    }
  }

  static async recordViolation(
    policyId: string,
    policyName: string,
    userId: string,
    resourceType: string,
    tenantId: string,
    details: string[]
  ): Promise<void> {
    try {
      await ComplianceViolationRepository.create({
        _id: uuidv4(),
        policyId,
        policyName,
        violationType: 'POLICY_VIOLATION',
        userId,
        resourceType,
        resourceId: userId,
        violationDetails: { details },
        severity: 'HIGH',
        status: 'OPEN',
        detectedAt: new Date(),
        riskScore: 75,
        tenantId,
      });

      logger.warn(`Compliance violation recorded for user ${userId}`, {
        policyId,
        resourceType,
      });
    } catch (error) {
      logger.error('Failed to record violation', error);
    }
  }

  static async validateDataRetention(
    resourceType: string,
    tenantId: string
  ): Promise<{ valid: boolean; retentionDays: number }> {
    try {
      const policy = await DataRetentionPolicyRepository.findByResourceType(resourceType, tenantId);

      if (!policy) {
        return { valid: true, retentionDays: 365 };
      }

      return { valid: policy.status === 'ACTIVE', retentionDays: policy.retentionDays };
    } catch (error) {
      logger.error('Failed to validate data retention', error);
      throw error;
    }
  }

  static async executeDataRetention(tenantId: string): Promise<Record<string, number>> {
    try {
      const policies = await DataRetentionPolicyRepository.findDueForExecution(tenantId);
      const results: Record<string, number> = {};

      for (const policy of policies) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - policy.deleteAfterDays);

        const auditLogs = await AuditLogRepository.findByDateRange(
          tenantId,
          new Date(0),
          cutoffDate
        );

        const deletedCount = auditLogs.data.length;

        await DataRetentionPolicyRepository.updateExecution(
          policy._id,
          tenantId,
          0,
          0,
          deletedCount,
          new Date(Date.now() + 24 * 60 * 60 * 1000)
        );

        results[policy.resourceType] = deletedCount;

        logger.info(`Data retention executed for ${policy.resourceType}`, {
          deletedCount,
        });
      }

      return results;
    } catch (error) {
      logger.error('Failed to execute data retention', error);
      throw error;
    }
  }

  static async getComplianceReport(tenantId: string): Promise<Record<string, any>> {
    try {
      const auditStats = await AuditLogRepository.getStatistics(tenantId);
      const violationStats = await ComplianceViolationRepository.getViolationStats(tenantId);
      const activePolicies = await CompliancePolicyRepository.findActive(tenantId);

      const criticalViolations = violationStats.bySeverity?.find((s: any) => s._id === 'CRITICAL')?.count || 0;
      const openViolations = violationStats.byStatus?.find((s: any) => s._id === 'OPEN')?.count || 0;

      return {
        timestamp: new Date().toISOString(),
        summary: {
          totalAuditLogs: auditStats.totalLogs,
          totalPolicies: activePolicies.data.length,
          criticalViolations,
          openViolations,
          complianceScore: Math.max(0, 100 - (criticalViolations * 10 + openViolations * 5)),
        },
        auditStats,
        violationStats,
      };
    } catch (error) {
      logger.error('Failed to get compliance report', error);
      throw error;
    }
  }

  private static evaluateRule(condition: Record<string, any>, context: Record<string, any>): boolean {
    if (!condition) return false;

    for (const [key, expectedValue] of Object.entries(condition)) {
      const contextValue = context[key];

      if (Array.isArray(expectedValue)) {
        if (!expectedValue.includes(contextValue)) {
          return false;
        }
      } else if (contextValue !== expectedValue) {
        return false;
      }
    }

    return true;
  }
}
