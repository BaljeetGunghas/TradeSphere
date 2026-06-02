# TradeSphere MongoDB Schema Design

## Database Naming Convention

```
tradesphere_dev      (Development)
tradesphere_staging  (Staging)
tradesphere_prod     (Production)
```

---

## CORE COLLECTIONS

### 1. USERS Collection

```javascript
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'password', 'role', 'status'],
      properties: {
        _id: { bsonType: 'objectId' },
        uuid: {
          bsonType: 'string',
          description: 'Unique identifier (UUID v4)',
        },
        firstName: { bsonType: 'string' },
        lastName: { bsonType: 'string' },
        email: { bsonType: 'string' },
        phone: { bsonType: 'string' },
        password: { bsonType: 'string' }, // bcrypt hash
        role: {
          enum: ['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER', 'CLIENT', 'SUPPORT', 'SUB_ADMIN'],
          description: 'User role',
        },
        status: {
          enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'DELETED'],
          description: 'User account status',
        },
        emailVerified: { bsonType: 'bool' },
        emailVerifiedAt: { bsonType: ['date', 'null'] },
        phoneVerified: { bsonType: 'bool' },
        phoneVerifiedAt: { bsonType: ['date', 'null'] },
        profilePicture: { bsonType: ['string', 'null'] },
        dateOfBirth: { bsonType: ['date', 'null'] },
        panNumber: { bsonType: ['string', 'null'] },
        aadhaarNumber: { bsonType: ['string', 'null'] },
        bankAccountNumber: { bsonType: ['string', 'null'] }, // encrypted
        ifscCode: { bsonType: ['string', 'null'] },
        address: {
          bsonType: 'object',
          properties: {
            street: { bsonType: 'string' },
            city: { bsonType: 'string' },
            state: { bsonType: 'string' },
            country: { bsonType: 'string' },
            postalCode: { bsonType: 'string' },
            lat: { bsonType: 'double' },
            lng: { bsonType: 'double' },
          },
        },
        referralCode: { bsonType: ['string', 'null'] },
        referredBy: { bsonType: ['objectId', 'null'] },
        twoFactorEnabled: { bsonType: 'bool' },
        twoFactorSecret: { bsonType: ['string', 'null'] }, // encrypted
        lastLoginAt: { bsonType: ['date', 'null'] },
        lastLoginIp: { bsonType: ['string', 'null'] },
        lastLoginDevice: { bsonType: ['string', 'null'] },
        createdBy: { bsonType: 'objectId' },
        updatedBy: { bsonType: ['objectId', 'null'] },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' },
        isDeleted: { bsonType: 'bool' },
        deletedAt: { bsonType: ['date', 'null'] },
        deletedBy: { bsonType: ['objectId', 'null'] },
      },
    },
  },
});

// Indexes
db.users.createIndex({ uuid: 1 }, { unique: true });
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ phone: 1 }, { sparse: true, unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ status: 1 });
db.users.createIndex({ createdAt: 1 });
db.users.createIndex({ email: 1, status: 1 });
db.users.createIndex({ role: 1, status: 1 });
db.users.createIndex({ isDeleted: 1, deletedAt: 1 });
```

---

### 2. ROLES Collection

```javascript
db.createCollection('roles', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'permissions'],
      properties: {
        _id: { bsonType: 'objectId' },
        uuid: { bsonType: 'string' },
        name: {
          enum: ['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER', 'CLIENT', 'SUPPORT', 'SUB_ADMIN'],
        },
        displayName: { bsonType: 'string' },
        description: { bsonType: 'string' },
        permissions: {
          bsonType: 'array',
          items: { bsonType: 'objectId' },
        },
        isSystem: { bsonType: 'bool' }, // System roles cannot be deleted
        isActive: { bsonType: 'bool' },
        createdBy: { bsonType: 'objectId' },
        updatedBy: { bsonType: ['objectId', 'null'] },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' },
        isDeleted: { bsonType: 'bool' },
        deletedAt: { bsonType: ['date', 'null'] },
      },
    },
  },
});

db.roles.createIndex({ uuid: 1 }, { unique: true });
db.roles.createIndex({ name: 1 }, { unique: true });
db.roles.createIndex({ isActive: 1 });
```

---

### 3. PERMISSIONS Collection

