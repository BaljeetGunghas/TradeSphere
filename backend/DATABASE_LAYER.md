# TradeSphere Database Layer Documentation

## Overview

This document provides a comprehensive reference for the MongoDB database layer implementation of TradeSphere, including all models, schemas, relationships, and indexing strategies.

---

## Project Structure

```
backend/src/
├── domains/
│   ├── auth/
│   │   └── models/
│   │       ├── User.model.ts          # User authentication & profile
│   │       ├── Session.model.ts       # User sessions & tokens
│   │       └── Device.model.ts        # Device tracking
│   │
│   ├── trading/
│   │   ├── order/
│   │   │   └── models/
│   │   │       └── Order.model.ts     # Order management
│   │   ├── position/
│   │   │   └── models/
│   │   │       └── Position.model.ts  # Position tracking
│   │   └── models/
│   │       ├── Trading.models.ts      # Portfolio, Trade, PnL, Execution
│   │       └── Market.models.ts       # Instrument, MarketData, Watchlist
│   │
│   ├── provider/
│   │   └── models/
│   │       └── Provider.models.ts     # Provider, Strategy, CopyTrading
│   │
│   ├── subscription/
│   │   └── models/
│   │       └── Subscription.models.ts # Plans, Subscriptions, Payments, Invoices
│   │
│   └── models.index.ts                # Central model exports
│
└── common/
    ├── validators/
    │   └── index.ts                    # Zod validation schemas
    └── types/
        └── enum.types.ts               # Enum definitions
```

---

## Collections Reference

### Authentication Domain

#### Users Collection (`users`)

**Purpose**: Central user repository with authentication & profile data

**Key Features**:
- Multi-tenant support (tenant_id)
- Soft delete support
- Audit trails (createdBy, updatedBy)
- Email & phone verification tracking
- KYC information (PAN, Aadhaar - encrypted)
- Referral system
- 2FA management

**Primary Indexes**:
- `uuid` (unique)
- `email` (unique per tenant)
- `phone` (unique per tenant)
- `role`, `status` (filtering)
- Compound: `(tenant_id, status, createdAt)`

**Key Methods**:
- `findByEmail(email, tenantId)`
- `findByUuid(uuid, tenantId)`
- `findActive(tenantId)`
- `.toJSON()` - removes sensitive fields

---

#### Sessions Collection (`sessions`)

**Purpose**: JWT token & session management

**Key Features**:
- Access & refresh token storage
- Device information tracking
- Session lifecycle management
- TTL auto-deletion

**Indexes**:
- `uuid` (unique)
- `userId` + `isActive` (query active sessions)
- `refreshToken` (unique, for token validation)
- TTL index on `expiresAt` (auto-delete after 7 days)

**Key Methods**:
- `findByRefreshToken(token, tenantId)`
- `findActiveSessionsByUser(userId, tenantId)`
- `revokeAllUserSessions(userId, tenantId)`
- `.isExpired()`, `.isRefreshTokenExpired()`
- `.updateLastActivity()`

---

#### Devices Collection (`devices`)

**Purpose**: Multi-device tracking for security

**Features**:
- Device fingerprinting
- Push notification tokens
- Last used tracking
- Concurrent session limits

**Indexes**:
- `uuid` (unique)
- `(userId, deviceId)` (unique, device identification)
- `(userId, isActive)` (list active devices)
- Compound: `(tenant_id, userId, isDeleted)`

---

### Trading Domain

#### Orders Collection (`orders`)

**Purpose**: Core trading order management

**Key Features**:
- Order lifecycle tracking (PENDING → EXECUTED)
- Multiple order types (MARKET, LIMIT, STOP_LOSS, GTT)
- Fee & tax calculation
- External broker order mapping
- Copy trading references (providerId)

**Order Status Flow**:
```
PENDING → ACCEPTED → PARTIALLY_FILLED → EXECUTED
         → REJECTED
         → CANCELLED
         → EXPIRED
```

**Indexes**:
- `uuid` (unique)
- `(tenant_id, userId, status)` (primary query)
- `userId` + `createdAt` (order history)
- `status` (filter open orders)
- `externalOrderId` (broker mapping)
- `providerId` + `createdAt` (copy trading)
- `createdAt` (for archival policies)

**Key Methods**:
- `.isOpen()`, `.isClosed()`, `.isPending()`
- `.getExecutionPercentage()`

---

#### Positions Collection (`positions`)

**Purpose**: Open position tracking with real-time PnL

**Key Features**:
- Net quantity tracking (long/short)
- Average price calculations
- Unrealized PnL (real-time)
- Realized PnL tracking
- Market-to-market updates

