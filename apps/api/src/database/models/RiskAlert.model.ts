import mongoose, { Document, Schema } from 'mongoose';

export interface IRiskAlert extends Document {
  _id: string;
  clientId?: string;
  portfolioId?: string;
  providerId?: string;
  alertType: 'CONCENTRATION' | 'EXPOSURE' | 'DRAWDOWN' | 'VOLATILITY' | 'SECTOR_OVERWEIGHT' | 'MARGIN_BREACH' | 'VaR_BREACH';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
  metric: string;
  currentValue: number;
  threshold: number;
  isActive: boolean;
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const riskAlertSchema = new Schema<IRiskAlert>(
  {
    clientId: {
      type: String,
      default: null,
      index: true,
    },
    portfolioId: {
      type: String,
      default: null,
      index: true,
    },
    providerId: {
      type: String,
      default: null,
      index: true,
    },
    alertType: {
      type: String,
      enum: ['CONCENTRATION', 'EXPOSURE', 'DRAWDOWN', 'VOLATILITY', 'SECTOR_OVERWEIGHT', 'MARGIN_BREACH', 'VaR_BREACH'],
      required: true,
      index: true,
    },
    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      required: true,
      index: true,
    },
    message: {
      type: String,
      required: true,
    },
    metric: {
      type: String,
      required: true,
    },
    currentValue: {
      type: Number,
      required: true,
    },
    threshold: {
      type: Number,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    acknowledgedAt: {
      type: Date,
      default: null,
    },
    acknowledgedBy: {
      type: String,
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
    collection: 'risk_alerts',
  }
);

riskAlertSchema.index({ clientId: 1, isActive: 1, severity: 1, deletedAt: 1 });
riskAlertSchema.index({ portfolioId: 1, isActive: 1, deletedAt: 1 });
riskAlertSchema.index({ alertType: 1, severity: 1, isActive: 1 });

export default mongoose.model<IRiskAlert>('RiskAlert', riskAlertSchema);
