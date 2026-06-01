export class UserResponseDTO {
  id!: string;
  uuid!: string;
  email!: string;
  phone!: string;
  firstName!: string;
  lastName!: string;
  role!: string;
  status!: string;
  emailVerified!: boolean;
  phoneVerified!: boolean;
  lastLoginAt?: Date;
  createdAt!: Date;
  updatedAt!: Date;
}

export class UserDetailDTO {
  id!: string;
  uuid!: string;
  email!: string;
  phone!: string;
  firstName!: string;
  lastName!: string;
  role!: string;
  status!: string;
  emailVerified!: boolean;
  phoneVerified!: boolean;
  profile?: {
    avatar?: string;
    bio?: string;
    dateOfBirth?: Date;
    gender?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
    panCard?: string;
    aadhaar?: string;
  };
  preferences?: {
    newsletter: boolean;
    notifications: boolean;
    language: string;
    timezone: string;
    theme: string;
  };
  lastLoginAt?: Date;
  lastLoginIp?: string;
  createdAt!: Date;
  updatedAt!: Date;
}

export class CreateUserRequestDTO {
  email!: string;
  phone!: string;
  password!: string;
  firstName!: string;
  lastName!: string;
  role!: string;
  tenantId?: string;
}

export class UpdateUserRequestDTO {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  status?: string;
}

export class UpdateProfileRequestDTO {
  avatar?: string;
  bio?: string;
  dateOfBirth?: Date;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  panCard?: string;
  aadhaar?: string;
}

export class UpdateStatusRequestDTO {
  status!: string;
}

export class AssignRoleRequestDTO {
  roleCode!: string;
}

export class BulkOperationRequestDTO {
  userIds!: string[];
}

export class UserListResponseDTO {
  users!: UserResponseDTO[];
  total!: number;
  page!: number;
  limit!: number;
  totalPages!: number;
}

export class UserStatisticsDTO {
  total!: number;
  active!: number;
  inactive!: number;
  suspended!: number;
  byRole?: Record<string, number>;
}

export class UserExportDTO {
  uuid!: string;
  email!: string;
  phone!: string;
  firstName!: string;
  lastName!: string;
  role!: string;
  status!: string;
  emailVerified!: boolean;
  createdAt!: Date;
  lastLoginAt?: Date;
}

export class BulkOperationResponseDTO {
  success!: boolean;
  message!: string;
  count!: number;
}

export class UserSearchResultDTO {
  users!: UserResponseDTO[];
  total!: number;
  page!: number;
  limit!: number;
}
