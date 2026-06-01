/**
 * MODELS INDEX
 * Central export file for all Mongoose models
 */

// ============================================================================
// AUTH MODELS
// ============================================================================

export { User, type IUser } from './auth/models/User.model';
export { Session, type ISession } from './auth/models/Session.model';
export { Device, type IDevice } from './auth/models/Device.model';

// ============================================================================
// TRADING MODELS
// ============================================================================

export { Order, type IOrder, type IOrderCharges } from './trading/order/models/Order.model';
export { Position, type IPosition } from './trading/position/models/Position.model';

// Trading (combined) models
export {
  Portfolio,
  type IPortfolio,
  type IHolding,
  type IPortfolioDiversity,
} from './trading/models/Trading.models';

export {
  Trade,
  type ITrade,
  PnLHistory,
  type IPnLHistory,
  OrderExecution,
  type IOrderExecution,
} from './trading/models/Trading.models';

// ============================================================================
// MARKET MODELS
// ============================================================================

export { Instrument, type IInstrument } from './trading/models/Market.models';
export { MarketData, type IMarketData } from './trading/models/Market.models';
export { Watchlist, type IWatchlist, type IWatchlistInstrument } from './trading/models/Market.models';

// ============================================================================
// PROVIDER MODELS
// ============================================================================

export {
  Provider,
  type IProvider,
  type IProviderPerformance,
} from './provider/models/Provider.models';

export {
  ProviderStrategy,
  type IProviderStrategy,
  type IRiskParameters,
} from './provider/models/Provider.models';

export {
  CopyTradingSubscription,
  type ICopyTradingSubscription,
} from './provider/models/Provider.models';

// ============================================================================
// SUBSCRIPTION & PAYMENT MODELS
// ============================================================================

export {
  SubscriptionPlan,
  type ISubscriptionPlan,
  type IPlanLimits,
  type IFeature,
} from './subscription/models/Subscription.models';

export {
  Subscription,
  type ISubscription,
  type IBillingAddress,
} from './subscription/models/Subscription.models';

export { Payment, type IPayment } from './subscription/models/Subscription.models';
export { Invoice, type IInvoice, type ILineItem } from './subscription/models/Subscription.models';

// ============================================================================
// EXPORTED CONSTANTS FOR RELATIONSHIPS
// ============================================================================

export const COLLECTION_NAMES = {
  // Auth
  USERS: 'users',
  SESSIONS: 'sessions',
  DEVICES: 'devices',

  // Trading
  ORDERS: 'orders',
  ORDER_EXECUTIONS: 'orderExecutions',
  POSITIONS: 'positions',
  PORTFOLIOS: 'portfolios',
  TRADES: 'trades',
  PNL_HISTORY: 'pnlHistory',

  // Market
  INSTRUMENTS: 'instruments',
  MARKET_DATA: 'marketData',
  WATCHLISTS: 'watchlists',

  // Provider
  PROVIDERS: 'providers',
  PROVIDER_STRATEGIES: 'providerStrategies',
  PROVIDER_CLIENTS_MAPPING: 'providerClientsMapping',

  // Subscription
  SUBSCRIPTION_PLANS: 'subscriptionPlans',
  SUBSCRIPTIONS: 'subscriptions',
  PAYMENTS: 'payments',
  INVOICES: 'invoices',
} as const;