**Unique Constraint**:
- One active position per (userId, instrumentId)

**Indexes**:
- `uuid` (unique)
- `(userId, instrumentId)` (unique)
- `(userId, isOpen)` (list open positions)
- `(tenant_id, userId, isOpen)`

**Key Methods**:
- `.updatePrice(price)` - updates currentValue & unrealizedPnL
- `.calculateUnrealizedPnL()`
- `.close()` - marks position closed

---

#### Portfolio Collection (`portfolios`)

**Purpose**: Aggregated portfolio summary per user

**Features**:
- Holdings aggregation
- Total PnL calculation
- Sector diversity analysis
- Asset allocation tracking
- Rebalancing suggestions

**Unique Constraint**:
- One portfolio per (userId)

**Indexes**:
- `uuid` (unique)
- `userId` (unique)
- Compound: `(tenant_id, userId)`

---

#### Trades Collection (`trades`)

**Purpose**: Closed trade tracking for analytics

**Features**:
- Entry & exit tracking
- PnL calculation
- Holding period calculation
- Trade duration analysis
- Trade classification (LONG/SHORT)

**Trade Status Flow**:
```
OPEN → CLOSED
     → CANCELLED
```

**Indexes**:
- `uuid` (unique)
- `(userId, status, entryTime)` (main query)
- `(userId, instrumentId)` (symbol analysis)
- `status` (analytics filtering)

---

#### PnL History Collection (`pnlHistory`)

**Purpose**: Daily PnL snapshots for trend analysis

**Features**:
- Daily opening & closing values
- Cumulative PnL tracking
- Daily statistics (largestGain, largestLoss, winRate)
- Drawdown tracking

**Unique Constraint**:
- One record per (userId, date)

**Indexes**:
- `uuid` (unique)
- `(userId, date)` (unique, daily snapshot)
- `date` (analysis by date)
- TTL: 365*5 years retention

---

#### Order Execution Collection (`orderExecutions`)

**Purpose**: Detailed execution records for audit

**Features**:
- Exact fill prices
- Commission & tax breakdown
- External execution ID mapping
- Timestamp precision

**Indexes**:
- `uuid` (unique)
- `orderId` (execution lookup)
- `(userId, executionTime)` (execution history)
- `(instrumentId, executionTime)` (symbol analytics)

---

### Market Data Domain

#### Instruments Collection (`instruments`)

**Purpose**: Master data for tradable securities

**Features**:
- Security identification (symbol, ISIN)
- Market classification (type, exchange)
- Financial metrics (P/E, market cap, dividend)
- 52-week price ranges
- Lot size & tick size rules

**Indexes**:
- `uuid` (unique)
- `symbol` (unique per exchange)
- `isin` (unique)
- `type` + `exchangeCode` (filter by market)
- `sector` (sector analysis)
- `isActive` (active securities only)

---

#### Market Data Collection (`marketData`)

**Purpose**: OHLC & real-time price data

**Features**:
- OHLC bars (open, high, low, close)
- Volume & open interest
- Bid/ask spreads
- VWAP calculation
- Circuit breaker levels

**Unique Constraint**:
- One bar per (instrumentId, timestamp)

**Indexes**:
- `uuid` (unique)
- `(instrumentId, timestamp)` (unique)
- `(symbol, timestamp)` (quote lookup)
- `timestamp` (time-series queries)
- TTL: 90 days (auto-delete old data)

---

#### Watchlists Collection (`watchlists`)

**Purpose**: User-curated security lists

**Features**:
- Multiple watchlists per user
- Share with other users
- Ordering/sorting
- Default watchlist flag

**Indexes**:
- `uuid` (unique)
- `(tenant_id, userId, isDeleted)`
- `(userId, isDefault)`
- `isShared` (shared watchlists)

---

### Provider Ecosystem

#### Providers Collection (`providers`)

**Purpose**: Service provider profiles & performance

**Features**:
- Provider profile & bio
- Performance metrics (Sharpe, XIRR, drawdown)
- Verification & KYC status
- Risk management settings
- Bank details (encrypted)

**Indexes**:
- `uuid` (unique)
- `userId` (unique)
- `status` + `verificationStatus`
- `rating` (descending - top providers)
- `followers` (most followed)
- `performance.sharpeRatio` (best risk-adjusted)

---

#### Provider Strategies Collection (`providerStrategies`)

**Purpose**: Provider trading strategy definitions

**Features**:
- Strategy details & rules
- Risk parameters
- Trading hours
- Performance tracking
- Instrument coverage

