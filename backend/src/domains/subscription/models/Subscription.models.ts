/**
 * SUBSCRIPTION DOMAIN MODELS
 * Plans, Subscriptions, Payments, and Invoices
 */

import { Schema, Document, Types, model } from 'mongoose';
import {
  SubscriptionPlanTier,
  BillingCycle,
  SubscriptionStatus,
  PaymentStatus,
  PaymentGateway,
  PaymentMethod,
  InvoiceStatus,
} from '../../../common/types/enum.types';

// ============================================================================
// SUBSCRIPTION PLAN MODEL
// ============================================================================

export interface IFeature {
  featureName: string;
  included: boolean;
  limit?: number;
}

export interface IPlanLimits {
  maxWatchlists: number;
  maxOrders: number;
  maxProviders: number;
  apiCallsPerMonth: number;
  dataRetention: number; // days
}

export interface ISubscriptionPlan extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;

  // Plan details
  planName: string;
  description: string;
  tier: SubscriptionPlanTier;

  // Billing
  billingCycle: BillingCycle;
  price: number;
  currency: string;
  discount?: number; // percentage

  // Features
  features: IFeature[];

  // Limits
  limits: IPlanLimits;

  // Status
  isActive: boolean;
  displayOrder: number;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionPlanSchema = new Schema<ISubscriptionPlan>(
  {
    // Identifiers
    uuid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    // Plan details
    planName: {
      type: String,
      required: true,
      unique: true,
      maxlength: 50,
    },
    description: {
      type: String,
      required: true,
      maxlength: 500,
    },
    tier: {
      type: String,
      enum: Object.values(SubscriptionPlanTier),
      required: true,
      index: true,
    },

    // Billing
    billingCycle: {
      type: String,
      enum: Object.values(BillingCycle),
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      default: 'INR',
    },
    discount: {
      type: Number,
      sparse: true,
      min: 0,
      max: 100,
    },

    // Features
    features: [
      {
        featureName: {
          type: String,
          required: true,
        },
        included: {
          type: Boolean,
          required: true,
        },
        limit: {
          type: Number,
          sparse: true,
        },
      },
    ],

    // Limits
    limits: {
      maxWatchlists: {
        type: Number,
        required: true,
        min: 1,
      },
      maxOrders: {
        type: Number,
        required: true,
        min: 1,
      },
      maxProviders: {
        type: Number,
        required: true,
        min: 1,
      },
      apiCallsPerMonth: {
        type: Number,
        required: true,
        min: 1,
      },
      dataRetention: {
        type: Number,
        required: true,
        min: 1,
      },
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },

    // Audit
    createdAt: {
      type: Date,
      default: () => new Date(),
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
    collection: 'subscriptionPlans',
  }
);

SubscriptionPlanSchema.index({ tier: 1 });
SubscriptionPlanSchema.index({ isActive: 1 });

export const SubscriptionPlan = model<ISubscriptionPlan>('SubscriptionPlan', SubscriptionPlanSchema);

// ============================================================================
// SUBSCRIPTION MODEL
// ============================================================================

export interface IBillingAddress {
  street: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface ISubscription extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  userId: Types.ObjectId;
  planId: Types.ObjectId;
  planName: string;

  // Status
  status: SubscriptionStatus;
  autoRenew: boolean;

  // Dates
  startDate: Date;
  endDate: Date;
  renewalDate: Date;
  nextBillingDate: Date;
  cancelledAt?: Date;
  cancelReason?: string;

  // Payment tracking
  totalPaymentsMade: number;
  totalPaymentsCount: number;
  nextPaymentAmount: number;

  // Coupon
  appliedCouponId?: Types.ObjectId;
  discountAmount: number;
  taxAmount: number;

  // Billing address
  billingAddress: IBillingAddress;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionSchema = new Schema<ISubscription>(
  {
    // Identifiers
    uuid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    tenant_id: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'Tenant',
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'User',
    },
    planId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'SubscriptionPlan',
    },
    planName: {
      type: String,
      required: true,
    },

    // Status
    status: {
      type: String,
      enum: Object.values(SubscriptionStatus),
      default: SubscriptionStatus.ACTIVE,
      required: true,
      index: true,
    },
    autoRenew: {
      type: Boolean,
      default: true,
    },

    // Dates
    startDate: {
      type: Date,
      required: true,
      index: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    renewalDate: {
      type: Date,
      required: true,
    },
    nextBillingDate: {
      type: Date,
      required: true,
      index: true,
    },
    cancelledAt: {
      type: Date,
      sparse: true,
    },
    cancelReason: {
      type: String,
      sparse: true,
      maxlength: 500,
    },

    // Payment tracking
    totalPaymentsMade: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalPaymentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    nextPaymentAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Coupon
    appliedCouponId: {
      type: Schema.Types.ObjectId,
      sparse: true,
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    taxAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Billing address
    billingAddress: {
      street: {
        type: String,
        required: true,
      },
      city: {
        type: String,
        required: true,
      },
      state: {
        type: String,
        required: true,
      },
      postalCode: {
        type: String,
        required: true,
      },
    },

    // Audit
    createdAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
    collection: 'subscriptions',
  }
);

SubscriptionSchema.index({ userId: 1, status: 1 });
SubscriptionSchema.index({ status: 1, nextBillingDate: 1 });
SubscriptionSchema.index({ nextBillingDate: 1 });

export const Subscription = model<ISubscription>('Subscription', SubscriptionSchema);

// ============================================================================
// PAYMENT MODEL
// ============================================================================

export interface IPayment extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  userId: Types.ObjectId;
  subscriptionId?: Types.ObjectId;

  // Amount
  amount: number;
  currency: string;

  // Method
  paymentMethod: PaymentMethod;

  // Status
  status: PaymentStatus;

  // Gateway
  paymentGateway: PaymentGateway;
  gatewayTransactionId: string;
  gatewayReference?: string;

  // Details
  description?: string;
  failureReason?: string;

  // Retries
  retries: number;
  maxRetries: number;
  nextRetryAt?: Date;

  // Timestamps
  paidAt?: Date;
  refundedAt?: Date;
  refundAmount?: number;
  refundReason?: string;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    // Identifiers
    uuid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    tenant_id: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'Tenant',
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'User',
    },
    subscriptionId: {
      type: Schema.Types.ObjectId,
      sparse: true,
      ref: 'Subscription',
    },

    // Amount
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      default: 'INR',
    },

    // Method
    paymentMethod: {
      type: String,
      enum: Object.values(PaymentMethod),
      required: true,
    },

    // Status
    status: {
      type: String,
      enum: Object.values(PaymentStatus),
      default: PaymentStatus.INITIATED,
      required: true,
      index: true,
    },

    // Gateway
    paymentGateway: {
      type: String,
      enum: Object.values(PaymentGateway),
      required: true,
    },
    gatewayTransactionId: {
      type: String,
      required: true,
      index: true,
      unique: true,
    },
    gatewayReference: {
      type: String,
      sparse: true,
    },

    // Details
    description: {
      type: String,
      sparse: true,
      maxlength: 500,
    },
    failureReason: {
      type: String,
      sparse: true,
      maxlength: 500,
    },

    // Retries
    retries: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxRetries: {
      type: Number,
      default: 3,
      min: 0,
    },
    nextRetryAt: {
      type: Date,
      sparse: true,
    },

    // Timestamps
    paidAt: {
      type: Date,
      sparse: true,
    },
    refundedAt: {
      type: Date,
      sparse: true,
    },
    refundAmount: {
      type: Number,
      sparse: true,
      min: 0,
    },
    refundReason: {
      type: String,
      sparse: true,
      maxlength: 500,
    },

    // Audit
    createdAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
    collection: 'payments',
  }
);

