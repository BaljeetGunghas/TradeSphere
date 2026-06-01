# @repo/api-sdk

TradeSphere API SDK - A comprehensive TypeScript client library for the TradeSphere API.

## Installation

```bash
pnpm add @repo/api-sdk
```

## Quick Start

```typescript
import { TradeSphere } from '@repo/api-sdk';

const sdk = new TradeSphere({
  baseURL: 'https://api.tradesphere.com',
});

// Login
const loginResponse = await sdk.auth.login({
  email: 'user@example.com',
  password: 'password',
});

// Get user profile
const profile = await sdk.auth.getProfile();

// Get portfolios
const portfolios = await sdk.portfolio.getPortfolios();

// Create an order
const order = await sdk.trading.createOrder({
  portfolioId: 'portfolio-id',
  symbol: 'RELIANCE',
  side: 'BUY',
  type: 'LIMIT',
  quantity: 10,
  price: 2500,
});
```

## Modules

### Auth Module
Authentication and user management.

```typescript
const auth = sdk.auth;

// Login
await auth.login({ email, password });

// Register
await auth.register({ email, password, firstName, lastName });

// Get profile
await auth.getProfile();

// Change password
await auth.changePassword({ currentPassword, newPassword });

// Logout
await auth.logout();
```

### Trading Module
Order and execution management.

```typescript
const trading = sdk.trading;

// Create order
await trading.createOrder(orderRequest);

// Get orders
await trading.getOrders({ portfolioId });

// Cancel order
await trading.cancelOrder(orderId);

// Get positions
await trading.getPositions({ portfolioId });

// Get executions
await trading.getExecutions({ portfolioId });
```

### Portfolio Module
Portfolio and holding management.

```typescript
const portfolio = sdk.portfolio;

// Create portfolio
await portfolio.createPortfolio({ name, initialCapital });

// Get portfolios
await portfolio.getPortfolios();

// Get holdings
await portfolio.getHoldings({ portfolioId });

// Add cash
await portfolio.addCash({ portfolioId, amount });

// Get allocation
await portfolio.getAllocation({ portfolioId });
```

### Market Module
Market data and instruments.

```typescript
const market = sdk.market;

// Get quote
await market.getQuote('RELIANCE');

// Get quotes
await market.getQuotes({ symbols: ['RELIANCE', 'TCS'] });

// Get instruments
await market.getInstruments();

// Get market status
await market.getMarketStatus();

// Search symbols
await market.searchSymbols({ query: 'TCS' });
```

### Analytics Module
Analytics and leaderboards.

```typescript
const analytics = sdk.analytics;

// Get leaderboard
await analytics.getLeaderboard({ period: '1M' });

// Get user rank
await analytics.getUserRank('1M');

// Get portfolio analytics
await analytics.getPortfolioAnalytics(portfolioId);

// Compare portfolios
await analytics.comparePortfolios(portfolio1Id, portfolio2Id);
```

### Reporting Module
Report generation and management.

```typescript
const reporting = sdk.reporting;

// Generate report
await reporting.generateReport({
  type: 'PORTFOLIO_SUMMARY',
  portfolioId,
  startDate,
  endDate,
});

// Get reports
await reporting.getReports();

// Download report
await reporting.downloadReport(reportId, 'PDF');

// Schedule report
await reporting.scheduleReport({
  type: 'PERFORMANCE',
  frequency: 'MONTHLY',
});
```

### Competition Module
Competition management.

```typescript
const competition = sdk.competition;

// Get competitions
await competition.getCompetitions();

// Join competition
await competition.joinCompetition({
  competitionId,
  portfolioId,
});

// Get leaderboard
await competition.getCompetitionLeaderboard({ competitionId });
```

### Learning Module
Educational content and courses.

```typescript
const learning = sdk.learning;

// Get courses
await learning.getCourses();

// Enroll in course
await learning.enrollCourse(courseId);

// Get lessons
await learning.getLessons({ courseId });

// Complete lesson
await learning.completeLesson({ courseId, lessonId });

// Submit quiz
await learning.submitQuiz(courseId, { quizId, answers });

// Get certificates
await learning.getMyCertificates();
```

### Real-Time Module
Real-time data via WebSockets.

```typescript
const realTime = sdk.realTime;

// Connect
await realTime.connect();

// Subscribe to market quotes
realTime.subscribeToMarketQuotes(['RELIANCE', 'TCS'], (data) => {
  console.log('Price update:', data);
});

// Subscribe to portfolio updates
realTime.subscribeToPortfolio(portfolioId, (data) => {
  console.log('Portfolio update:', data);
});

// Subscribe to order updates
realTime.subscribeToOrders(portfolioId, (data) => {
  console.log('Order execution:', data);
});

// Disconnect
realTime.disconnect();
```

## Advanced Configuration

```typescript
const sdk = new TradeSphere({
  baseURL: 'https://api.tradesphere.com',
  apiPrefix: '/api/v1',           // Custom API prefix
  timeout: 60000,                 // Request timeout in ms
  token: 'your-auth-token',       // Initial token
  socketPath: '/socket.io',       // WebSocket path
});

// Update token
sdk.getClient().setToken('new-token');
```

## Error Handling

All SDK methods throw errors that can be caught:

```typescript
try {
  await sdk.trading.createOrder(orderRequest);
} catch (error) {
  if (error.response?.status === 401) {
    console.log('Unauthorized - login required');
  } else {
    console.log('Error:', error.message);
  }
}
```

## Type Safety

The SDK is fully typed with TypeScript:

```typescript
import type {
  Order,
  Portfolio,
  MarketQuote,
  PerformanceMetrics,
} from '@repo/api-sdk';

const portfolio: Portfolio = await sdk.portfolio.getPortfolio(id);
const quote: MarketQuote = await sdk.market.getQuote('RELIANCE');
```

## Testing

```bash
pnpm test
```

## API Documentation

For detailed API documentation, visit: https://api.tradesphere.com/docs

## License

MIT
