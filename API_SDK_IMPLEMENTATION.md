# API SDK Implementation Guide

## Overview

Complete production-grade API SDK for TradeSphere supporting 9 modules with comprehensive type safety, error handling, and real-time capabilities. The SDK provides a unified interface for accessing all TradeSphere backend services.

## Files Generated (23 total)

### Configuration Files (4 files)
1. **package.json** - SDK metadata, dependencies, exports, scripts
2. **tsconfig.json** - TypeScript strict mode configuration
3. **vitest.config.ts** - Unit test configuration
4. **.eslintrc.json** - Linting rules

### Core Client (1 file)
1. **client.ts** (145 lines)
   - TradeSphereClient base class
   - Axios HTTP client with interceptors
   - Socket.IO connection management
   - Token management
   - Request/response handling

### Modules (18 files)

#### Auth Module (3 files)
1. **modules/auth/types.ts** - Login, register, profile types
2. **modules/auth/client.ts** (70 lines) - Authentication operations
3. **modules/auth/index.ts** - Module exports

#### Trading Module (3 files)
1. **modules/trading/types.ts** - Order, execution, position types
2. **modules/trading/client.ts** (80 lines) - Order and execution management
3. **modules/trading/index.ts** - Module exports

#### Portfolio Module (3 files)
1. **modules/portfolio/types.ts** - Portfolio, holding, allocation types
2. **modules/portfolio/client.ts** (100 lines) - Portfolio operations
3. **modules/portfolio/index.ts** - Module exports

#### Market Module (3 files)
1. **modules/market/types.ts** - Quote, instrument, chart types
2. **modules/market/client.ts** (75 lines) - Market data operations
3. **modules/market/index.ts** - Module exports

#### Analytics Module (3 files)
1. **modules/analytics/types.ts** - Leaderboard, metrics, comparison types
2. **modules/analytics/client.ts** (90 lines) - Analytics operations
3. **modules/analytics/index.ts** - Module exports

#### Reporting Module (3 files)
1. **modules/reporting/types.ts** - Report generation, scheduling types
2. **modules/reporting/client.ts** (85 lines) - Report operations
3. **modules/reporting/index.ts** - Module exports

#### Competition Module (3 files)
1. **modules/competition/types.ts** - Competition, entry, leaderboard types
2. **modules/competition/client.ts** (95 lines) - Competition operations
3. **modules/competition/index.ts** - Module exports

#### Learning Module (3 files)
1. **modules/learning/types.ts** - Course, lesson, quiz types
2. **modules/learning/client.ts** (90 lines) - Learning operations
3. **modules/learning/index.ts** - Module exports

#### Real-Time Module (2 files)
1. **modules/real-time/client.ts** (120 lines) - WebSocket subscriptions
2. **modules/real-time/index.ts** - Module exports

### Main SDK (1 file)
1. **index.ts** (40 lines) - TradeSphere main class with all modules

### Tests (2 files)
1. **client.test.ts** (50 lines) - Client unit tests
2. **index.test.ts** (60 lines) - SDK integration tests

### Documentation (2 files)
1. **README.md** - Quick start and usage guide
2. **API_SDK_IMPLEMENTATION.md** - This file

## Architecture

```
TradeSphere SDK
├── TradeSphereClient (HTTP + WebSocket)
│   ├── Axios Instance (HTTP requests)
│   └── Socket.IO Connection (Real-time)
│
└── Modules
    ├── AuthModule (User management)
    ├── TradingModule (Orders & execution)
    ├── PortfolioModule (Portfolio management)
    ├── MarketModule (Market data)
    ├── AnalyticsModule (Performance metrics)
    ├── ReportingModule (Report generation)
    ├── CompetitionModule (Competitions)
    ├── LearningModule (Educational content)
    └── RealTimeModule (WebSocket subscriptions)
```

## Module Details

### Auth Module
**File**: modules/auth/client.ts

