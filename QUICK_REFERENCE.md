# TradeSphere Database Layer - Quick Reference

## File Locations

```
backend/src/
├── common/types/enum.types.ts           # All enums (100+)
├── config/constants.ts                  # All constants (200+)
├── common/validators/index.ts           # Zod schemas (50+)
├── domains/auth/models/                 # Auth models (3)
├── domains/trading/order/models/        # Order model
├── domains/trading/position/models/     # Position model
├── domains/trading/models/              # Trading models (4)
├── domains/provider/models/             # Provider models (3)
├── domains/subscription/models/         # Subscription models (4)
└── domains/models.index.ts              # Central exports
```

---

## Quick Model Reference

### User Models (3)
```typescript
import { User, Session, Device } from './domains/models.index';

// Create user
const user = await User.create({
  uuid: uuidv4(),
  tenant_id: tenantId,
  firstName, lastName, email, password,
  role: UserRole.CLIENT,
  createdBy: adminId
});

// Find by email
const user = await User.findByEmail(email, tenantId);
```

### Trading Models (7)
```typescript
import { 
  Order, Position, Portfolio, 
  Trade, PnLHistory, OrderExecution 
} from './domains/models.index';

// Place order
const order = await Order.create({
  uuid: uuidv4(),
  tenant_id: tenantId,
  userId, instrumentId, symbol,
  side: OrderSide.BUY,
  orderType: OrderType.MARKET,
  quantity: 10,
  price: 1500.50,
  status: OrderStatus.PENDING,
  createdBy: userId
});

// Get open positions
const positions = await Position.findOpenPositionsByUser(userId, tenantId);

// Update portfolio
await Portfolio.findOneAndUpdate(
  { userId },
  { totalInvested, currentValue, totalPnL },
  { new: true }
);
```

### Market Models (3)
```typescript
import { Instrument, MarketData, Watchlist } from './domains/models.index';

// Get instrument
const instr = await Instrument.findOne({ symbol: 'INFY', isActive: true });

// Latest quote
const quote = await MarketData.findOne(
  { symbol: 'INFY' },
  {},
  { sort: { timestamp: -1 } }
);

// User watchlists
const watchlists = await Watchlist.find({ 
  userId, 
  isDeleted: false 
});
```

### Provider Models (3)
```typescript
import { 
  Provider, 
  ProviderStrategy, 
  CopyTradingSubscription 
} from './domains/models.index';

// Get provider
const provider = await Provider.findByIdAndPopulate(providerId);

// Provider strategies
const strategies = await ProviderStrategy.find({ providerId });

// Copy trading subscriptions
const subs = await CopyTradingSubscription.find({
  providerId,
  status: CopyTradingStatus.ACTIVE
});
```

### Subscription Models (4)
```typescript
import {
  SubscriptionPlan,
  Subscription,
  Payment,
  Invoice
} from './domains/models.index';

// Get active subscription
const sub = await Subscription.findOne({
  userId,
  status: SubscriptionStatus.ACTIVE
});

// Create payment
const payment = await Payment.create({
  uuid: uuidv4(),
  userId,
  amount,
  status: PaymentStatus.INITIATED,
  paymentGateway: PaymentGateway.RAZORPAY,
  gatewayTransactionId
});

// Generate invoice
const invoice = await Invoice.create({
  uuid: uuidv4(),
  invoiceNumber: `INV-${date}-${id}`,
  userId,
  subscriptionId,
  amount,
  totalAmount: amount + taxAmount - discountAmount,
  status: InvoiceStatus.ISSUED
});
```

---

## Enum Quick Reference

### Roles
```typescript
UserRole.SUPER_ADMIN | ADMIN | SERVICE_PROVIDER | CLIENT | SUPPORT | SUB_ADMIN
```

### Order Status
```typescript
OrderStatus.PENDING → ACCEPTED → PARTIALLY_FILLED → EXECUTED
            → REJECTED | CANCELLED | EXPIRED
```

### Subscription Status
```typescript
SubscriptionStatus.ACTIVE | PAUSED | CANCELLED | EXPIRED
```

### Payment Status
```typescript
PaymentStatus.INITIATED → PENDING → SUCCESS
            → FAILED | REFUNDED
```

---

## Common Queries

### Get User with Tenant Isolation
```typescript
const user = await User.findOne({
  uuid: userUuid,
  tenant_id: tenantId,
  isDeleted: false
});
```

### Get Open Orders
```typescript
const orders = await Order.find({
  tenant_id: tenantId,
  userId,
  status: { $in: [OrderStatus.PENDING, OrderStatus.ACCEPTED] },
  isDeleted: false
}).sort({ placedAt: -1 });
```

### Get Holdings (Positions)
```typescript
const holdings = await Position.find({
  tenant_id: tenantId,
  userId,
  isOpen: true
}).populate('instrumentId');
```

### Get Daily PnL
```typescript
const pnl = await PnLHistory.findOne({
  userId,
  tenant_id: tenantId,
  date: {
    $gte: startOfDay,
    $lt: endOfDay
  }
});
```

### Get Provider Performance
```typescript
const provider = await Provider.findOne({
  uuid: providerUuid,
  status: ProviderStatus.ACTIVE,
  verificationStatus: VerificationStatus.VERIFIED
}).lean(); // For read-only queries
```

### Get Active Copy Trading Subscriptions
```typescript
const subscriptions = await CopyTradingSubscription.find({
  providerId,
  status: CopyTradingStatus.ACTIVE
});
```

### Get Subscription Info
```typescript
const subscription = await Subscription.findOne({
  userId,
  status: SubscriptionStatus.ACTIVE
}).populate('planId');
```

---

## Validation Usage

