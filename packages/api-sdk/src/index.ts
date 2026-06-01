import { TradeSphereClient, ClientConfig } from './client';
import { AuthModule } from './modules/auth';
import { TradingModule } from './modules/trading';
import { PortfolioModule } from './modules/portfolio';
import { MarketModule } from './modules/market';
import { AnalyticsModule } from './modules/analytics';
import { ReportingModule } from './modules/reporting';
import { CompetitionModule } from './modules/competition';
import { LearningModule } from './modules/learning';
import { RealTimeModule } from './modules/real-time';

export class TradeSphere {
  private client: TradeSphereClient;

  auth: AuthModule;
  trading: TradingModule;
  portfolio: PortfolioModule;
  market: MarketModule;
  analytics: AnalyticsModule;
  reporting: ReportingModule;
  competition: CompetitionModule;
  learning: LearningModule;
  realTime: RealTimeModule;

  constructor(config: ClientConfig) {
    this.client = new TradeSphereClient(config);

    this.auth = new AuthModule(this.client);
    this.trading = new TradingModule(this.client);
    this.portfolio = new PortfolioModule(this.client);
    this.market = new MarketModule(this.client);
    this.analytics = new AnalyticsModule(this.client);
    this.reporting = new ReportingModule(this.client);
    this.competition = new CompetitionModule(this.client);
    this.learning = new LearningModule(this.client);
    this.realTime = new RealTimeModule(this.client);
  }

  getClient(): TradeSphereClient {
    return this.client;
  }
}

export { TradeSphereClient };
export type { ClientConfig };

export * from './modules/auth';
export * from './modules/trading';
export * from './modules/portfolio';
export * from './modules/market';
export * from './modules/analytics';
export * from './modules/reporting';
export * from './modules/competition';
export * from './modules/learning';
export * from './modules/real-time';
