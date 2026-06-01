export class SubscriptionDTO {
  id!: string;
  clientId!: string;
  providerId!: string;
  subscriptionCode!: string;
  plan!: string;
  status!: string;
  monthlyFee!: number;
  maxTrades!: number;
  maxPortfolioValue!: number;
  billingCycle!: string;
  amount!: number;
  nextBillingDate!: Date;
  startDate!: Date;
  endDate?: Date;
  autoRenew!: boolean;
  createdAt!: Date;
  updatedAt!: Date;
}

export class CreateSubscriptionRequestDTO {
  clientId!: string;
  providerId!: string;
  plan!: string;
  billingCycle!: string;
  paymentMethod!: string;
  autoRenew?: boolean;
}

export class UpdateStatusRequestDTO {
  status!: string;
}

export class RecordPaymentRequestDTO {
  amount!: number;
  transactionId!: string;
}

export class UpdateUsageRequestDTO {
  tradesUsed!: number;
  portfolioValueUsed!: number;
}

export class CancelSubscriptionRequestDTO {
  reason?: string;
}

export class UpgradePlanRequestDTO {
  newPlan!: string;
}

export class DowngradePlanRequestDTO {
  newPlan!: string;
}

export class SubscriptionListResponseDTO {
  subscriptions!: SubscriptionDTO[];
  total!: number;
  page!: number;
  limit!: number;
  totalPages!: number;
}

export class SubscriptionDetailDTO extends SubscriptionDTO {
  features?: string[];
  limits?: {
    maxConcurrentTrades: number;
    maxOrderSize: number;
    dailyTradeLimit: number;
    dailyLossLimit: number;
  };
  tradesUsed?: number;
  portfolioValueUsed?: number;
  billingHistory?: Array<{
    date: Date;
    amount: number;
    status: string;
    transactionId?: string;
  }>;
}

export class SubscriptionStatisticsDTO {
  total!: number;
  active!: number;
  paused!: number;
  cancelled!: number;
  expired!: number;
  totalMRR!: number;
  totalARR!: number;
  averageMonthlyFee!: number;
}

export class PlanStatisticsDTO {
  total!: number;
  active!: number;
  totalRevenue!: number;
  averageRevenue!: number;
}

export class SubscriptionExportDTO {
  subscriptionCode!: string;
  clientId!: string;
  providerId!: string;
  plan!: string;
  status!: string;
  billingCycle!: string;
  amount!: number;
  startDate!: Date;
  endDate?: Date;
  autoRenew!: boolean;
  createdAt!: Date;
}