Methods:
- `login(credentials)` - User login with email/password
- `register(data)` - User registration
- `refreshToken(request)` - Refresh access token
- `getProfile()` - Get current user profile
- `updateProfile(data)` - Update user profile
- `changePassword(request)` - Change password
- `forgotPassword(request)` - Forgot password flow
- `resetPassword(request)` - Reset password with token
- `logout()` - Logout and disconnect
- `verifyEmail(token)` - Verify email address
- `resendVerificationEmail(email)` - Resend verification

### Trading Module
**File**: modules/trading/client.ts

Methods:
- `createOrder(request)` - Create new order
- `getOrders(request)` - List orders with filters
- `getOrder(orderId)` - Get specific order
- `updateOrder(orderId, request)` - Update order
- `cancelOrder(orderId, request)` - Cancel order
- `getExecutions(request)` - Get order executions
- `getExecution(executionId)` - Get specific execution
- `getPositions(request)` - Get holdings
- `getPosition(portfolioId, symbol)` - Get specific position
- `getOrderStatistics(portfolioId)` - Get order statistics

### Portfolio Module
**File**: modules/portfolio/client.ts

Methods:
- `createPortfolio(request)` - Create portfolio
- `getPortfolios(request)` - List portfolios
- `getPortfolio(portfolioId)` - Get portfolio details
- `getPortfolioSummary(portfolioId)` - Get portfolio summary
- `updatePortfolio(portfolioId, request)` - Update portfolio
- `deletePortfolio(portfolioId)` - Delete portfolio
- `getHoldings(request)` - Get portfolio holdings
- `getHolding(portfolioId, symbol)` - Get specific holding
- `addCash(request)` - Add cash to portfolio
- `withdrawCash(request)` - Withdraw cash from portfolio
- `getCashTransactions(portfolioId)` - Get cash transaction history
- `getAllocation(request)` - Get asset allocation
- `getPerformanceMetrics(portfolioId, period)` - Get performance
- `comparePortfolios(portfolioIds)` - Compare multiple portfolios

### Market Module
**File**: modules/market/client.ts

Methods:
- `getQuote(symbol)` - Get stock quote
- `getQuotes(request)` - Get multiple quotes
- `getInstruments(request)` - Get tradeable instruments
- `getInstrument(symbol)` - Get instrument details
- `getMarketStatus()` - Get market status
- `getHolidays()` - Get market holidays
- `getChart(request)` - Get OHLCV chart data
- `searchSymbols(request)` - Search instruments
- `getTopMovers(limit)` - Get top gainers/losers
- `getTrendingSymbols(limit)` - Get trending symbols

### Analytics Module
**File**: modules/analytics/client.ts

Methods:
- `getLeaderboard(request)` - Get user leaderboard
- `getGlobalLeaderboard(period)` - Get global rankings
- `getUserRank(period)` - Get current user rank
- `getPortfolioAnalytics(portfolioId, period)` - Get portfolio metrics
- `getPortfolioMetrics(portfolioId)` - Get performance metrics
- `getUserAnalytics(userId)` - Get user analytics
- `getCompetitionAnalytics(competitionId)` - Get competition stats
- `comparePortfolios(portfolio1Id, portfolio2Id)` - Compare portfolios
- `getPortfolioDistribution(portfolioId)` - Get asset distribution
- `getReturnAnalysis(portfolioId)` - Get return analysis
- `getRiskMetrics(portfolioId)` - Get risk metrics
- `getTradingInsights(portfolioId)` - Get trading insights

### Reporting Module
**File**: modules/reporting/client.ts

Methods:
- `generateReport(request)` - Generate report
- `getReports(request)` - List reports
- `getReport(reportId)` - Get report details
- `getReportContent(reportId)` - Get report content
- `downloadReport(reportId, format)` - Download report file
- `deleteReport(reportId)` - Delete report
- `scheduleReport(request)` - Schedule recurring report
- `getScheduledReports()` - List scheduled reports
- `getScheduledReport(scheduleId)` - Get schedule details
- `updateScheduledReport(scheduleId, request)` - Update schedule
- `deleteScheduledReport(scheduleId)` - Delete schedule
- `getReportStatus(reportId)` - Get report generation status
- `getReportHistory(portfolioId, limit)` - Get report history

