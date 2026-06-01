import mongoose, { Document, Schema } from 'mongoose';

export interface IGeneratedReport extends Document {
  _id: string;
  templateId: string;
  templateName: string;
  reportType: string;
  generatedBy: string;
  generatedFor?: string;
  title: string;
  description?: string;
  status: 'GENERATING' | 'COMPLETED' | 'FAILED';
  exportFormat: 'PDF' | 'CSV' | 'XLSX' | 'JSON';
  fileSize: number;
  filePath?: string;
  storageUrl?: string;
  dataRange?: {
    startDate: Date;
    endDate: Date;
  };
  filters?: Record<string, any>;
  metadata?: {
    pageCount?: number;
    rowCount?: number;
    executionTime?: number;
    charts?: number;
  };
  errorMessage?: string;
  generatedAt: Date;
  expiresAt?: Date;
  downloadCount: number;
  sharedWith: string[];
  version: number;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const generatedReportSchema = new Schema<IGeneratedReport>(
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
    reportType: {
      type: String,
      required: true,
      index: true,
    },
    generatedBy: {
      type: String,
      required: true,
      index: true,
    },
    generatedFor: {
      type: String,
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['GENERATING', 'COMPLETED', 'FAILED'],
      default: 'GENERATING',
      index: true,
    },
    exportFormat: {
      type: String,
      enum: ['PDF', 'CSV', 'XLSX', 'JSON'],
      required: true,
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    filePath: {
      type: String,
      default: null,
    },
    storageUrl: {
      type: String,
      default: null,
    },
    dataRange: {
      type: {
        startDate: Date,
        endDate: Date,
      },
      default: null,
    },
    filters: {
      type: Schema.Types.Mixed,
      default: {},
    },
    metadata: {
      type: {
        pageCount: Number,
        rowCount: Number,
        executionTime: Number,
        charts: Number,
      },
      default: {},
    },
    errorMessage: {
      type: String,
      default: null,
    },
    generatedAt: {
      type: Date,
      required: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    downloadCount: {
      type: Number,
      default: 0,
    },
    sharedWith: {
      type: [String],
      default: [],
    },
    version: {
      type: Number,
      default: 1,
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
    collection: 'generated_reports',
  }
);

generatedReportSchema.index({
  generatedBy: 1,
  reportType: 1,
  status: 1,
  tenantId: 1,
  deletedAt: 1,
});
generatedReportSchema.index({ generatedAt: -1, status: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IGeneratedReport>('GeneratedReport', generatedReportSchema);