```javascript
db.createCollection('permissions', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'resource'],
      properties: {
        _id: { bsonType: 'objectId' },
        uuid: { bsonType: 'string' },
        name: { bsonType: 'string' }, // e.g., "CREATE_USER", "DELETE_ORDER"
        displayName: { bsonType: 'string' },
        description: { bsonType: 'string' },
        resource: { bsonType: 'string' }, // e.g., "USER", "ORDER", "REPORT"
        action: {
          enum: ['CREATE', 'READ', 'UPDATE', 'DELETE', 'EXECUTE', 'EXPORT', 'IMPORT'],
          description: 'CRUD action',
        },
        category: {
          enum: ['USER', 'TRADING', 'PROVIDER', 'ANALYTICS', 'ADMIN', 'LEARNING', 'SUBSCRIPTION'],
          description: 'Permission category',
        },
        scope: {
          enum: ['SELF', 'TEAM', 'ORGANIZATION', 'GLOBAL'],
          description: 'Scope of permission',
        },
        isActive: { bsonType: 'bool' },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' },
      },
    },
  },
});

db.permissions.createIndex({ uuid: 1 }, { unique: true });
db.permissions.createIndex({ name: 1 }, { unique: true });
db.permissions.createIndex({ resource: 1 });
db.permissions.createIndex({ resource: 1, action: 1 });
db.permissions.createIndex({ category: 1 });
```

---

### 4. SESSIONS Collection

```javascript
db.createCollection('sessions', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'accessToken', 'refreshToken'],
      properties: {
        _id: { bsonType: 'objectId' },
        uuid: { bsonType: 'string' },
        userId: { bsonType: 'objectId' },
        deviceId: { bsonType: 'string' },
        accessToken: { bsonType: 'string' },
        accessTokenExpiresAt: { bsonType: 'date' },
        refreshToken: { bsonType: 'string' },
        refreshTokenExpiresAt: { bsonType: 'date' },
        ipAddress: { bsonType: 'string' },
        userAgent: { bsonType: 'string' },
        deviceName: { bsonType: 'string' },
        deviceType: {
          enum: ['WEB', 'MOBILE', 'TABLET', 'DESKTOP'],
          description: 'Device type',
        },
        osName: { bsonType: 'string' },
        osVersion: { bsonType: 'string' },
        browserName: { bsonType: 'string' },
        browserVersion: { bsonType: 'string' },
        isActive: { bsonType: 'bool' },
        lastActivityAt: { bsonType: 'date' },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' },
        expiresAt: { bsonType: 'date' }, // For TTL index
      },
    },
  },
});

db.sessions.createIndex({ uuid: 1 }, { unique: true });
db.sessions.createIndex({ userId: 1 });
db.sessions.createIndex({ refreshToken: 1 }, { unique: true });
db.sessions.createIndex({ isActive: 1 });
db.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL Index
```

---

### 5. DEVICES Collection

```javascript
db.createCollection('devices', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'deviceId'],
      properties: {
        _id: { bsonType: 'objectId' },
        uuid: { bsonType: 'string' },
        userId: { bsonType: 'objectId' },
        deviceId: { bsonType: 'string' },
        deviceName: { bsonType: 'string' },
        deviceType: {
          enum: ['WEB', 'MOBILE', 'TABLET', 'DESKTOP'],
        },
        osName: { bsonType: 'string' },
        osVersion: { bsonType: 'string' },
        browserName: { bsonType: 'string' },
        browserVersion: { bsonType: 'string' },
        pushToken: { bsonType: ['string', 'null'] },
        ipAddress: { bsonType: 'string' },
        isActive: { bsonType: 'bool' },
        lastUsedAt: { bsonType: 'date' },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' },
        isDeleted: { bsonType: 'bool' },
      },
    },
  },
});

db.devices.createIndex({ uuid: 1 }, { unique: true });
db.devices.createIndex({ userId: 1, deviceId: 1 }, { unique: true });
db.devices.createIndex({ userId: 1, isActive: 1 });
```

---

## TRADING COLLECTIONS (Core Business Logic)

### 6. INSTRUMENTS Collection