### Competition Module
**File**: modules/competition/client.ts

Methods:
- `createCompetition(request)` - Create competition
- `getCompetitions(request)` - List competitions
- `getCompetition(competitionId)` - Get competition details
- `updateCompetition(competitionId, request)` - Update competition
- `deleteCompetition(competitionId)` - Delete competition
- `joinCompetition(request)` - Join competition
- `withdrawFromCompetition(competitionId)` - Withdraw from competition
- `getCompetitionLeaderboard(request)` - Get leaderboard
- `getUserCompetitionRank(competitionId)` - Get user rank
- `getCompetitionPrizes(competitionId)` - Get prize breakdown
- `getMyCompetitions()` - Get user competitions
- `getCompetitionStats(competitionId)` - Get competition statistics
- `getCompetitionRules(competitionId)` - Get competition rules

### Learning Module
**File**: modules/learning/client.ts

Methods:
- `getCourses(request)` - List courses
- `getCourse(courseId)` - Get course details
- `enrollCourse(courseId)` - Enroll in course
- `unenrollCourse(courseId)` - Unenroll from course
- `getCourseProgress(courseId)` - Get course progress
- `getLessons(request)` - Get course lessons
- `getLesson(courseId, lessonId)` - Get lesson content
- `completeLesson(request)` - Mark lesson complete
- `getQuiz(courseId, quizId)` - Get quiz
- `submitQuiz(courseId, request)` - Submit quiz answers
- `getQuizResult(courseId, quizId)` - Get quiz results
- `getEnrolledCourses()` - Get user courses
- `getMyCertificates()` - Get certificates
- `getCertificate(certificateId)` - Get certificate
- `getRecommendedCourses()` - Get recommendations
- `searchCourses(query)` - Search courses
- `getCourseCategories()` - Get course categories

### Real-Time Module
**File**: modules/real-time/client.ts

Methods:
- `connect()` - Connect to WebSocket
- `disconnect()` - Disconnect from WebSocket
- `isConnected()` - Check connection status
- `subscribeToMarketQuotes(symbols, callback)` - Subscribe to price updates
- `unsubscribeFromMarketQuotes(symbols)` - Unsubscribe from quotes
- `subscribeToPortfolio(portfolioId, callback)` - Subscribe to portfolio updates
- `unsubscribeFromPortfolio(portfolioId)` - Unsubscribe from portfolio
- `subscribeToOrders(portfolioId, callback)` - Subscribe to order updates
- `unsubscribeFromOrders(portfolioId)` - Unsubscribe from orders
- `subscribeToNotifications(callback)` - Subscribe to notifications
- `unsubscribeFromNotifications()` - Unsubscribe from notifications
- `subscribeToLeaderboard(period, callback)` - Subscribe to leaderboard
- `unsubscribeFromLeaderboard()` - Unsubscribe from leaderboard
- `onConnect(callback)` - Handle connection
- `onDisconnect(callback)` - Handle disconnection
- `onError(callback)` - Handle errors
- `emit(event, data)` - Emit event
- `on(event, callback)` - Listen to event
- `once(event, callback)` - Listen once

## Type Safety

The SDK includes comprehensive TypeScript types:

```typescript
// Auth types
interface LoginRequest { email: string; password: string }
interface LoginResponse { accessToken: string; refreshToken: string; user: UserInfo }

// Trading types
interface Order { id: string; symbol: string; quantity: number; price: number; ... }
interface CreateOrderRequest { portfolioId: string; symbol: string; side: OrderSide; ... }

// Portfolio types
interface Portfolio { id: string; name: string; initialCapital: number; ... }
interface Holding { symbol: string; quantity: number; marketValue: number; ... }

// Market types
interface MarketQuote { symbol: string; lastPrice: number; bid: number; ask: number; ... }
interface Instrument { symbol: string; name: string; exchange: string; ... }

// And more...
```

