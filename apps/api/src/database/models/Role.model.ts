import mongoose, { Document, Schema } from 'mongoose';
import type { UserRole } from '@repo/types';

export interface IRole extends Document {
  code: UserRole;
  name: string;
  description: string;
  permissions: string[];
  isSystemRole: boolean;
  isActive: boolean;
  priority: number;
  tenantId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const roleSchema = new Schema<IRole>(
  {
    code: {
      type: String,
      unique: true,
      required: true,
      uppercase: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: String,
    permissions: {
      type: [String],
      default: [],
      index: true,
    },
    isSystemRole: {
      type: Boolean,
      default: false,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    priority: {
      type: Number,
      default: 0,
      index: true,
    },
    tenantId: {
      type: String,
      index: true,
      sparse: true,
    },
  },
  { timestamps: true }
);

roleSchema.index({ code: 1, isActive: 1 });
roleSchema.index({ tenantId: 1, isActive: 1 });
roleSchema.index({ isSystemRole: 1, isActive: 1 });

export const RoleModel = mongoose.model<IRole>('Role', roleSchema);
export default RoleModel;
