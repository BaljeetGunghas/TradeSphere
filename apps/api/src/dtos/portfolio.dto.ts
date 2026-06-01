export class PortfolioResponse {
  _id!: string;
  userId!: string;
  clientId!: string;
  providerId?: string;
  totalCapital!: number;
  availableCapital!: number;
  usedCapital!: number;
  investedCapital!: number;
  marketValue!: number;
  unrealizedPnL!: number;
  realizedPnL!: number;
  dayPnL!: number;
  totalPnL!: number;
  totalPnLPercent!: number;
  portfolioReturn!: number;
  riskScore!: number;
  status!: string;
}

export class HoldingResponse {
  _id!: string;
  portfolioId!: string;
  symbol!: string;
  exchange!: string;
  quantity!: number;
  averagePrice!: number;
  marketPrice!: number;
  marketValue!: number;
  investedValue!: number;
  unrealizedPnL!: number;
  realizedPnL!: number;
  dayPnL!: number;
  weightage!: number;
}

export class PortfolioSummaryResponse {
  portfolio!: PortfolioResponse;
  holdings!: number;
  totalInvested!: number;
  totalMarketValue!: number;
  totalPnL!: number;
  pnlPercent!: number;
  sectorAllocation!: any[];
}

export class PnLSummaryResponse {
  realizedPnL!: number;
  unrealizedPnL!: number;
  dayPnL!: number;
  totalPnL!: number;
}

export class RiskSummaryResponse {
  riskScore!: number;
  level!: 'LOW' | 'MEDIUM' | 'HIGH';
  exposure!: {
    longExposure: number;
    shortExposure: number;
    netExposure: number;
  };
  sectorRisk!: any[];
  concentration!: {
    maxHolding: number;
    level: string;
  };
  metrics!: {
    sharpeRatio: number;
    sortinoRatio: number;
    beta: number;
    alpha: number;
    maxDrawdown: number;
    volatility: number;
  };
}

export class RiskAlertResponse {
  _id!: string;
  clientId?: string;
  portfolioId?: string;
  alertType!: string;
  severity!: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message!: string;
  metric!: string;
  currentValue!: number;
  threshold!: number;
  isActive!: boolean;
}

export class PortfolioAllocationResponse {
  byInstrument!: Array<{
    symbol: string;
    weightage: number;
    marketValue: number;
    pnl: number;
  }>;
  bySector!: any[];
  byExchange!: Array<{
    exchange: string;
    value: number;
    count: number;
  }>;
}

export class PnLTimelineResponse {
  _id!: string;
  date!: Date;
  period!: string;
  realizedPnL!: number;
  unrealizedPnL!: number;
  dayPnL!: number;
  totalPnL!: number;
  totalPnLPercent!: number;
  portfolioValue!: number;
  capitalInvested!: number;
}