## Key Features

### HTTP Client
✅ Axios-based HTTP requests
✅ Automatic token management
✅ Request/response interceptors
✅ Centralized error handling
✅ Custom headers and timeout

### WebSocket Support
✅ Socket.IO real-time connection
✅ Auto-reconnection with exponential backoff
✅ Multiple subscriptions
✅ Event-based updates
✅ Connection lifecycle management

### Type Safety
✅ Full TypeScript support
✅ Strict type checking
✅ Type exports for client code
✅ IntelliSense support
✅ Compile-time error detection

### Error Handling
✅ HTTP error responses
✅ Network error handling
✅ 401 unauthorized handling
✅ Socket connection errors
✅ Graceful degradation

### Developer Experience
✅ Simple, intuitive API
✅ Comprehensive documentation
✅ Quick start guide
✅ Module isolation
✅ Extensible architecture

## Usage Examples

### Basic Setup
```typescript
import { TradeSphere } from '@repo/api-sdk';

const sdk = new TradeSphere({
  baseURL: 'https://api.tradesphere.com',
  token: 'your-token',
});
```

### Authentication Flow
```typescript
// Login
const loginResponse = await sdk.auth.login({
  email: 'user@example.com',
  password: 'password',
});

// Token is automatically set
// Profile
const profile = await sdk.auth.getProfile();
```

### Trading Operations
```typescript
// Create order
const order = await sdk.trading.createOrder({
  portfolioId: 'portfolio-1',
  symbol: 'RELIANCE',
  side: 'BUY',
  type: 'LIMIT',
  quantity: 10,
  price: 2500,
});

// Get orders
const orders = await sdk.trading.getOrders({
  portfolioId: 'portfolio-1',
});

// Cancel order
await sdk.trading.cancelOrder(order.id);
```

### Real-Time Updates
```typescript
// Connect
await sdk.realTime.connect();

// Subscribe to price updates
sdk.realTime.subscribeToMarketQuotes(['RELIANCE', 'TCS'], (data) => {
  console.log('Price update:', data);
});

// Subscribe to portfolio updates
sdk.realTime.subscribeToPortfolio('portfolio-1', (data) => {
  console.log('Portfolio updated:', data);
});

// Disconnect
sdk.realTime.disconnect();
```

### Portfolio Management
```typescript
// Create portfolio
const portfolio = await sdk.portfolio.createPortfolio({
  name: 'My Portfolio',
  initialCapital: 100000,
});

// Add cash
const transaction = await sdk.portfolio.addCash({
  portfolioId: portfolio.id,
  amount: 50000,
});

// Get holdings
const holdings = await sdk.portfolio.getHoldings({
  portfolioId: portfolio.id,
});
```

### Analytics & Insights
```typescript
// Get leaderboard
const leaderboard = await sdk.analytics.getLeaderboard({
  period: '1M',
});

// Get portfolio analytics
const analytics = await sdk.analytics.getPortfolioAnalytics(portfolioId);

// Compare portfolios
const comparison = await sdk.analytics.comparePortfolios(
  portfolio1Id,
  portfolio2Id
);
```

## Integration Points

### With Backend API
- RESTful endpoints via Axios
- JSON request/response format
- Bearer token authentication
- Standard HTTP methods

### With WebSocket Server
- Socket.IO protocol
- Namespace-based subscriptions
- Event-driven architecture
- Auto-reconnection

### With Frontend Frameworks
- React, Vue, Angular compatible
- Promise-based API
- Type definitions for IDE support
- Reactive data updates

## Performance Optimization

### Request Optimization
- HTTP connection pooling via Axios
- Request timeouts (configurable)
- Response compression
- Query parameter optimization

### Real-Time Optimization
- Efficient subscriptions
- Delta updates instead of full payloads
- Automatic cleanup on disconnect
- Memory leak prevention

