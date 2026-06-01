import mongoose, { Document, Schema } from 'mongoose';

export interface IDataRetentionPolicy extends Document {
  _id: string;
  resourceType: string;
  retentionDays: number;
  archiveAfterDays?: number;
  deleteAfterDays: number;
  exceptions?: {
    condition: Record<string, any>;
    retentionDays: number;
  }[];
  status: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
  createdBy: string;
  reason?: string;
  appliedScopes: {
    tenantId?: string;
    userId?: string;
    role?: string;
  }[];
  lastExecution?: Date;
  nextExecution?: Date;
  executionSchedule?: string;
  records_retained?: number;
  records_archived?: number;
  records_deleted?: number;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const dataRetentionPolicySchema = new Schema<IDataRetentionPolicy>(
  {
    resourceType: {
      type: String,
      required: true,
      index: true,
      enum: [
        'AUDIT_LOG',
        'USER_SESSION',
        'ERROR_LOG',
        'NOTIFICATION',
        'TRADE_HISTORY',
        'QUOTE_HISTORY',
        'ORDER_HISTORY',
        'SYSTEM_LOG',
      ],
    },
    retentionDays: {
      type: Number,
      required: true,
      min: 1,
    },
    archiveAfterDays: {
      type: Number,
      default: null,
      min: 1,
    },
    deleteAfterDays: {
      type: Number,
      required: true,
      min: 1,
    },
    exceptions: [
      {
        condition: Schema.Types.Mixed,
        retentionDays: Number,
      },
    ],
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'DRAFT'],
      default: 'DRAFT',
    },
    createdBy: {
      type: String,
      required: true,
    },
    reason: {
      type: String,
      default: null,
    },
    appliedScopes: [
      {
        tenantId: String,
        userId: String,
        role: String,
      },
    ],
    lastExecution: {
      type: Date,
      default: null,
    },
    nextExecution: {
      type: Date,
      default: null,
    },
    executionSchedule: {
      type: String,
      default: null,
    },
    records_retained: {
      type: Number,
      default: 0,
    },
    records_archived: {
      type: Number,
      default: 0,
    },
    records_deleted: {
      type: Number,
      default: 0,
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
    collection: 'data_retention_policies',
  }
);

dataRetentionPolicySchema.index({ resourceType: 1, status: 1, tenantId: 1 });
dataRetentionPolicySchema.index({ lastExecution: 1, nextExecution: 1 });

export default mongoose.model<IDataRetentionPolicy>('DataRetentionPolicy', dataRetentionPolicySchema);
