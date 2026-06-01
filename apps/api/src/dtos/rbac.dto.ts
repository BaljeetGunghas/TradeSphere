export class PermissionDTO {
  id!: string;
  code!: string;
  name!: string;
  description?: string;
  category!: string;
  action!: string;
  resource!: string;
  createdAt!: Date;
  updatedAt!: Date;
}

export class RoleDTO {
  id!: string;
  code!: string;
  name!: string;
  description?: string;
  permissions!: string[];
  isSystemRole!: boolean;
  isActive!: boolean;
  priority!: number;
  tenantId?: string;
  createdAt!: Date;
  updatedAt!: Date;
}

export class RolePermissionDTO {
  id!: string;
  roleId!: string;
  permissionId!: string;
  permissionCode!: string;
  grantedAt!: Date;
  grantedBy?: string;
  revokedAt?: Date;
}

export class CreateRoleRequestDTO {
  code!: string;
  name!: string;
  description?: string;
  permissions?: string[];
}

export class UpdateRoleRequestDTO {
  name?: string;
  description?: string;
}

export class AssignRoleRequestDTO {
  roleCode!: string;
}

export class CheckPermissionRequestDTO {
  permissionCode!: string;
}

export class CheckPermissionResponseDTO {
  hasPermission!: boolean;
}

export class CheckMultiplePermissionsRequestDTO {
  permissionCodes!: string[];
  requireAll?: boolean;
}

export class CheckMultiplePermissionsResponseDTO {
  hasPermissions!: boolean;
}

export class UserPermissionsResponseDTO {
  permissions!: string[];
  role!: string;
}

export class GrantPermissionRequestDTO {
  permissionCode!: string;
}

export class RevokePermissionRequestDTO {
  permissionCode!: string;
}

export class PermissionListResponseDTO {
  permissions!: PermissionDTO[];
  total!: number;
  page?: number;
  limit?: number;
}

export class RoleListResponseDTO {
  roles!: RoleDTO[];
  total!: number;
  page?: number;
  limit?: number;
}

export class CreatePermissionRequestDTO {
  code!: string;
  name!: string;
  description?: string;
  category!: string;
  action!: string;
  resource!: string;
}