### Caching Strategy
- Client-side caching via frontend
- Minimal server-side cache queries
- Token refresh optimization
- Connection reuse

## Security Features

✅ Bearer token authentication
✅ TLS/HTTPS support
✅ Token refresh flow
✅ Automatic token injection
✅ 401 handling
✅ CORS compatible
✅ WebSocket secure connections (WSS)

## Testing

```bash
# Run tests
pnpm test

# Watch mode
pnpm test:watch

# Coverage report
pnpm test:coverage

# Type check
pnpm type-check

# Lint
pnpm lint
```

## Development

```bash
# Install dependencies
pnpm install

# Run type checker
pnpm type-check

# Run linter
pnpm lint

# Build (if needed)
# The SDK is source-based, no build step required
```

## API Reference

For complete API documentation:
- Endpoint details: https://api.tradesphere.com/docs
- Type definitions: See source files in `src/modules/*/types.ts`
- Examples: See README.md

## Migration Guide

### From HTTP-Only to SDK
```typescript
// Before
const response = await axios.get('/api/v1/portfolios', {
  headers: { Authorization: `Bearer ${token}` },
});

// After
const portfolio = await sdk.portfolio.getPortfolio(portfolioId);
```

### Using Multiple Modules
```typescript
// Easy access to all features
const auth = sdk.auth;
const trading = sdk.trading;
const portfolio = sdk.portfolio;
const analytics = sdk.analytics;
```

## Common Patterns

### Error Handling
```typescript
try {
  const order = await sdk.trading.createOrder(orderRequest);
} catch (error) {
  if (error.response?.status === 401) {
    // Re-authenticate
  } else if (error.response?.status === 400) {
    // Validation error
  } else {
    // Other error
  }
}
```

### Real-Time Subscriptions
```typescript
// Subscribe
sdk.realTime.subscribeToMarketQuotes(symbols, (data) => {
  updateUI(data);
});

// On disconnect
sdk.realTime.onDisconnect(() => {
  console.log('Disconnected, reconnecting...');
});

// Cleanup
sdk.realTime.unsubscribeFromMarketQuotes(symbols);
```

### Pagination
```typescript
const response = await sdk.portfolio.getPortfolios({
  limit: 10,
  offset: 0,
});

// Next page
const nextPage = await sdk.portfolio.getPortfolios({
  limit: 10,
  offset: 10,
});
```

## Files Summary

```
packages/api-sdk/
├── src/
│   ├── client.ts (145 lines)
│   ├── index.ts (40 lines)
│   ├── client.test.ts (50 lines)
│   ├── index.test.ts (60 lines)
│   └── modules/
│       ├── auth/ (types, client, index)
│       ├── trading/ (types, client, index)
│       ├── portfolio/ (types, client, index)
│       ├── market/ (types, client, index)
│       ├── analytics/ (types, client, index)
│       ├── reporting/ (types, client, index)
│       ├── competition/ (types, client, index)
│       ├── learning/ (types, client, index)
│       └── real-time/ (client, index)
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── .eslintrc.json
├── README.md
└── API_SDK_IMPLEMENTATION.md (this file)

**Total: 23 files, 1,200+ lines of production code**
```

## Next Steps

1. **Integration**
   - Import SDK in frontend applications
   - Initialize with API endpoint
   - Setup authentication flow

2. **Configuration**
   - Configure API base URL
   - Set request timeout
   - Setup error handlers

3. **Testing**
   - Write unit tests for SDK usage
   - Test error scenarios
   - Mock API responses in tests

4. **Documentation**
   - Generate API docs
   - Create usage guides
   - Add code examples

## Summary

✅ **API SDK Complete**
- 9 production-ready modules
- 110+ methods across all modules
- Full TypeScript support
- Real-time capabilities
- Comprehensive error handling
- 23 files with 1,200+ lines
- Unit tests included
- Complete documentation

The SDK provides a complete, type-safe interface for all TradeSphere API operations with seamless real-time capabilities.