```javascript
db.createCollection('instruments', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['symbol', 'name', 'type', 'exchangeCode'],
      properties: {
        _id: { bsonType: 'objectId' },
        uuid: { bsonType: 'string' },
        symbol: { bsonType: 'string' }, // e.g., "INFY", "RELIANCE"
        name: { bsonType: 'string' },
        isin: { bsonType: 'string' },
        type: {
          enum: ['EQUITY', 'FUTURE', 'OPTION', 'INDEX', 'CURRENCY'],
          description: 'Instrument type',
        },
        exchangeCode: {
          enum: ['NSE', 'BSE', 'NCDEX', 'MCX'],
          description: 'Exchange',
        },
        sector: { bsonType: ['string', 'null'] },
        industry: { bsonType: ['string', 'null'] },
        marketCap: { bsonType: ['long', 'null'] },
        dividend: { bsonType: ['double', 'null'] },
        faceValue: { bsonType: ['double', 'null'] },
        bookValue: { bsonType: ['double', 'null'] },
        eps: { bsonType: ['double', 'null'] },
        pe: { bsonType: ['double', 'null'] },
        pb: { bsonType: ['double', 'null'] },
        week52High: { bsonType: ['double', 'null'] },
        week52Low: { bsonType: ['double', 'null'] },
        year52High: { bsonType: ['double', 'null'] },
        year52Low: { bsonType: ['double', 'null'] },
        lotSize: { bsonType: 'int' },
        tickSize: { bsonType: 'double' },
        maxLotSize: { bsonType: ['int', 'null'] },
        isActive: { bsonType: 'bool' },
        description: { bsonType: ['string', 'null'] },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' },
      },
    },
  },
});

db.instruments.createIndex({ uuid: 1 }, { unique: true });
db.instruments.createIndex({ symbol: 1, exchangeCode: 1 }, { unique: true });
db.instruments.createIndex({ type: 1 });
db.instruments.createIndex({ exchangeCode: 1 });
db.instruments.createIndex({ sector: 1 });
db.instruments.createIndex({ isActive: 1 });
```

---

### 7. MARKET_DATA Collection

```javascript
db.createCollection('marketData', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['instrumentId', 'timestamp'],
      properties: {
        _id: { bsonType: 'objectId' },
        uuid: { bsonType: 'string' },
        instrumentId: { bsonType: 'objectId' },
        symbol: { bsonType: 'string' },
        timestamp: { bsonType: 'date' },
        open: { bsonType: 'double' },
        high: { bsonType: 'double' },
        low: { bsonType: 'double' },
        close: { bsonType: 'double' },
        volume: { bsonType: 'long' },
        openInterest: { bsonType: ['long', 'null'] },
        bid: { bsonType: 'double' },
        ask: { bsonType: 'double' },
        bidVolume: { bsonType: 'long' },
        askVolume: { bsonType: 'long' },
        lastTradePrice: { bsonType: 'double' },
        lastTradeVolume: { bsonType: 'long' },
        lastTradeTime: { bsonType: 'date' },
        totalTrades: { bsonType: 'long' },
        vwap: { bsonType: 'double' },
        upperCircuit: { bsonType: ['double', 'null'] },
        lowerCircuit: { bsonType: ['double', 'null'] },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' },
      },
    },
  },
});

db.marketData.createIndex({ uuid: 1 }, { unique: true });
db.marketData.createIndex({ instrumentId: 1, timestamp: 1 }, { unique: true });
db.marketData.createIndex({ symbol: 1, timestamp: 1 });
db.marketData.createIndex({ timestamp: 1 });
// TTL Index for 1-minute data (keep for 90 days)
db.marketData.createIndex({ createdAt: 1 }, { expireAfterSeconds: 7776000 });
```

---

### 8. WATCHLISTS Collection

```javascript
db.createCollection('watchlists', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'name'],
      properties: {
        _id: { bsonType: 'objectId' },
        uuid: { bsonType: 'string' },
        userId: { bsonType: 'objectId' },
        name: { bsonType: 'string' },
        description: { bsonType: ['string', 'null'] },
        instruments: {
          bsonType: 'array',
          items: {
            bsonType: 'object',
            properties: {
              instrumentId: { bsonType: 'objectId' },
              symbol: { bsonType: 'string' },
              addedAt: { bsonType: 'date' },
            },
          },
        },
        isDefault: { bsonType: 'bool' },
        isShared: { bsonType: 'bool' },
        sharedWith: {
          bsonType: 'array',
          items: { bsonType: 'objectId' },
        },
        order: { bsonType: 'int' },
        createdBy: { bsonType: 'objectId' },
        updatedBy: { bsonType: ['objectId', 'null'] },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' },
        isDeleted: { bsonType: 'bool' },
        deletedAt: { bsonType: ['date', 'null'] },
      },
    },
  },
});

db.watchlists.createIndex({ uuid: 1 }, { unique: true });
db.watchlists.createIndex({ userId: 1, isDeleted: 1 });
db.watchlists.createIndex({ userId: 1, isDefault: 1 });
db.watchlists.createIndex({ isShared: 1 });
```