PaymentSchema.index({ userId: 1, createdAt: -1 });
PaymentSchema.index({ status: 1 });
PaymentSchema.index({ subscriptionId: 1 });

export const Payment = model<IPayment>('Payment', PaymentSchema);

// ============================================================================
// INVOICE MODEL
// ============================================================================

export interface ILineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface IInvoice extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  userId: Types.ObjectId;
  invoiceNumber: string;
  subscriptionId: Types.ObjectId;
  paymentId?: Types.ObjectId;

  // Amount
  amount: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  currency: string;

  // Billing period
  billingPeriodStart: Date;
  billingPeriodEnd: Date;

  // Dates
  invoiceDate: Date;
  dueDate: Date;
  paidDate?: Date;

  // Status
  status: InvoiceStatus;

  // Line items
  lineItems: ILineItem[];

  // Notes
  notes?: string;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceSchema = new Schema<IInvoice>(
  {
    // Identifiers
    uuid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    tenant_id: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'Tenant',
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'User',
    },
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    subscriptionId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'Subscription',
    },
    paymentId: {
      type: Schema.Types.ObjectId,
      sparse: true,
      ref: 'Payment',
    },

    // Amount
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    taxAmount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    discountAmount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      default: 'INR',
    },

    // Billing period
    billingPeriodStart: {
      type: Date,
      required: true,
    },
    billingPeriodEnd: {
      type: Date,
      required: true,
    },

    // Dates
    invoiceDate: {
      type: Date,
      required: true,
      index: true,
    },
    dueDate: {
      type: Date,
      required: true,
      index: true,
    },
    paidDate: {
      type: Date,
      sparse: true,
    },

    // Status
    status: {
      type: String,
      enum: Object.values(InvoiceStatus),
      default: InvoiceStatus.ISSUED,
      required: true,
      index: true,
    },

    // Line items
    lineItems: [
      {
        description: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        unitPrice: {
          type: Number,
          required: true,
          min: 0,
        },
        amount: {
          type: Number,
          required: true,
          min: 0,
        },
      },
    ],

    // Notes
    notes: {
      type: String,
      sparse: true,
      maxlength: 1000,
    },

    // Audit
    createdAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
    collection: 'invoices',
  }
);

InvoiceSchema.index({ userId: 1, createdAt: -1 });
InvoiceSchema.index({ status: 1 });
InvoiceSchema.index({ dueDate: 1 });

export const Invoice = model<IInvoice>('Invoice', InvoiceSchema);
