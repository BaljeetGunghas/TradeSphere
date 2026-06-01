export class ProviderClientMappingDTO {
  id!: string;
  providerId!: string;
  clientId!: string;
  provider!: {
    code: string;
    name: string;
  };
  client!: {
    code: string;
    riskProfile: string;
    investmentExperience: string;
  };
  assignmentStatus!: string;
  assignedAt!: Date;
  assignedBy!: string;
  commissionType!: string;
  commissionRate!: number;
  commissionFixed?: number;
  maxCommissionCap?: number;
  createdAt!: Date;
  updatedAt!: Date;
}

export class AssignClientRequestDTO {
  providerId!: string;
  clientId!: string;
  commissionType?: string;
  commissionRate?: number;
  commissionFixed?: number;
  maxCommissionCap?: number;
  performanceFee?: number;
  performanceFeeThreshold?: number;
}

export class UpdateStatusRequestDTO {
  status!: string;
}

export class UpdateCommissionRequestDTO {
  commissionType?: string;
  commissionRate?: number;
  commissionFixed?: number;
  maxCommissionCap?: number;
}

export class RecordTransactionRequestDTO {
  tradeSize!: number;
  commission!: number;
}

export class UpdatePreferencesRequestDTO {
  communicationPreference?: string;
  reportingFrequency?: string;
  autoRenew?: boolean;
}

export class BulkAssignRequestDTO {
  providerId!: string;
  clientIds!: string[];
}

export class MappingListResponseDTO {
  mappings!: ProviderClientMappingDTO[];
  total!: number;
  page!: number;
  limit!: number;
  totalPages!: number;
}

export class ProviderClientsDTO {
  mappings!: ProviderClientMappingDTO[];
  total!: number;
  page!: number;
  limit!: number;
  totalPages!: number;
}

export class ClientProvidersDTO {
  mappings!: ProviderClientMappingDTO[];
  total!: number;
  page!: number;
  limit!: number;
  totalPages!: number;
}

export class MappingStatisticsDTO {
  total!: number;
  active!: number;
  inactive!: number;
  suspended!: number;
  closed!: number;
  totalCommission!: number;
  averageCommissionRate!: number;
  totalTrades!: number;
}

export class ProviderStatisticsDTO {
  totalClients!: number;
  activeClients!: number;
  totalCommissionEarned!: number;
  averageClientProfitLoss!: number;
  totalClientTrades!: number;
}

export class MappingExportDTO {
  providerId!: string;
  clientId!: string;
  providerCode!: string;
  clientCode!: string;
  assignmentStatus!: string;
  commissionType!: string;
  commissionRate!: number;
  totalCommission!: number;
  totalTrades!: number;
  createdAt!: Date;
}
