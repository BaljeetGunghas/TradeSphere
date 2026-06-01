/**
 * USER MODEL
 * Represents platform users with authentication and profile data
 * Multi-tenant support with explicit tenant_id
 */

import { Schema, Document, Types, model } from 'mongoose';
import { UserRole, UserStatus, VerificationStatus } from '../../../common/types/enum.types';
import { DEFAULTS, AUDIT_CONFIG } from '../../../config/constants';

// ============================================================================
// TYPESCRIPT INTERFACE
// ============================================================================

export interface IAddress {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  lat?: number;
  lng?: number;
}

export interface IBankDetails {
  accountName: string;
  accountNumber: string; // encrypted
  ifscCode: string;
  bankName: string;
}

export interface IUser extends Document {
  // Identifiers
  uuid: string; // UUID v4
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId; // Multi-tenant support

  // Personal information
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  profilePicture?: string;
  dateOfBirth?: Date;

  // Authentication
  password: string; // bcrypt hash
  role: UserRole;
  status: UserStatus;

  // Email & Phone verification
  emailVerified: boolean;
  emailVerifiedAt?: Date;
  phoneVerified: boolean;
  phoneVerifiedAt?: Date;

  // KYC & Identity
  panNumber?: string; // encrypted
  aadhaarNumber?: string; // encrypted
  bankDetails?: IBankDetails; // encrypted
  address?: IAddress;

  // Referral
  referralCode?: string;
  referredBy?: Types.ObjectId; // Referrer user ID
  referralCount: number;

  // Two-Factor Authentication
  twoFactorEnabled: boolean;
  twoFactorSecret?: string; // encrypted

  // Activity tracking
  lastLoginAt?: Date;
  lastLoginIp?: string;
  lastLoginDevice?: string;

  // Audit fields
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: Types.ObjectId;

  // Methods
  toJSON(): any;
  getFullName(): string;
}

// ============================================================================
// MONGOOSE SCHEMA
// ============================================================================

const UserSchema = new Schema<IUser>(
  {
    // Identifiers
    uuid: {
      type: String,
      required: true,
      unique: true,
      index: true,
      sparse: false,
    },
    tenant_id: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'Tenant',
    },

    // Personal information
    firstName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
      match: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/,
    },
    phone: {
      type: String,
      sparse: true,
      unique: true,
      index: true,
      match: /^[0-9]{10}$/,
    },
    profilePicture: {
      type: String,
      sparse: true,
    },
    dateOfBirth: {
      type: Date,
      sparse: true,
    },

    // Authentication
    password: {
      type: String,
      required: true,
      minlength: 60, // bcrypt hash length
      select: false, // Don't include by default
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.CLIENT,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(UserStatus),
      default: UserStatus.ACTIVE,
      required: true,
      index: true,
    },

    // Email & Phone verification
    emailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerifiedAt: {
      type: Date,
      sparse: true,
    },
    phoneVerified: {
      type: Boolean,
      default: false,
    },
    phoneVerifiedAt: {
      type: Date,
      sparse: true,
    },

    // KYC & Identity
    panNumber: {
      type: String,
      sparse: true,
      index: true,
      // Note: Encrypted at application level
    },
    aadhaarNumber: {
      type: String,
      sparse: true,
      // Note: Encrypted at application level
    },
    bankDetails: {
      accountName: {
        type: String,
        sparse: true,
      },
      accountNumber: {
        type: String,
        sparse: true,
        // Note: Encrypted at application level
      },
      ifscCode: {
        type: String,
        sparse: true,
      },
      bankName: {
        type: String,
        sparse: true,
      },
    },
    address: {
      street: {
        type: String,
        sparse: true,
      },
      city: {
        type: String,
        sparse: true,
      },
      state: {
        type: String,
        sparse: true,
      },
      country: {
        type: String,
        sparse: true,
        default: 'India',
      },
      postalCode: {
        type: String,
        sparse: true,
      },
      lat: {
        type: Number,
        sparse: true,
      },
      lng: {
        type: Number,
        sparse: true,
      },
    },

    // Referral
    referralCode: {
      type: String,
      sparse: true,
      unique: true,
      index: true,
    },
    referredBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      sparse: true,
    },
    referralCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Two-Factor Authentication
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    twoFactorSecret: {
      type: String,
      sparse: true,
      select: false, // Don't include by default
      // Note: Encrypted at application level
    },

    // Activity tracking
    lastLoginAt: {
      type: Date,
      sparse: true,
      index: true,
    },
    lastLoginIp: {
      type: String,
      sparse: true,
    },
    lastLoginDevice: {
      type: String,
      sparse: true,
    },

    // Audit fields
    createdBy: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      sparse: true,
      ref: 'User',
    },
    createdAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      sparse: true,
      index: true,
    },
    deletedBy: {
      type: Schema.Types.ObjectId,
      sparse: true,
      ref: 'User',
    },
  },
  {
    timestamps: false,
    collection: 'users',
  }
);

