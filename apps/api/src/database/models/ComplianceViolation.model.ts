import mongoose, { Document, Schema } from 'mongoose';

export interface IComplianceViolation extends Document {
  _id: string;
  policyId: string;
  policyName: string;
  violationType: string;
  userId: string;
  userEmail?: string;
  resourceType: string;
  resourceId: string;
  resourceName?: string;
  violationDetails: Record<string, any>;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'ACKNOWLEDGED' | 'ESCALATED';
  detectedAt: Date;
  resolvedAt?: Date;
  resolutionNotes?: string;
  assignedTo?: string;
  auditLogIds: string[];
  relatedViolationIds?: string[];
  remediationDeadline?: Date;
  remediationCompleted?: boolean;
  remediationActions?: string[];
  riskScore: number;
  complianceFramework?: 'GDPR' | 'KYC' | 'AML' | 'SOC2' | 'ISO27001' | 'INTERNAL';
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const complianceViolationSchema = new Schema<IComplianceViolation>(
  {
    policyId: {
      type: String,
      required: true,
      index: true,
    },
    policyName: {
      type: String,
      required: true,
    },
    violationType: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    userEmail: {
      type: String,
      default: null,
    },
    resourceType: {
      type: String,
      required: true,
    },
    resourceId: {
      type: String,
      required: true,
    },
    resourceName: {
      type: String,
      default: null,
    },
    violationDetails: {
      type: Schema.Types.Mixed,
      required: true,
    },
    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'MEDIUM',
      index: true,
    },
    status: {
      type: String,
      enum: ['OPEN', 'INVESTIGATING', 'RESOLVED', 'ACKNOWLEDGED', 'ESCALATED'],
      default: 'OPEN',
      index: true,
    },
    detectedAt: {
      type: Date,
      required: true,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    resolutionNotes: {
      type: String,
      default: null,
    },
    assignedTo: {
      type: String,
      default: null,
    },
    auditLogIds: {
      type: [String],
      default: [],
    },
    relatedViolationIds: {
      type: [String],
      default: [],
    },
    remediationDeadline: {
      type: Date,
      default: null,
    },
    remediationCompleted: {
      type: Boolean,
      default: false,
    },
    remediationActions: {
      type: [String],
      default: [],
    },
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    complianceFramework: {
      type: String,
      enum: ['GDPR', 'KYC', 'AML', 'SOC2', 'ISO27001', 'INTERNAL'],
      default: 'INTERNAL',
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
    collection: 'compliance_violations',
  }
);

complianceViolationSchema.index({ severity: 1, status: 1, tenantId: 1 });
complianceViolationSchema.index({ userId: 1, tenantId: 1, detectedAt: -1 });
complianceViolationSchema.index({ complianceFramework: 1, tenantId: 1 });

export default mongoose.model<IComplianceViolation>('ComplianceViolation', complianceViolationSchema);
