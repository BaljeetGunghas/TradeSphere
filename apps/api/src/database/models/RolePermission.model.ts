import mongoose, { Document, Schema } from 'mongoose';

export interface IRolePermission extends Document {
  roleId: string;
  permissionId: string;
  permissionCode: string;
  grantedAt: Date;
  revokedAt?: Date;
  grantedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const rolePermissionSchema = new Schema<IRolePermission>(
  {
    roleId: {
      type: String,
      required: true,
      index: true,
    },
    permissionId: {
      type: String,
      required: true,
      index: true,
    },
    permissionCode: {
      type: String,
      required: true,
      index: true,
    },
    grantedAt: {
      type: Date,
      default: Date.now,
    },
    revokedAt: {
      type: Date,
      sparse: true,
    },
    grantedBy: String,
  },
  { timestamps: true }
);

rolePermissionSchema.index({ roleId: 1, permissionId: 1 }, { unique: true, sparse: true });
rolePermissionSchema.index({ roleId: 1, revokedAt: 1 });
rolePermissionSchema.index({ permissionCode: 1, revokedAt: 1 });

export const RolePermissionModel = mongoose.model<IRolePermission>('RolePermission', rolePermissionSchema);
export default RolePermissionModel;
