import mongoose, { Document, Schema } from 'mongoose';

export interface IReportJob extends Document {
  _id: string;
  scheduleId?: string;
  templateId: string;
  reportId?: string;
  jobType: 'SCHEDULED' | 'ON_DEMAND' | 'BULK';
  reportType: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH';
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  createdBy: string;
  initiatedBy?: string;
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  exportFormat: 'PDF' | 'CSV' | 'XLSX' | 'JSON';
  filters?: Record<string, any>;
  errorMessage?: string;
  errorStack?: string;
  retryCount: number;
  maxRetries: number;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const reportJobSchema = new Schema<IReportJob>(
  {
    scheduleId: {
      type: String,
      default: null,
      index: true,
    },
    templateId: {
      type: String,
      required: true,
      index: true,
    },
    reportId: {
      type: String,
      default: null,
      index: true,
    },
    jobType: {
      type: String,
      enum: ['SCHEDULED', 'ON_DEMAND', 'BULK'],
      required: true,
      index: true,
    },
    reportType: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: ['LOW', 'NORMAL', 'HIGH'],
      default: 'NORMAL',
    },
    status: {
      type: String,
      enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'],
      default: 'PENDING',
      index: true,
    },
    createdBy: {
      type: String,
      required: true,
    },
    initiatedBy: {
      type: String,
      default: null,
    },
    startTime: {
      type: Date,
      default: null,
    },
    endTime: {
      type: Date,
      default: null,
    },
    duration: {
      type: Number,
      default: null,
    },
    exportFormat: {
      type: String,
      enum: ['PDF', 'CSV', 'XLSX', 'JSON'],
      required: true,
    },
    filters: {
      type: Schema.Types.Mixed,
      default: {},
    },
    errorMessage: {
      type: String,
      default: null,
    },
    errorStack: {
      type: String,
      default: null,
    },
    retryCount: {
      type: Number,
      default: 0,
    },
    maxRetries: {
      type: Number,
      default: 3,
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
    collection: 'report_jobs',
  }
);

reportJobSchema.index({ status: 1, priority: -1, tenantId: 1, deletedAt: 1 });
reportJobSchema.index({ createdAt: -1, status: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IReportJob>('ReportJob', reportJobSchema);
