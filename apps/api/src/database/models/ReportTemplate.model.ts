import mongoose, { Document, Schema } from 'mongoose';

export interface IReportTemplate extends Document {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  reportType:
    | 'PORTFOLIO'
    | 'PERFORMANCE'
    | 'PNL'
    | 'RISK'
    | 'CLIENT'
    | 'PROVIDER'
    | 'COMPETITION'
    | 'LEARNING'
    | 'SUBSCRIPTION'
    | 'AI_INSIGHTS'
    | 'AUDIT'
    | 'CUSTOM';
  exportFormats: ('PDF' | 'CSV' | 'XLSX' | 'JSON')[];
  sections: {
    name: string;
    enabled: boolean;
    config?: Record<string, any>;
  }[];
  filters?: {
    name: string;
    type: string;
    required: boolean;
    default?: any;
  }[];
  parameters?: Record<string, any>;
  createdBy: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  usage: number;
  version: number;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const reportTemplateSchema = new Schema<IReportTemplate>(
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
    reportType: {
      type: String,
      enum: [
        'PORTFOLIO',
        'PERFORMANCE',
        'PNL',
        'RISK',
        'CLIENT',
        'PROVIDER',
        'COMPETITION',
        'LEARNING',
        'SUBSCRIPTION',
        'AI_INSIGHTS',
        'AUDIT',
        'CUSTOM',
      ],
      required: true,
      index: true,
    },
    exportFormats: {
      type: [String],
      enum: ['PDF', 'CSV', 'XLSX', 'JSON'],
      default: ['PDF', 'CSV'],
    },
    sections: [
      {
        name: String,
        enabled: Boolean,
        config: Schema.Types.Mixed,
      },
    ],
    filters: [
      {
        name: String,
        type: String,
        required: Boolean,
        default: Schema.Types.Mixed,
      },
    ],
    parameters: {
      type: Schema.Types.Mixed,
      default: {},
    },
    createdBy: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'ARCHIVED'],
      default: 'ACTIVE',
    },
    usage: {
      type: Number,
      default: 0,
    },
    version: {
      type: Number,
      default: 1,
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
    collection: 'report_templates',
  }
);

reportTemplateSchema.index({ reportType: 1, status: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IReportTemplate>('ReportTemplate', reportTemplateSchema);