**Indexes**:
- `uuid` (unique)
- `providerId` (provider's strategies)
- `category` (strategy type filtering)

---

#### Copy Trading Mapping Collection (`providerClientsMapping`)

**Purpose**: Provider ↔ Client copy trading relationships

**Features**:
- Allocation percentage (% to replicate)
- Copy status (ACTIVE, PAUSED, STOPPED)
- Trade replication statistics
- Client PnL tracking

**Unique Constraint**:
- One subscription per (providerId, clientId)

**Indexes**:
- `uuid` (unique)
- `(providerId, clientId)` (unique)
- `(providerId, status)` (active subscriptions)
- `clientId` (client's subscriptions)

---

### Subscription & Payment

#### Subscription Plans Collection (`subscriptionPlans`)

**Purpose**: Available subscription tier definitions

**Features**:
- Plan tiers (FREE, BASIC, PRO, ENTERPRISE)
- Pricing & billing cycles
- Feature list & limits
- Display ordering

**Indexes**:
- `uuid` (unique)
- `planName` (unique)
- `tier` (plan lookup)
- `isActive` (active plans)

---

#### Subscriptions Collection (`subscriptions`)

**Purpose**: User subscription lifecycle

**Features**:
- Active subscriptions per user
- Auto-renewal settings
- Next billing date tracking
- Coupon tracking
- Cancellation tracking

**Indexes**:
- `uuid` (unique)
- `(userId, status)` (user's subscriptions)
- `(status, nextBillingDate)` (renewal jobs)
- `nextBillingDate` (renewal scheduler)

---

#### Payments Collection (`payments`)

**Purpose**: Payment transaction records

**Features**:
- Payment status tracking
- Gateway integration (Stripe, Razorpay)
- Retry logic & tracking
- Refund management

**Indexes**:
- `uuid` (unique)
- `(userId, createdAt)` (payment history)
- `status` (filter by status)
- `subscriptionId` (subscription payments)
- `gatewayTransactionId` (unique, gateway mapping)

---

#### Invoices Collection (`invoices`)

**Purpose**: Billing document generation

**Features**:
- Invoice numbering
- Line items & tax breakdown
- Billing period tracking
- Invoice status (DRAFT, ISSUED, PAID, OVERDUE)

**Unique Constraint**:
- `invoiceNumber` (unique)

**Indexes**:
- `uuid` (unique)
- `invoiceNumber` (unique)
- `(userId, createdAt)` (invoice history)
- `status` (filter by status)
- `dueDate` (overdue tracking)

---

## Indexing Strategy

### Index Categories

**1. Identity Indexes**
- Ensure uniqueness of business identifiers
- Example: `uuid`, `email`, `symbol`

**2. Tenant Isolation Indexes**
- Enable efficient multi-tenant queries
- Pattern: `(tenant_id, ...other_fields)`

**3. Query Performance Indexes**
- Optimize common access patterns
- Pattern: `(query_field, sort_field)`

**4. Composite/Compound Indexes**
- Optimize complex queries
- Pattern: `(field1: 1, field2: -1, field3: 1)`

**5. TTL Indexes**
- Auto-delete expired documents
- Example: Sessions expire after 7 days

### Index Naming Convention

```
IndexName = Collection + "_" + Field1 + "_" + Field2 + "_" + Direction

Examples:
- orders_userId_status_1 (ascending)
- marketData_timestamp_-1 (descending)
- subscriptions_nextBillingDate_1_expires
```

---

## Relationships & Foreign Keys

### Reference Pattern

All references use Mongoose `.ref()` for population:

```typescript
// Example: Order references Instrument
instrumentId: {
  type: Schema.Types.ObjectId,
  required: true,
  ref: 'Instrument',
}

// Query with population
const order = await Order.findById(id).populate('instrumentId');
```

### Common Relationships

| From | To | Field | Cardinality |
|------|----|----|---|
| Order | Instrument | instrumentId | N:1 |
| Position | Instrument | instrumentId | N:1 |
| Trade | Order | entryOrderId, exitOrderId | N:1 |
| Portfolio | Position | (aggregated) | 1:N |
| CopyTrading | Provider | providerId | N:1 |
| CopyTrading | User | clientId | N:1 |
| Subscription | Plan | planId | N:1 |
| Payment | Subscription | subscriptionId | N:1 |
| Invoice | Subscription | subscriptionId | N:1 |
| Invoice | Payment | paymentId | N:1 |

---

## Multi-Tenancy Isolation

### Core Principle

Every isolated collection includes `tenant_id` as a required, indexed field:

```typescript
tenant_id: {
  type: Schema.Types.ObjectId,
  required: true,
  index: true,
  ref: 'Tenant',
}
```

### Isolation Pattern

All queries must include tenant_id filter:

```typescript
// ❌ WRONG - Cross-tenant data leak risk
db.orders.find({ status: "OPEN" });

// ✅ CORRECT - Tenant isolated
db.orders.find({ 
  tenant_id: ObjectId("..."), 
  status: "OPEN" 
});
```

### Shared Collections

These collections share data across tenants:
- users (but filtered by subscription)
- roles
- permissions
- subscriptionPlans
- instruments
- marketData

---

## Data Retention Policies

| Collection | Retention | Strategy |
|-----------|-----------|----------|
| marketData | 90 days | TTL Index auto-delete |
| auditLogs | 7 years | Manual archival |
| sessions | 7 days | TTL Index auto-delete |
| pnlHistory | 5 years | Configurable |
| orderExecutions | 5 years | Archived quarterly |
| activityLogs | 180 days | TTL Index auto-delete |

---

## Soft Delete Strategy

All user-facing collections support soft delete:

```typescript
{
  isDeleted: { type: Boolean, default: false, index: true },
  deletedAt: { type: Date, sparse: true },
  deletedBy: { type: ObjectId, sparse: true, ref: 'User' },
}
```

### Query Pattern

```typescript
// Only active records
db.orders.find({ 
  tenant_id: tenantId, 
  isDeleted: false 
});

// Include deleted
db.orders.find({ 
  tenant_id: tenantId 
});

// Only deleted
db.orders.find({ 
  tenant_id: tenantId, 
  isDeleted: true 
});
```

---

## Audit Fields

All collections include audit trail support:

```typescript
{
  createdBy: { type: ObjectId, required: true, ref: 'User' },
  updatedBy: { type: ObjectId, sparse: true, ref: 'User' },
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now },
}
```

---

## Validation & Constraints

### Schema Validation

All models use Zod schemas for runtime validation:

```typescript
// File: backend/src/common/validators/index.ts
- PasswordSchema (min 8 chars, uppercase, lowercase, number, special)
- OrderValidationSchema (symbol, quantity, price ranges)
- PortfolioHoldingSchema (quantity, price validation)
- PlanLimitsSchema (positive integers)
- BillingAddressSchema (required fields, postal code format)
```

### Database Constraints

- **Unique Indexes**: email, phone, symbol, isin, invoiceNumber
- **Required Fields**: Enforced at schema level
- **Range Validation**: min/max on numeric fields
- **Enum Validation**: Only valid enum values allowed

---

## Performance Optimization

### Query Optimization Tips

1. **Use Indexes**
   - Always filter on indexed fields first
   - Compound indexes should follow query patterns

2. **Projection**
   - Select only needed fields
   - Exclude sensitive fields (password, secrets)

3. **Pagination**
   - Always paginate large result sets
   - Use `skip()` + `limit()` or keyset pagination

4. **Aggregation Pipeline**
   - Use $match early to reduce documents
   - $project before $group to minimize data

### Connection Pooling

```typescript
// Mongoose auto-manages connection pool
// Default pool size: 10
// Configure in connection string:
mongodb+srv://user:pass@host/db?maxPoolSize=50
```

---

## Backup & Recovery

### Backup Strategy

- Daily automated backups at 2 AM UTC
- Point-in-time recovery: 7 days
- Cross-region replication for disaster recovery

### Data Archival

Collections marked for archival:
- `marketData` (90 days, then delete)
- `auditLogs` (7 years retention)
- `orderExecutions` (5 years)

---

## Migration Strategy

### Schema Changes

1. **Add Field**: Always backward compatible
2. **Remove Field**: Deprecate → Remove in next major version
3. **Rename Field**: Use alias for transition period
4. **Change Type**: Requires data migration script

### Versioning

Each model includes implicit versioning:
```typescript
// Add if needed
schemaVersion: { type: Number, default: 1 }
migratedAt: { type: Date, sparse: true }
```

---

## Monitoring & Observability

### Metrics to Track

- Query performance (p50, p95, p99 latencies)
- Index hit ratio
- Connection pool utilization
- Replication lag
- Document growth rate

### Common Queries for Monitoring

```javascript
// Check index usage
db.orders.aggregate([{ $indexStats: {} }])

// Collection stats
db.orders.stats()

// Check for slow queries
db.system.profile.find({ millis: { $gt: 100 } })
```

---

## References

- **Mongoose Documentation**: https://mongoosejs.com/
- **MongoDB Best Practices**: https://docs.mongodb.com/manual/
- **Schema Design**: https://docs.mongodb.com/manual/core/schema-validation/
- **Indexing**: https://docs.mongodb.com/manual/indexes/
