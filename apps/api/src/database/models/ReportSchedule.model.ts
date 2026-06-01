import mongoose, { Document, Schema } from 'mongoose';

export interface IReportSchedule extends Document {
  _id: string;
  templateId: string;
  templateName: string;
  createdBy: string;
  scheduledFor?: string;
  name: string;
  description?: string;
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'CUSTOM_CRON';
  cronExpression?: string;
  exportFormat: 'PDF' | 'CSV' | 'XLSX' | 'JSON';
  recipients: string[];
  deliveryMethod: 'EMAIL' | 'STORAGE' | 'BOTH';
  emailSubject?: string;
  emailBody?: string;
  filters?: Record<string, any>;
  isActive: boolean;
  nextRun?: Date;
  lastRun?: Date;
  lastStatus?: 'SUCCESS' | 'FAILED';
  failureCount: number;
  successCount: number;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const reportScheduleSchema = new Schema<IReportSchedule>(
  {
    templateId: {
      type: String,
      required: true,
      index: true,
    },
    templateName: {
      type: String,
      required: true,
    },
    createdBy: {
      type: String,
      required: true,
    },
    scheduledFor: {
      type: String,
      default: null,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: null,
    },
    frequency: {
      type: String,
      enum: ['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'CUSTOM_CRON'],
      required: true,
    },
    cronExpression: {
      type: String,
      default: null,
    },
    exportFormat: {
      type: String,
      enum: ['PDF', 'CSV', 'XLSX', 'JSON'],
      required: true,
    },
    recipients: {
      type: [String],
      default: [],
    },
    deliveryMethod: {
      type: String,
      enum: ['EMAIL', 'STORAGE', 'BOTH'],
      default: 'EMAIL',
    },
    emailSubject: {
      type: String,
      default: null,
    },
    emailBody: {
      type: String,
      default: null,
    },
    filters: {
      type: Schema.Types.Mixed,
      default: {},
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    nextRun: {
      type: Date,
      default: null,
      index: true,
    },
    lastRun: {
      type: Date,
      default: null,
    },
    lastStatus: {
      type: String,
      enum: ['SUCCESS', 'FAILED'],
      default: null,
    },
    failureCount: {
      type: Number,
      default: 0,
    },
    successCount: {
      type: Number,
      default: 0,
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
    collection: 'report_schedules',
  }
);

reportScheduleSchema.index({ isActive: 1, nextRun: 1, tenantId: 1, deletedAt: 1 });
reportScheduleSchema.index({ createdBy: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IReportSchedule>('ReportSchedule', reportScheduleSchema);