// ============================================================================
// COMPOUND INDEXES
// ============================================================================

// Tenant isolation with status
UserSchema.index({ tenant_id: 1, status: 1 });

// Query recent active users
UserSchema.index({ tenant_id: 1, status: 1, createdAt: -1 });

// Email & tenant (ensure uniqueness within tenant)
UserSchema.index({ tenant_id: 1, email: 1 }, { unique: true });

// Phone & tenant (ensure uniqueness within tenant)
UserSchema.index({ tenant_id: 1, phone: 1 }, { unique: true, sparse: true });

// PAN & tenant (ensure uniqueness within tenant)
UserSchema.index({ tenant_id: 1, panNumber: 1 }, { unique: true, sparse: true });

// Referral tracking
UserSchema.index({ referredBy: 1, createdAt: -1 });

// Soft delete queries
UserSchema.index({ isDeleted: 1, deletedAt: 1 });

// Last login tracking
UserSchema.index({ lastLoginAt: -1 });

// ============================================================================
// VIRTUAL FIELDS
// ============================================================================

UserSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// ============================================================================
// INSTANCE METHODS
// ============================================================================

UserSchema.methods.getFullName = function (): string {
  return `${this.firstName} ${this.lastName}`;
};

UserSchema.methods.toJSON = function () {
  const obj = this.toObject();

  // Remove sensitive fields
  delete obj.password;
  delete obj.twoFactorSecret;
  delete obj.panNumber;
  delete obj.aadhaarNumber;
  if (obj.bankDetails) {
    delete obj.bankDetails.accountNumber;
  }

  return obj;
};

// ============================================================================
// STATIC METHODS
// ============================================================================

UserSchema.statics.findByEmail = function (email: string, tenantId: Types.ObjectId) {
  return this.findOne({
    email: email.toLowerCase(),
    tenant_id: tenantId,
    isDeleted: false,
  });
};

UserSchema.statics.findByUuid = function (uuid: string, tenantId: Types.ObjectId) {
  return this.findOne({
    uuid,
    tenant_id: tenantId,
    isDeleted: false,
  });
};

UserSchema.statics.findActive = function (tenantId: Types.ObjectId) {
  return this.find({
    tenant_id: tenantId,
    status: UserStatus.ACTIVE,
    isDeleted: false,
  });
};

// ============================================================================
// PRE HOOKS
// ============================================================================

UserSchema.pre('save', function (next) {
  // Update timestamp
  this.updatedAt = new Date();

  // Lowercase email
  if (this.isModified('email')) {
    this.email = this.email.toLowerCase();
  }

  // Lowercase phone
  if (this.phone && this.isModified('phone')) {
    this.phone = this.phone.replace(/\D/g, '');
  }

  next();
});

// ============================================================================
// MODEL
// ============================================================================

export const User = model<IUser>('User', UserSchema);
