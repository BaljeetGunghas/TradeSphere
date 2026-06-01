import mongoose, { Document, Schema } from 'mongoose';

export interface IAuditLog extends Document {
  _id: string;
  userId: string;
  userEmail?: string;
  userRole: string;
  action: string;
  resourceType: string;
  resourceId: string;
  resourceName?: string;
  changes?: {
    fieldName: string;
    oldValue?: any;
    newValue?: any;
  }[];
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  statusCode?: number;
  errorMessage?: string;
  ipAddress?: string;
  userAgent?: string;
  method?: string;
  endpoint?: string;
  requestBody?: Record<string, any>;
  responseTime?: number;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  affectedRecordCount?: number;
  relatedAuditIds?: string[];
  complianceFlags?: string[];
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    userEmail: {
      type: String,
      default: null,
    },
    userRole: {
      type: String,
      required: true,
      index: true,
    },
    action: {
      type: String,
      required: true,
      index: true,
      enum: [
        'CREATE',
        'READ',
        'UPDATE',
        'DELETE',
        'EXPORT',
        'IMPORT',
        'LOGIN',
        'LOGOUT',
        'CONFIG_CHANGE',
        'PERMISSION_CHANGE',
        'BULK_OPERATION',
        'SYSTEM_EVENT',
      ],
    },
    resourceType: {
      type: String,
      required: true,
      index: true,
      enum: [
        'USER',
        'PORTFOLIO',
        'ORDER',
        'TRADE',
        'POSITION',
        'HOLDING',
        'COMPETITION',
        'COURSE',
        'REPORT',
        'SUBSCRIPTION',
        'ROLE',
        'PERMISSION',
        'SETTINGS',
        'CLIENT',
        'PROVIDER',
        'SYSTEM',
      ],
    },
    resourceId: {
      type: String,
      required: true,
      index: true,
    },
    resourceName: {
      type: String,
      default: null,
    },
    changes: [
      {
        fieldName: String,
        oldValue: Schema.Types.Mixed,
        newValue: Schema.Types.Mixed,
      },
    ],
    status: {
      type: String,
      enum: ['SUCCESS', 'FAILED', 'PENDING'],
      default: 'SUCCESS',
      index: true,
    },
    statusCode: {
      type: Number,
      default: null,
    },
    errorMessage: {
      type: String,
      default: null,
    },
    ipAddress: {
      type: String,
      default: null,
      index: true,
    },
    userAgent: {
      type: String,
      default: null,
    },
    method: {
      type: String,
      enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'SYSTEM'],
      default: null,
    },
    endpoint: {
      type: String,
      default: null,
    },
    requestBody: {
      type: Schema.Types.Mixed,
      default: null,
    },
    responseTime: {
      type: Number,
      default: null,
    },
    severity: {
      type: String,
      enum: ['INFO', 'WARNING', 'CRITICAL'],
      default: 'INFO',
      index: true,
    },
    affectedRecordCount: {
      type: Number,
      default: 1,
    },
    relatedAuditIds: {
      type: [String],
      default: [],
    },
    complianceFlags: {
      type: [String],
      default: [],
      enum: [
        'DATA_MODIFICATION',
        'PERMISSION_ESCALATION',
        'BULK_DELETE',
        'SENSITIVE_DATA_ACCESS',
        'POLICY_VIOLATION',
        'RETENTION_VIOLATION',
        'ENCRYPTION_REQUIRED',
        'SUSPICIOUS_ACTIVITY',
      ],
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
    collection: 'audit_logs',
  }
);

auditLogSchema.index({ userId: 1, tenantId: 1, createdAt: -1, deletedAt: 1 });
auditLogSchema.index({ action: 1, resourceType: 1, tenantId: 1, createdAt: -1 });
auditLogSchema.index({ severity: 1, tenantId: 1, createdAt: -1 });
auditLogSchema.index({ complianceFlags: 1, tenantId: 1 });
auditLogSchema.index({ createdAt: -1, tenantId: 1 });

export default mongoose.model<IAuditLog>('AuditLog', auditLogSchema);
