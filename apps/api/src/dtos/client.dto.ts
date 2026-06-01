export class ClientResponseDTO {
  id!: string;
  userId!: string;
  clientCode!: string;
  riskProfile!: string;
  investmentExperience!: string;
  accountStatus!: string;
  kycStatus!: string;
  verificationStatus!: string;
  defaultCapital!: number;
  availableCapital!: number;
  usedCapital!: number;
  portfolioValue!: number;
  profitLoss!: number;
  profitLossPercentage!: number;
  createdAt!: Date;
  updatedAt!: Date;
}

export class ClientDetailDTO extends ClientResponseDTO {
  investmentGoals?: string[];
  tradingExperience!: number;
  preferredSegments?: string[];
  preferredInstruments?: string[];
  subscriptionId?: string;
  providerId?: string;
  settings?: any;
  preferences?: any;
  lastActivityAt?: Date;
}

export class CreateClientRequestDTO {
  userId!: string;
  riskProfile!: string;
  investmentExperience!: string;
  tradingExperience!: number;
  providerId?: string;
  subscriptionId?: string;
  defaultCapital?: number;
}

export class UpdateClientRequestDTO {
  riskProfile?: string;
  investmentExperience?: string;
  investmentGoals?: string[];
  tradingExperience?: number;
  preferredSegments?: string[];
  preferredInstruments?: string[];
}

export class UpdateStatusRequestDTO {
  status!: string;
}

export class VerifyClientRequestDTO {
  status!: string;
}

export class UpdateKycRequestDTO {
  status!: string;
}

export class UpdateRiskProfileRequestDTO {
  riskProfile!: string;
}

export class UpdatePreferencesRequestDTO {
  language?: string;
  timezone?: string;
  reportFrequency?: string;
  autoReinvest?: boolean;
  riskLimit?: number;
  maxTradeSize?: number;
  notificationsEnabled?: boolean;
  emailNotifications?: boolean;
}

export class ClientListResponseDTO {
  clients!: ClientResponseDTO[];
  total!: number;
  page!: number;
  limit!: number;
  totalPages!: number;
}

export class ClientStatisticsDTO {
  total!: number;
  active!: number;
  verified!: number;
  kycApproved!: number;
  totalCapital!: number;
  totalProfitLoss!: number;
}

export class ClientDashboardDTO {
  clientCode!: string;
  riskProfile!: string;
  accountStatus!: string;
  kycStatus!: string;
  verificationStatus!: string;
  defaultCapital!: number;
  availableCapital!: number;
  usedCapital!: number;
  portfolioValue!: number;
  profitLoss!: number;
  profitLossPercentage!: number;
  lastActivityAt?: Date;
}

export class ClientExportDTO {
  clientCode!: string;
  riskProfile!: string;
  investmentExperience!: string;
  accountStatus!: string;
  kycStatus!: string;
  verificationStatus!: string;
  defaultCapital!: number;
  availableCapital!: number;
  usedCapital!: number;
  portfolioValue!: number;
  profitLoss!: number;
  createdAt!: Date;
}
