export class ProviderResponseDTO {
  id!: string;
  userId!: string;
  providerCode!: string;
  businessName!: string;
  displayName!: string;
  experienceYears!: number;
  specializations!: string[];
  status!: string;
  isVerified!: boolean;
  kycStatus!: string;
  rating!: number;
  activeClientCount!: number;
  clientLimit!: number;
  createdAt!: Date;
  updatedAt!: Date;
}

export class ProviderDetailDTO {
  id!: string;
  userId!: string;
  providerCode!: string;
  businessName!: string;
  displayName!: string;
  experienceYears!: number;
  specializations!: string[];
  bio?: string;
  profileImage?: string;
  website?: string;
  socialLinks?: any;
  certifications?: string[];
  languages?: string[];
  status!: string;
  verificationStatus!: string;
  isVerified!: boolean;
  kycStatus!: string;
  rating!: number;
  activeClientCount!: number;
  clientLimit!: number;
  subscriptionPlan!: string;
  commissionType!: string;
  commissionValue!: number;
  settings?: any;
  createdAt!: Date;
  updatedAt!: Date;
}

export class CreateProviderRequestDTO {
  userId!: string;
  businessName!: string;
  displayName!: string;
  experienceYears!: number;
  specializations?: string[];
  bio?: string;
  website?: string;
  subscriptionPlan?: string;
  clientLimit?: number;
  commissionType?: string;
  commissionValue?: number;
}

export class UpdateProviderRequestDTO {
  businessName?: string;
  displayName?: string;
  experienceYears?: number;
  specializations?: string[];
  bio?: string;
  profileImage?: string;
  website?: string;
  socialLinks?: any;
  certifications?: string[];
  languages?: string[];
}

export class UpdateStatusRequestDTO {
  status!: string;
}

export class VerifyProviderRequestDTO {
  status!: string;
}

export class UpdateKycRequestDTO {
  status!: string;
}

export class UpdateSettingsRequestDTO {
  autoTradeAllocation?: boolean;
  maxAllocationPercentage?: number;
  minimumCapital?: number;
  tradingStartTime?: string;
  tradingEndTime?: string;
  holidays?: string[];
  maxLossPercentage?: number;
}

export class ProviderListResponseDTO {
  providers!: ProviderResponseDTO[];
  total!: number;
  page!: number;
  limit!: number;
  totalPages!: number;
}

export class ProviderStatisticsDTO {
  total!: number;
  active!: number;
  verified!: number;
  kycApproved!: number;
  averageRating!: number;
}

export class ProviderCapacityDTO {
  clientLimit!: number;
  activeClientCount!: number;
  availableCapacity!: number;
  utilizationPercentage!: number;
}

export class ProviderDashboardDTO {
  providerCode!: string;
  businessName!: string;
  status!: string;
  isVerified!: boolean;
  kycStatus!: string;
  rating!: number;
  capacity!: ProviderCapacityDTO;
  subscriptionPlan!: string;
  commissionType!: string;
  commissionValue!: number;
}

export class ProviderPublicProfileDTO {
  id!: string;
  businessName!: string;
  displayName!: string;
  bio?: string;
  profileImage?: string;
  rating!: number;
  specializations!: string[];
  certifications?: string[];
  website?: string;
  socialLinks?: any;
  experienceYears!: number;
}

export class ProviderExportDTO {
  providerCode!: string;
  businessName!: string;
  displayName!: string;
  experienceYears!: number;
  status!: string;
  isVerified!: boolean;
  kycStatus!: string;
  rating!: number;
  activeClientCount!: number;
  clientLimit!: number;
  createdAt!: Date;
}

export class ProviderSearchResultDTO {
  providers!: ProviderResponseDTO[];
  total!: number;
  page!: number;
  limit!: number;
}