---

### 9. ORDERS Collection (Critical)

```javascript
db.createCollection('orders', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'instrumentId', 'side', 'orderType', 'quantity', 'price'],
      properties: {
        _id: { bsonType: 'objectId' },
        uuid: { bsonType: 'string' },
        userId: { bsonType: 'objectId' },
        providerId: { bsonType: ['objectId', 'null'] }, // If copy trading
        instrumentId: { bsonType: 'objectId' },
        symbol: { bsonType: 'string' },
        side: { enum: ['BUY', 'SELL'] },
        orderType: {
          enum: ['MARKET', 'LIMIT', 'STOP_LOSS', 'STOP_LOSS_MARKET', 'GTT'],
          description: 'Order type',
        },
        quantity: { bsonType: 'int' },
        price: { bsonType: 'double' },
        stopPrice: { bsonType: ['double', 'null'] },
        triggerPrice: { bsonType: ['double', 'null'] },
        status: {
          enum: [
            'PENDING',
            'ACCEPTED',
            'REJECTED',
            'CANCELLED',
            'EXECUTED',
            'PARTIALLY_FILLED',
            'EXPIRED',
          ],
          description: 'Order status',
        },
        executedQuantity: { bsonType: 'int' },
        pendingQuantity: { bsonType: 'int' },
        averageExecutionPrice: { bsonType: ['double', 'null'] },
        totalExecutionValue: { bsonType: ['double', 'null'] },
        charges: {
          bsonType: 'object',
          properties: {
            brokerageFee: { bsonType: 'double' },
            stt: { bsonType: 'double' }, // Securities Transaction Tax
            gst: { bsonType: 'double' },
            stampDuty: { bsonType: 'double' },
            total: { bsonType: 'double' },
          },
        },
        validity: {
          enum: ['DAY', 'IOC', 'GTC'],
          description: 'Order validity',
        },
        validityDate: { bsonType: ['date', 'null'] },
        remarks: { bsonType: ['string', 'null'] },
        rejectReason: { bsonType: ['string', 'null'] },
        parentOrderId: { bsonType: ['objectId', 'null'] }, // For GTT
        linkedOrders: {
          bsonType: 'array',
          items: { bsonType: 'objectId' },
        },
        externalOrderId: { bsonType: ['string', 'null'] }, // Broker order ID
        externalTradeId: { bsonType: ['string', 'null'] }, // Broker trade ID
        placedAt: { bsonType: 'date' },
        executedAt: { bsonType: ['date', 'null'] },
        cancelledAt: { bsonType: ['date', 'null'] },
        createdBy: { bsonType: 'objectId' },
        updatedBy: { bsonType: ['objectId', 'null'] },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' },
        isDeleted: { bsonType: 'bool' },
      },
    },
  },
});

db.orders.createIndex({ uuid: 1 }, { unique: true });
db.orders.createIndex({ userId: 1, createdAt: -1 });
db.orders.createIndex({ userId: 1, status: 1 });
db.orders.createIndex({ instrumentId: 1, status: 1 });
db.orders.createIndex({ status: 1 });
db.orders.createIndex({ providerId: 1, createdAt: -1 }); // For copy trading
```

---

## Standard Indexes

All collections should have:

```javascript
// Always unique
createIndex({ uuid: 1 }, { unique: true });

// Always queryable
createIndex({ isDeleted: 1 });
createIndex({ createdAt: 1 });
createIndex({ updatedAt: 1 });
```

---

## Tips & Best Practices

1. **Always filter by isDeleted: false** for active records
2. **Use UUID for external references**, \_id for internal
3. **Index frequently queried fields**
4. **Use TTL indexes** for temporary data
5. **Keep documents under 16MB** (MongoDB limit)
6. **Use transactions** for multi-document operations
7. **Enable compression** for large text fields
8. **Monitor index usage** for performance

---

## Query Examples

### Get Active Users

```javascript
db.users.find({ isDeleted: false, status: 'ACTIVE' });
```

### Get User Orders

```javascript
db.orders.find({ userId: ObjectId(...), isDeleted: false }).sort({ createdAt: -1 });
```

### Get Today's Trades

```javascript
db.orders.find({
  userId: ObjectId(...),
  createdAt: { $gte: startOfDay, $lt: endOfDay },
  status: "EXECUTED"
});
```

---

**Ready for Phase 6 Implementation**
