import mongoose, { Document, Schema } from 'mongoose';

export interface ICompliancePolicy extends Document {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  policyType: 'DATA_RETENTION' | 'ACCESS_CONTROL' | 'ENCRYPTION' | 'AUDIT' | 'GDPR' | 'KYC' | 'AML' | 'CUSTOM';
  category: 'REGULATORY' | 'INTERNAL' | 'SECURITY' | 'OPERATIONAL';
  rules: {
    ruleId: string;
    ruleName: string;
    description?: string;
    condition: Record<string, any>;
    action: 'ALLOW' | 'DENY' | 'REQUIRE_APPROVAL' | 'LOG' | 'ALERT';
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    enabled: boolean;
  }[];
  applicableRoles: string[];
  applicableResourceTypes: string[];
  enforcementLevel: 'MANDATORY' | 'RECOMMENDED' | 'OPTIONAL';
  status: 'ACTIVE' | 'INACTIVE' | 'DRAFT' | 'ARCHIVED';
  effectiveDate: Date;
  expiryDate?: Date;
  version: number;
  createdBy: string;
  lastModifiedBy?: string;
  approvedBy?: string;
  approvalDate?: Date;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const compliancePolicySchema = new Schema<ICompliancePolicy>(
  {
    name: {
      type: String,
      required: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    description: {
      type: String,
      default: null,
    },
    policyType: {
      type: String,
      enum: ['DATA_RETENTION', 'ACCESS_CONTROL', 'ENCRYPTION', 'AUDIT', 'GDPR', 'KYC', 'AML', 'CUSTOM'],
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: ['REGULATORY', 'INTERNAL', 'SECURITY', 'OPERATIONAL'],
      required: true,
    },
    rules: [
      {
        ruleId: String,
        ruleName: String,
        description: String,
        condition: Schema.Types.Mixed,
        action: {
          type: String,
          enum: ['ALLOW', 'DENY', 'REQUIRE_APPROVAL', 'LOG', 'ALERT'],
        },
        severity: {
          type: String,
          enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
        },
        enabled: Boolean,
      },
    ],
    applicableRoles: {
      type: [String],
      default: [],
    },
    applicableResourceTypes: {
      type: [String],
      default: [],
    },
    enforcementLevel: {
      type: String,
      enum: ['MANDATORY', 'RECOMMENDED', 'OPTIONAL'],
      default: 'MANDATORY',
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'DRAFT', 'ARCHIVED'],
      default: 'DRAFT',
      index: true,
    },
    effectiveDate: {
      type: Date,
      required: true,
    },
    expiryDate: {
      type: Date,
      default: null,
    },
    version: {
      type: Number,
      default: 1,
    },
    createdBy: {
      type: String,
      required: true,
    },
    lastModifiedBy: {
      type: String,
      default: null,
    },
    approvedBy: {
      type: String,
      default: null,
    },
    approvalDate: {
      type: Date,
      default: null,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    tenantId: {
      type: String,
      required: true,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'compliance_policies',
  }
);

compliancePolicySchema.index({ policyType: 1, status: 1, tenantId: 1 });
compliancePolicySchema.index({ effectiveDate: 1, expiryDate: 1, tenantId: 1 });

export default mongoose.model<ICompliancePolicy>('CompliancePolicy', compliancePolicySchema);
