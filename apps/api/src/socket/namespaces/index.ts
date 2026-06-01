import { Server } from 'socket.io';
import { setupMarketNamespace } from './market.namespace.js';
import { setupTradingNamespace } from './trading.namespace.js';
import { setupNotificationsNamespace } from './notifications.namespace.js';
import { setupAnalyticsNamespace } from './analytics.namespace.js';
import { setupReportingNamespace } from './reporting.namespace.js';

export function setupNamespaces(io: Server): void {
  setupMarketNamespace(io);
  setupTradingNamespace(io);
  setupNotificationsNamespace(io);
  setupAnalyticsNamespace(io);
  setupReportingNamespace(io);
}

export {
  broadcastPriceUpdate,
} from './market.namespace.js';

export {
  broadcastOrderUpdate,
  broadcastExecutionUpdate,
  broadcastPositionUpdate,
} from './trading.namespace.js';

export {
  broadcastNotification,
  broadcastTenantNotification,
} from './notifications.namespace.js';

export {
  broadcastAnalyticsUpdate,
  broadcastLeaderboardUpdate,
} from './analytics.namespace.js';

export {
  broadcastReportProgress,
  broadcastJobProgress,
  broadcastReportCompletion,
} from './reporting.namespace.js';
