export type ProviderStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type KycStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'RESUBMIT';
export type CommissionType = 'PERCENTAGE' | 'FIXED' | 'HYBRID';
export type SubscriptionPlan = 'BASIC' | 'PREMIUM' | 'ENTERPRISE';
export type RiskProfile = 'CONSERVATIVE' | 'MODERATE' | 'AGGRESSIVE';
export type InvestmentExperience = 'BEGINNER' | 'INTERMEDIATE' | 'EXPERT';

export interface Provider {
  id: string;
  userId: string;
  providerCode: string;
  businessName: string;
  displayName: string;
  bio?: string;
  experienceYears: number;
  specializations: string[];
  certifications?: string[];
  languages: string[];
  website?: string;
  profileImage?: string;
  status: ProviderStatus;
  verificationStatus: VerificationStatus;
  isVerified: boolean;
  kycStatus: KycStatus;
  rating: number;
  clientLimit: number;
  activeClientCount: number;
  subscriptionPlan: SubscriptionPlan;
  commissionType: CommissionType;
  commissionValue: number;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    instagram?: string;
    facebook?: string;
  };
  settings?: {
    autoTradeAllocation: boolean;
    maxAllocationPercentage: number;
    minimumCapital: number;
    tradingStartTime: string;
    tradingEndTime: string;
    holidays: string[];
    maxLossPercentage: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  code: string;
  email: string;
  firstName: string;
  lastName: string;
  riskProfile: RiskProfile;
  investmentExperience: InvestmentExperience;
  accountStatus: string;
  kycStatus: KycStatus;
  createdAt: string;
}

export interface ProviderClientMapping {
  id: string;
  providerId: string;
  clientId: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'CLOSED';
  commissionType: CommissionType;
  commissionPercentage?: number;
  commissionFixed?: number;
  statistics: {
    totalTrades: number;
    totalCommission: number;
    clientProfitLoss: number;
    averageTradeSize: number;
    lastTradeAt?: string;
  };
  preferences?: {
    communicationPreference: string;
    reportingFrequency: string;
    autoRenew: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ProviderDashboard {
  provider: Provider;
  capacity: {
    limit: number;
    active: number;
    available: number;
    utilizationPercent: number;
  };
  commission: {
    totalEarned: number;
    pendingPayment: number;
    lastPaymentDate?: string;
  };
  clientMetrics: {
    totalClients: number;
    activeClients: number;
    avgClientReturn: number;
    topPerformer?: {
      clientId: string;
      name: string;
      return: number;
    };
  };
  performance: {
    avgRating: number;
    totalReviews: number;
    successRate: number;
  };
}

export interface Order {
  id: string;
  clientId: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  type: 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT';
  quantity: number;
  price: number;
  status: string;
  createdAt: string;
}

export interface Portfolio {
  id: string;
  clientId: string;
  name: string;
  totalCapital: number;
  currentValue: number;
  gainLoss: number;
  gainLossPercent: number;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}