```typescript
import { 
  OrderValidationSchema, 
  PasswordSchema,
  validateData,
  validateDataSafe
} from './common/validators';

// Strict validation (throws error)
try {
  const orderData = await validateData(OrderValidationSchema, req.body);
} catch (error) {
  console.error('Validation failed:', error);
}

// Safe validation (returns result)
const result = validateDataSafe(PasswordSchema, password);
if (result.success) {
  // Use result.data
} else {
  // Handle result.errors
}
```

---

## Index Patterns

### Unique Indexes
- User: `uuid`, `email` (per tenant), `phone` (per tenant)
- Order: `uuid`, `externalOrderId`
- Instrument: `uuid`, `symbol`, `isin`
- Provider: `uuid`, `userId`

### Tenant Isolation Indexes
- `(tenant_id, userId, status)`
- `(tenant_id, userId, createdAt)`
- All collections use this pattern

### Performance Indexes
- `(userId, createdAt)` for history queries
- `(status)` for filtering
- `(symbol)` for lookup

---

## Data Retention

| Collection | Retention |
|-----------|-----------|
| marketData | 90 days |
| sessions | 7 days |
| pnlHistory | 5 years |
| auditLogs | 7 years |
| orderExecutions | 5 years |

---

## Constants Usage

```typescript
import { 
  TRADING_CONFIG, 
  RATE_LIMITS, 
  JWT_CONFIG,
  PAGINATION_CONFIG 
} from './config/constants';

// Trading limits
const maxOrders = TRADING_CONFIG.MAX_ORDERS_PER_DAY;

// Rate limiting
const userLimit = RATE_LIMITS.USER_MAX_REQUESTS;

// JWT expiry
const accessExpiry = JWT_CONFIG.ACCESS_TOKEN_EXPIRY;

// Pagination
const defaultLimit = PAGINATION_CONFIG.DEFAULT_LIMIT;
```

---

## Soft Delete Pattern

```typescript
// Only active records
const active = await Order.find({
  tenant_id: tenantId,
  isDeleted: false
});

// Include deleted
const all = await Order.find({ tenant_id: tenantId });

// Only deleted
const deleted = await Order.find({
  tenant_id: tenantId,
  isDeleted: true
});

// Soft delete
await Order.updateOne(
  { _id: orderId },
  {
    isDeleted: true,
    deletedAt: new Date(),
    deletedBy: userId
  }
);
```

---

## Audit Trail Pattern

```typescript
// All models have audit fields
const doc = await Model.findOne({...});

console.log('Created by:', doc.createdBy);
console.log('Created at:', doc.createdAt);
console.log('Updated by:', doc.updatedBy);
console.log('Updated at:', doc.updatedAt);

// When updating
await Model.updateOne(
  { _id: id },
  {
    field: newValue,
    updatedBy: userId,
    updatedAt: new Date()
  }
);
```

---

## Population (Joins)

```typescript
// Populate single reference
const order = await Order.findById(id)
  .populate('userId');

// Populate multiple
const order = await Order.findById(id)
  .populate('userId')
  .populate('instrumentId')
  .populate('createdBy');

// Nested population
const order = await Order.findById(id)
  .populate({
    path: 'userId',
    populate: { path: 'referredBy' }
  });

// Select specific fields
const order = await Order.findById(id)
  .populate('userId', 'firstName lastName email');
```

---

## Aggregation Examples

```typescript
// Total PnL by date
const stats = await Trade.aggregate([
  { $match: { userId: ObjectId(...), status: 'CLOSED' } },
  { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$exitTime' } },
      totalPnL: { $sum: '$pnl' },
      count: { $sum: 1 }
    }
  },
  { $sort: { _id: 1 } }
]);

// Win rate calculation
const stats = await Trade.aggregate([
  { $match: { userId: ObjectId(...), status: 'CLOSED' } },
  { $group: {
      _id: null,
      total: { $sum: 1 },
      wins: { $sum: { $cond: [{ $gt: ['$pnl', 0] }, 1, 0] } }
    }
  },
  { $project: {
      winRate: { $multiply: [{ $divide: ['$wins', '$total'] }, 100] }
    }
  }
]);
```

---

## Error Handling

```typescript
try {
  const user = await User.findByEmail(email, tenantId);
  if (!user) {
    throw new Error('User not found');
  }
} catch (error) {
  if (error.code === 11000) {
    // Duplicate key error
    console.error('Email already exists');
  } else if (error.name === 'ValidationError') {
    // Schema validation error
    console.error('Validation failed:', error.message);
  } else {
    console.error('Database error:', error);
  }
}
```

---

## Transaction Example (Pseudo-code)

```typescript
const session = await mongoose.startSession();
session.startTransaction();

try {
  // Multiple operations
  await Order.create([order1], { session });
  await Position.updateOne({ _id }, update, { session });
  await Portfolio.updateOne({ userId }, portfolio, { session });

  await session.commitTransaction();
} catch (error) {
  await session.abortTransaction();
  throw error;
} finally {
  session.endSession();
}
```

---

## Tips & Best Practices

1. **Always filter by tenant_id** for isolated collections
2. **Always check isDeleted: false** for soft-deleted records
3. **Use populate() for references**, not manual lookups
4. **Use lean() for read-only queries** to save memory
5. **Use indexes** for filtering/sorting fields
6. **Validate DTOs** before database operations
7. **Track audit fields** (createdBy, updatedBy)
8. **Use transactions** for multi-document operations
9. **Handle duplicate key errors** (code 11000)
10. **Use projections** to select needed fields only

---

## Ready for Phase 6

The database layer is complete and production-ready. Next phase will implement:
- MongoDB connection initialization
- Repository pattern
- Query builders
- Transaction support
- Bulk operations
