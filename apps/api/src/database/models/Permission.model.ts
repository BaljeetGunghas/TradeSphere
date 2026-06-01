import mongoose, { Document, Schema } from 'mongoose';

export interface IPermission extends Document {
  code: string;
  name: string;
  description: string;
  category: 'USER' | 'PROVIDER' | 'CLIENT' | 'TRADING' | 'REPORT' | 'SETTINGS' | 'SYSTEM';
  action: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE' | 'EXPORT';
  resource: string;
  createdAt: Date;
  updatedAt: Date;
}

const permissionSchema = new Schema<IPermission>(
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
    category: {
      type: String,
      enum: ['USER', 'PROVIDER', 'CLIENT', 'TRADING', 'REPORT', 'SETTINGS', 'SYSTEM'],
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: ['CREATE', 'READ', 'UPDATE', 'DELETE', 'EXPORT'],
      required: true,
    },
    resource: {
      type: String,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

permissionSchema.index({ category: 1, resource: 1 });
permissionSchema.index({ code: 1 });

export const PermissionModel = mongoose.model<IPermission>('Permission', permissionSchema);
export default PermissionModel;
