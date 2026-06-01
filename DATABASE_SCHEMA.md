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
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["email", "password", "role", "status"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { 
          bsonType: "string", 
          description: "Unique identifier (UUID v4)" 
        },
        firstName: { bsonType: "string" },
        lastName: { bsonType: "string" },
        email: { bsonType: "string" },
        phone: { bsonType: "string" },
        password: { bsonType: "string" }, // bcrypt hash
        role: {
          enum: ["SUPER_ADMIN", "ADMIN", "SERVICE_PROVIDER", "CLIENT", "SUPPORT", "SUB_ADMIN"],
          description: "User role"
        },
        status: {
          enum: ["ACTIVE", "INACTIVE", "SUSPENDED", "DELETED"],
          description: "User account status"
        },
        emailVerified: { bsonType: "bool" },
        emailVerifiedAt: { bsonType: ["date", "null"] },
        phoneVerified: { bsonType: "bool" },
        phoneVerifiedAt: { bsonType: ["date", "null"] },
        profilePicture: { bsonType: ["string", "null"] },
        dateOfBirth: { bsonType: ["date", "null"] },
        panNumber: { bsonType: ["string", "null"] },
        aadhaarNumber: { bsonType: ["string", "null"] },
        bankAccountNumber: { bsonType: ["string", "null"] }, // encrypted
        ifscCode: { bsonType: ["string", "null"] },
        address: {
          bsonType: "object",
          properties: {
            street: { bsonType: "string" },
            city: { bsonType: "string" },
            state: { bsonType: "string" },
            country: { bsonType: "string" },
            postalCode: { bsonType: "string" },
            lat: { bsonType: "double" },
            lng: { bsonType: "double" }
          }
        },
        referralCode: { bsonType: ["string", "null"] },
        referredBy: { bsonType: ["objectId", "null"] },
        twoFactorEnabled: { bsonType: "bool" },
        twoFactorSecret: { bsonType: ["string", "null"] }, // encrypted
        lastLoginAt: { bsonType: ["date", "null"] },
        lastLoginIp: { bsonType: ["string", "null"] },
        lastLoginDevice: { bsonType: ["string", "null"] },
        createdBy: { bsonType: "objectId" },
        updatedBy: { bsonType: ["objectId", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        isDeleted: { bsonType: "bool" },
        deletedAt: { bsonType: ["date", "null"] },
        deletedBy: { bsonType: ["objectId", "null"] }
      }
    }
  }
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
db.createCollection("roles", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "permissions"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        name: { 
          enum: ["SUPER_ADMIN", "ADMIN", "SERVICE_PROVIDER", "CLIENT", "SUPPORT", "SUB_ADMIN"]
        },
        displayName: { bsonType: "string" },
        description: { bsonType: "string" },
        permissions: { 
          bsonType: "array",
          items: { bsonType: "objectId" }
        },
        isSystem: { bsonType: "bool" }, // System roles cannot be deleted
        isActive: { bsonType: "bool" },
        createdBy: { bsonType: "objectId" },
        updatedBy: { bsonType: ["objectId", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        isDeleted: { bsonType: "bool" },
        deletedAt: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.roles.createIndex({ uuid: 1 }, { unique: true });
db.roles.createIndex({ name: 1 }, { unique: true });
db.roles.createIndex({ isActive: 1 });
```

---

### 3. PERMISSIONS Collection

```javascript
db.createCollection("permissions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "resource"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        name: { bsonType: "string" }, // e.g., "CREATE_USER", "DELETE_ORDER"
        displayName: { bsonType: "string" },
        description: { bsonType: "string" },
        resource: { bsonType: "string" }, // e.g., "USER", "ORDER", "REPORT"
        action: { 
          enum: ["CREATE", "READ", "UPDATE", "DELETE", "EXECUTE", "EXPORT", "IMPORT"],
          description: "CRUD action"
        },
        category: { 
          enum: ["USER", "TRADING", "PROVIDER", "ANALYTICS", "ADMIN", "LEARNING", "SUBSCRIPTION"],
          description: "Permission category"
        },
        scope: { 
          enum: ["SELF", "TEAM", "ORGANIZATION", "GLOBAL"],
          description: "Scope of permission"
        },
        isActive: { bsonType: "bool" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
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
db.createCollection("sessions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "accessToken", "refreshToken"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        deviceId: { bsonType: "string" },
        accessToken: { bsonType: "string" },
        accessTokenExpiresAt: { bsonType: "date" },
        refreshToken: { bsonType: "string" },
        refreshTokenExpiresAt: { bsonType: "date" },
        ipAddress: { bsonType: "string" },
        userAgent: { bsonType: "string" },
        deviceName: { bsonType: "string" },
        deviceType: { 
          enum: ["WEB", "MOBILE", "TABLET", "DESKTOP"],
          description: "Device type"
        },
        osName: { bsonType: "string" },
        osVersion: { bsonType: "string" },
        browserName: { bsonType: "string" },
        browserVersion: { bsonType: "string" },
        isActive: { bsonType: "bool" },
        lastActivityAt: { bsonType: "date" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        expiresAt: { bsonType: "date" } // For TTL index
      }
    }
  }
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
db.createCollection("devices", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "deviceId"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        deviceId: { bsonType: "string" },
        deviceName: { bsonType: "string" },
        deviceType: { 
          enum: ["WEB", "MOBILE", "TABLET", "DESKTOP"]
        },
        osName: { bsonType: "string" },
        osVersion: { bsonType: "string" },
        browserName: { bsonType: "string" },
        browserVersion: { bsonType: "string" },
        pushToken: { bsonType: ["string", "null"] },
        ipAddress: { bsonType: "string" },
        isActive: { bsonType: "bool" },
        lastUsedAt: { bsonType: "date" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        isDeleted: { bsonType: "bool" }
      }
    }
  }
});

db.devices.createIndex({ uuid: 1 }, { unique: true });
db.devices.createIndex({ userId: 1, deviceId: 1 }, { unique: true });
db.devices.createIndex({ userId: 1, isActive: 1 });
```

---

## TRADING COLLECTIONS (Core Business Logic)

### 6. INSTRUMENTS Collection

```javascript
db.createCollection("instruments", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["symbol", "name", "type", "exchangeCode"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        symbol: { bsonType: "string" }, // e.g., "INFY", "RELIANCE"
        name: { bsonType: "string" },
        isin: { bsonType: "string" },
        type: { 
          enum: ["EQUITY", "FUTURE", "OPTION", "INDEX", "CURRENCY"],
          description: "Instrument type"
        },
        exchangeCode: { 
          enum: ["NSE", "BSE", "NCDEX", "MCX"],
          description: "Exchange"
        },
        sector: { bsonType: ["string", "null"] },
        industry: { bsonType: ["string", "null"] },
        marketCap: { bsonType: ["long", "null"] },
        dividend: { bsonType: ["double", "null"] },
        faceValue: { bsonType: ["double", "null"] },
        bookValue: { bsonType: ["double", "null"] },
        eps: { bsonType: ["double", "null"] },
        pe: { bsonType: ["double", "null"] },
        pb: { bsonType: ["double", "null"] },
        week52High: { bsonType: ["double", "null"] },
        week52Low: { bsonType: ["double", "null"] },
        year52High: { bsonType: ["double", "null"] },
        year52Low: { bsonType: ["double", "null"] },
        lotSize: { bsonType: "int" },
        tickSize: { bsonType: "double" },
        maxLotSize: { bsonType: ["int", "null"] },
        isActive: { bsonType: "bool" },
        description: { bsonType: ["string", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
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
db.createCollection("marketData", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["instrumentId", "timestamp"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        instrumentId: { bsonType: "objectId" },
        symbol: { bsonType: "string" },
        timestamp: { bsonType: "date" },
        open: { bsonType: "double" },
        high: { bsonType: "double" },
        low: { bsonType: "double" },
        close: { bsonType: "double" },
        volume: { bsonType: "long" },
        openInterest: { bsonType: ["long", "null"] },
        bid: { bsonType: "double" },
        ask: { bsonType: "double" },
        bidVolume: { bsonType: "long" },
        askVolume: { bsonType: "long" },
        lastTradePrice: { bsonType: "double" },
        lastTradeVolume: { bsonType: "long" },
        lastTradeTime: { bsonType: "date" },
        totalTrades: { bsonType: "long" },
        vwap: { bsonType: "double" },
        upperCircuit: { bsonType: ["double", "null"] },
        lowerCircuit: { bsonType: ["double", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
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
db.createCollection("watchlists", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "name"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        name: { bsonType: "string" },
        description: { bsonType: ["string", "null"] },
        instruments: {
          bsonType: "array",
          items: {
            bsonType: "object",
            properties: {
              instrumentId: { bsonType: "objectId" },
              symbol: { bsonType: "string" },
              addedAt: { bsonType: "date" }
            }
          }
        },
        isDefault: { bsonType: "bool" },
        isShared: { bsonType: "bool" },
        sharedWith: {
          bsonType: "array",
          items: { bsonType: "objectId" }
        },
        order: { bsonType: "int" },
        createdBy: { bsonType: "objectId" },
        updatedBy: { bsonType: ["objectId", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        isDeleted: { bsonType: "bool" },
        deletedAt: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.watchlists.createIndex({ uuid: 1 }, { unique: true });
db.watchlists.createIndex({ userId: 1, isDeleted: 1 });
db.watchlists.createIndex({ userId: 1, isDefault: 1 });
db.watchlists.createIndex({ isShared: 1 });
```

---

### 9. ORDERS Collection (Critical)

```javascript
db.createCollection("orders", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "instrumentId", "side", "orderType", "quantity", "price"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        providerId: { bsonType: ["objectId", "null"] }, // If copy trading
        instrumentId: { bsonType: "objectId" },
        symbol: { bsonType: "string" },
        side: { enum: ["BUY", "SELL"] },
        orderType: { 
          enum: ["MARKET", "LIMIT", "STOP_LOSS", "STOP_LOSS_MARKET", "GTT"],
          description: "Order type"
        },
        quantity: { bsonType: "int" },
        price: { bsonType: "double" },
        stopPrice: { bsonType: ["double", "null"] },
        triggerPrice: { bsonType: ["double", "null"] },
        status: {
          enum: ["PENDING", "ACCEPTED", "REJECTED", "CANCELLED", "EXECUTED", "PARTIALLY_FILLED", "EXPIRED"],
          description: "Order status"
        },
        executedQuantity: { bsonType: "int" },
        pendingQuantity: { bsonType: "int" },
        averageExecutionPrice: { bsonType: ["double", "null"] },
        totalExecutionValue: { bsonType: ["double", "null"] },
        charges: {
          bsonType: "object",
          properties: {
            brokerageFee: { bsonType: "double" },
            stt: { bsonType: "double" }, // Securities Transaction Tax
            gst: { bsonType: "double" },
            stampDuty: { bsonType: "double" },
            total: { bsonType: "double" }
          }
        },
        validity: {
          enum: ["DAY", "IOC", "GTC"],
          description: "Order validity"
        },
        validityDate: { bsonType: ["date", "null"] },
        remarks: { bsonType: ["string", "null"] },
        rejectReason: { bsonType: ["string", "null"] },
        parentOrderId: { bsonType: ["objectId", "null"] }, // For GTT
        linkedOrders: {
          bsonType: "array",
          items: { bsonType: "objectId" }
        },
        externalOrderId: { bsonType: ["string", "null"] }, // Broker order ID
        externalTradeId: { bsonType: ["string", "null"] }, // Broker trade ID
        placedAt: { bsonType: "date" },
        executedAt: { bsonType: ["date", "null"] },
        cancelledAt: { bsonType: ["date", "null"] },
        createdBy: { bsonType: "objectId" },
        updatedBy: { bsonType: ["objectId", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        isDeleted: { bsonType: "bool" }
      }
    }
  }
});

db.orders.createIndex({ uuid: 1 }, { unique: true });
db.orders.createIndex({ userId: 1, createdAt: -1 });
db.orders.createIndex({ userId: 1, status: 1 });
db.orders.createIndex({ instrumentId: 1, status: 1 });
db.orders.createIndex({ status: 1 });
db.orders.createIndex({ providerId: 1, createdAt: -1 }); // For copy trading
db.orders.createIndex({ createdAt: 1 }); // For archival
db.orders.createIndex({ userId: 1, symbol: 1, createdAt: -1 });
```

---

### 10. ORDER_EXECUTIONS Collection

```javascript
db.createCollection("orderExecutions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["orderId", "executionPrice", "executionQuantity"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        orderId: { bsonType: "objectId" },
        userId: { bsonType: "objectId" },
        instrumentId: { bsonType: "objectId" },
        symbol: { bsonType: "string" },
        executionPrice: { bsonType: "double" },
        executionQuantity: { bsonType: "int" },
        executionValue: { bsonType: "double" },
        commission: { bsonType: "double" },
        stt: { bsonType: "double" },
        gst: { bsonType: "double" },
        netValue: { bsonType: "double" },
        executionTime: { bsonType: "date" },
        externalTradeId: { bsonType: ["string", "null"] },
        externalExecutionId: { bsonType: ["string", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.orderExecutions.createIndex({ uuid: 1 }, { unique: true });
db.orderExecutions.createIndex({ orderId: 1 });
db.orderExecutions.createIndex({ userId: 1, executionTime: -1 });
db.orderExecutions.createIndex({ instrumentId: 1, executionTime: -1 });
```

---

### 11. POSITIONS Collection

```javascript
db.createCollection("positions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "instrumentId", "quantity"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        instrumentId: { bsonType: "objectId" },
        symbol: { bsonType: "string" },
        quantity: { bsonType: "int" }, // Net quantity (positive = long, negative = short)
        averageBuyPrice: { bsonType: "double" },
        averageSellPrice: { bsonType: "double" },
        buyQuantity: { bsonType: "int" },
        sellQuantity: { bsonType: "int" },
        lastPrice: { bsonType: "double" },
        currentValue: { bsonType: "double" }, // Market value
        investedValue: { bsonType: "double" }, // Cost basis
        unrealizedPnL: { bsonType: "double" },
        unrealizedPnLPercentage: { bsonType: "double" },
        realizedPnL: { bsonType: "double" },
        totalCharges: { bsonType: "double" },
        isOpen: { bsonType: "bool" },
        openedAt: { bsonType: "date" },
        closedAt: { bsonType: ["date", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.positions.createIndex({ uuid: 1 }, { unique: true });
db.positions.createIndex({ userId: 1, isOpen: 1 });
db.positions.createIndex({ userId: 1, instrumentId: 1 }, { unique: true });
db.positions.createIndex({ instrumentId: 1 });
```

---

### 12. PORTFOLIOS Collection

```javascript
db.createCollection("portfolios", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        totalInvested: { bsonType: "double" },
        currentValue: { bsonType: "double" },
        totalPnL: { bsonType: "double" },
        totalPnLPercentage: { bsonType: "double" },
        realizedPnL: { bsonType: "double" },
        unrealizedPnL: { bsonType: "double" },
        totalCharges: { bsonType: "double" },
        holdings: {
          bsonType: "array",
          items: {
            bsonType: "object",
            properties: {
              instrumentId: { bsonType: "objectId" },
              symbol: { bsonType: "string" },
              quantity: { bsonType: "int" },
              averagePrice: { bsonType: "double" },
              currentPrice: { bsonType: "double" },
              value: { bsonType: "double" },
              percentage: { bsonType: "double" },
              pnl: { bsonType: "double" }
            }
          }
        },
        diversity: {
          bsonType: "object",
          properties: {
            sectorBreakdown: {
              bsonType: "array",
              items: {
                bsonType: "object",
                properties: {
                  sector: { bsonType: "string" },
                  value: { bsonType: "double" },
                  percentage: { bsonType: "double" }
                }
              }
            },
            equityAllocation: { bsonType: "double" }
          }
        },
        lastRebalancedAt: { bsonType: ["date", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.portfolios.createIndex({ uuid: 1 }, { unique: true });
db.portfolios.createIndex({ userId: 1 }, { unique: true });
```

---

### 13. PNL_HISTORY Collection

```javascript
db.createCollection("pnlHistory", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "date"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        date: { bsonType: "date" },
        openingValue: { bsonType: "double" },
        closingValue: { bsonType: "double" },
        dailyPnL: { bsonType: "double" },
        dailyPnLPercentage: { bsonType: "double" },
        cumulativePnL: { bsonType: "double" },
        cumulativePnLPercentage: { bsonType: "double" },
        largestGain: { bsonType: "double" },
        largestLoss: { bsonType: "double" },
        winRate: { bsonType: "double" },
        maxDrawdown: { bsonType: "double" },
        createdAt: { bsonType: "date" }
      }
    }
  }
});

db.pnlHistory.createIndex({ uuid: 1 }, { unique: true });
db.pnlHistory.createIndex({ userId: 1, date: -1 }, { unique: true });
db.pnlHistory.createIndex({ date: 1 });
```

---

### 14. TRADES Collection

```javascript
db.createCollection("trades", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "instrumentId", "entryPrice", "quantity"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        instrumentId: { bsonType: "objectId" },
        symbol: { bsonType: "string" },
        entryOrderId: { bsonType: "objectId" },
        exitOrderId: { bsonType: ["objectId", "null"] },
        entryPrice: { bsonType: "double" },
        exitPrice: { bsonType: ["double", "null"] },
        quantity: { bsonType: "int" },
        side: { enum: ["LONG", "SHORT"] },
        status: {
          enum: ["OPEN", "CLOSED", "CANCELLED"],
          description: "Trade status"
        },
        pnl: { bsonType: ["double", "null"] },
        pnlPercentage: { bsonType: ["double", "null"] },
        chargesIncurred: { bsonType: "double" },
        netPnL: { bsonType: ["double", "null"] },
        holdingPeriod: { bsonType: ["string", "null"] }, // e.g., "2d 4h 30m"
        notes: { bsonType: ["string", "null"] },
        entryTime: { bsonType: "date" },
        exitTime: { bsonType: ["date", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.trades.createIndex({ uuid: 1 }, { unique: true });
db.trades.createIndex({ userId: 1, status: 1, createdAt: -1 });
db.trades.createIndex({ userId: 1, instrumentId: 1 });
db.trades.createIndex({ status: 1 });
```

---

## PROVIDER COLLECTIONS

### 15. PROVIDERS Collection

```javascript
db.createCollection("providers", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "providerName"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        providerName: { bsonType: "string" },
        description: { bsonType: ["string", "null"] },
        profileImage: { bsonType: ["string", "null"] },
        bio: { bsonType: ["string", "null"] },
        experience: { bsonType: ["int", "null"] }, // Years of experience
        specialization: {
          bsonType: "array",
          items: { bsonType: "string" } // e.g., ["Intraday", "Swing", "Long Term"]
        },
        strategies: {
          bsonType: "array",
          items: { bsonType: "objectId" }
        },
        performance: {
          bsonType: "object",
          properties: {
            totalTrades: { bsonType: "long" },
            winRate: { bsonType: "double" },
            profitFactor: { bsonType: "double" },
            averageRiskRewardRatio: { bsonType: "double" },
            maxDrawdown: { bsonType: "double" },
            sharpeRatio: { bsonType: "double" },
            xirr: { bsonType: "double" },
            totalPnL: { bsonType: "double" }
          }
        },
        followers: { bsonType: "long" },
        rating: { bsonType: "double" }, // 1-5 stars
        ratingCount: { bsonType: "long" },
        subscriptionFee: { bsonType: "double" }, // Monthly fee
        performanceFee: { bsonType: ["double", "null"] }, // % of profits
        assetsUnderManagement: { bsonType: "double" },
        totalClients: { bsonType: "long" },
        maxClients: { bsonType: ["int", "null"] },
        status: {
          enum: ["ACTIVE", "INACTIVE", "SUSPENDED", "BANNED"],
          description: "Provider status"
        },
        verificationStatus: {
          enum: ["PENDING", "VERIFIED", "REJECTED"],
          description: "KYC verification"
        },
        verifiedAt: { bsonType: ["date", "null"] },
        isRiskManaged: { bsonType: "bool" },
        maxLossPercentage: { bsonType: ["double", "null"] },
        socialLinks: {
          bsonType: "object",
          properties: {
            twitter: { bsonType: ["string", "null"] },
            linkedin: { bsonType: ["string", "null"] },
            instagram: { bsonType: ["string", "null"] },
            website: { bsonType: ["string", "null"] }
          }
        },
        bankDetails: {
          bsonType: "object",
          properties: {
            accountName: { bsonType: "string" },
            accountNumber: { bsonType: "string" },
            ifscCode: { bsonType: "string" },
            bankName: { bsonType: "string" }
          }
        },
        createdBy: { bsonType: "objectId" },
        updatedBy: { bsonType: ["objectId", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        isDeleted: { bsonType: "bool" }
      }
    }
  }
});

db.providers.createIndex({ uuid: 1 }, { unique: true });
db.providers.createIndex({ userId: 1 }, { unique: true });
db.providers.createIndex({ status: 1 });
db.providers.createIndex({ verificationStatus: 1 });
db.providers.createIndex({ rating: -1 }); // Top providers
db.providers.createIndex({ followers: -1 }); // Most followed
db.providers.createIndex({ performance.sharpeRatio: -1 }); // Best risk-adjusted returns
```

---

### 16. PROVIDER_CLIENTS_MAPPING Collection

```javascript
db.createCollection("providerClientsMapping", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["providerId", "clientId"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        providerId: { bsonType: "objectId" },
        clientId: { bsonType: "objectId" },
        allocationPercentage: { bsonType: "double" }, // % of provider's trades to copy
        status: {
          enum: ["ACTIVE", "PAUSED", "STOPPED"],
          description: "Copy trading status"
        },
        startedAt: { bsonType: "date" },
        pausedAt: { bsonType: ["date", "null"] },
        stoppedAt: { bsonType: ["date", "null"] },
        totalTradesCopied: { bsonType: "long" },
        successfulTrades: { bsonType: "long" },
        failedTrades: { bsonType: "long" },
        clientPnL: { bsonType: "double" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.providerClientsMapping.createIndex({ uuid: 1 }, { unique: true });
db.providerClientsMapping.createIndex({ providerId: 1, clientId: 1 }, { unique: true });
db.providerClientsMapping.createIndex({ providerId: 1, status: 1 });
db.providerClientsMapping.createIndex({ clientId: 1 });
```

---

### 17. PROVIDER_STRATEGIES Collection

```javascript
db.createCollection("providerStrategies", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["providerId", "strategyName"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        providerId: { bsonType: "objectId" },
        strategyName: { bsonType: "string" },
        description: { bsonType: ["string", "null"] },
        category: { 
          enum: ["INTRADAY", "SWING", "POSITIONAL", "LONG_TERM", "OPTIONS", "HYBRID"],
          description: "Strategy category"
        },
        instruments: {
          bsonType: "array",
          items: { bsonType: "string" } // e.g., ["INFY", "RELIANCE"]
        },
        tradingHours: {
          bsonType: "object",
          properties: {
            startTime: { bsonType: "string" }, // "09:15"
            endTime: { bsonType: "string" }    // "15:30"
          }
        },
        riskParameters: {
          bsonType: "object",
          properties: {
            maxTradesPerDay: { bsonType: "int" },
            maxLossPerDay: { bsonType: "double" },
            maxPositionSize: { bsonType: "double" },
            stopLossPercentage: { bsonType: "double" },
            takeProfitPercentage: { bsonType: "double" }
          }
        },
        performance: {
          bsonType: "object",
          properties: {
            totalTrades: { bsonType: "long" },
            winRate: { bsonType: "double" },
            profitFactor: { bsonType: "double" },
            maxDrawdown: { bsonType: "double" }
          }
        },
        isActive: { bsonType: "bool" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.providerStrategies.createIndex({ uuid: 1 }, { unique: true });
db.providerStrategies.createIndex({ providerId: 1 });
db.providerStrategies.createIndex({ category: 1 });
```

---

## SUBSCRIPTION & PAYMENT COLLECTIONS

### 18. SUBSCRIPTION_PLANS Collection

```javascript
db.createCollection("subscriptionPlans", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["planName", "price"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        planName: { bsonType: "string" }, // e.g., "Basic", "Pro", "Enterprise"
        description: { bsonType: "string" },
        tier: {
          enum: ["FREE", "BASIC", "PRO", "ENTERPRISE"],
          description: "Plan tier"
        },
        billingCycle: {
          enum: ["MONTHLY", "QUARTERLY", "ANNUAL"],
          description: "Billing cycle"
        },
        price: { bsonType: "double" },
        currency: { bsonType: "string" }, // "INR"
        discount: { bsonType: ["double", "null"] }, // Discount percentage
        features: {
          bsonType: "array",
          items: {
            bsonType: "object",
            properties: {
              featureName: { bsonType: "string" },
              included: { bsonType: "bool" },
              limit: { bsonType: ["int", "null"] }
            }
          }
        },
        limits: {
          bsonType: "object",
          properties: {
            maxWatchlists: { bsonType: "int" },
            maxOrders: { bsonType: "int" },
            maxProviders: { bsonType: "int" },
            apiCallsPerMonth: { bsonType: "long" },
            dataRetention: { bsonType: "int" } // Days
          }
        },
        isActive: { bsonType: "bool" },
        displayOrder: { bsonType: "int" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.subscriptionPlans.createIndex({ uuid: 1 }, { unique: true });
db.subscriptionPlans.createIndex({ tier: 1 });
db.subscriptionPlans.createIndex({ isActive: 1 });
```

---

### 19. SUBSCRIPTIONS Collection

```javascript
db.createCollection("subscriptions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "planId", "status"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        planId: { bsonType: "objectId" },
        planName: { bsonType: "string" },
        status: {
          enum: ["ACTIVE", "PAUSED", "CANCELLED", "EXPIRED"],
          description: "Subscription status"
        },
        autoRenew: { bsonType: "bool" },
        startDate: { bsonType: "date" },
        endDate: { bsonType: "date" },
        renewalDate: { bsonType: "date" },
        nextBillingDate: { bsonType: "date" },
        cancelledAt: { bsonType: ["date", "null"] },
        cancelReason: { bsonType: ["string", "null"] },
        totalPaymentsMade: { bsonType: "double" },
        totalPaymentsCount: { bsonType: "int" },
        nextPaymentAmount: { bsonType: "double" },
        appliedCouponId: { bsonType: ["objectId", "null"] },
        discountAmount: { bsonType: "double" },
        taxAmount: { bsonType: "double" },
        billingAddress: {
          bsonType: "object",
          properties: {
            street: { bsonType: "string" },
            city: { bsonType: "string" },
            state: { bsonType: "string" },
            postalCode: { bsonType: "string" }
          }
        },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.subscriptions.createIndex({ uuid: 1 }, { unique: true });
db.subscriptions.createIndex({ userId: 1, status: 1 });
db.subscriptions.createIndex({ status: 1, nextBillingDate: 1 });
db.subscriptions.createIndex({ nextBillingDate: 1 }); // For renewal job
```

---

### 20. PAYMENTS Collection

```javascript
db.createCollection("payments", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "amount", "status"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        subscriptionId: { bsonType: ["objectId", "null"] },
        amount: { bsonType: "double" },
        currency: { bsonType: "string" },
        paymentMethod: {
          enum: ["CARD", "UPI", "NETBANKING", "WALLET"],
          description: "Payment method"
        },
        status: {
          enum: ["INITIATED", "PENDING", "SUCCESS", "FAILED", "REFUNDED"],
          description: "Payment status"
        },
        paymentGateway: {
          enum: ["STRIPE", "RAZORPAY"],
          description: "Gateway used"
        },
        gatewayTransactionId: { bsonType: "string" },
        gatewayReference: { bsonType: ["string", "null"] },
        description: { bsonType: ["string", "null"] },
        failureReason: { bsonType: ["string", "null"] },
        retries: { bsonType: "int" },
        maxRetries: { bsonType: "int" },
        nextRetryAt: { bsonType: ["date", "null"] },
        paidAt: { bsonType: ["date", "null"] },
        refundedAt: { bsonType: ["date", "null"] },
        refundAmount: { bsonType: ["double", "null"] },
        refundReason: { bsonType: ["string", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.payments.createIndex({ uuid: 1 }, { unique: true });
db.payments.createIndex({ userId: 1, createdAt: -1 });
db.payments.createIndex({ status: 1 });
db.payments.createIndex({ subscriptionId: 1 });
db.payments.createIndex({ gatewayTransactionId: 1 }, { unique: true });
```

---

### 21. INVOICES Collection

```javascript
db.createCollection("invoices", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "subscriptionId", "amount"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        invoiceNumber: { bsonType: "string" }, // e.g., "INV-2024-0001"
        userId: { bsonType: "objectId" },
        subscriptionId: { bsonType: "objectId" },
        paymentId: { bsonType: ["objectId", "null"] },
        amount: { bsonType: "double" },
        taxAmount: { bsonType: "double" },
        discountAmount: { bsonType: "double" },
        totalAmount: { bsonType: "double" },
        currency: { bsonType: "string" },
        billingPeriodStart: { bsonType: "date" },
        billingPeriodEnd: { bsonType: "date" },
        invoiceDate: { bsonType: "date" },
        dueDate: { bsonType: "date" },
        paidDate: { bsonType: ["date", "null"] },
        status: {
          enum: ["DRAFT", "ISSUED", "PAID", "OVERDUE", "CANCELLED"],
          description: "Invoice status"
        },
        lineItems: {
          bsonType: "array",
          items: {
            bsonType: "object",
            properties: {
              description: { bsonType: "string" },
              quantity: { bsonType: "double" },
              unitPrice: { bsonType: "double" },
              amount: { bsonType: "double" }
            }
          }
        },
        notes: { bsonType: ["string", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.invoices.createIndex({ uuid: 1 }, { unique: true });
db.invoices.createIndex({ invoiceNumber: 1 }, { unique: true });
db.invoices.createIndex({ userId: 1, createdAt: -1 });
db.invoices.createIndex({ status: 1 });
db.invoices.createIndex({ dueDate: 1 }); // For overdue invoices
```

---

## LEARNING & COMPETITION COLLECTIONS

### 22. LEARNING_COURSES Collection

```javascript
db.createCollection("learningCourses", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["title", "createdBy"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        title: { bsonType: "string" },
        description: { bsonType: "string" },
        category: { 
          enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"],
          description: "Course level"
        },
        thumbnail: { bsonType: ["string", "null"] },
        modules: {
          bsonType: "array",
          items: { bsonType: "objectId" }
        },
        instructor: { bsonType: "objectId" },
        duration: { bsonType: "int" }, // Total hours
        enrolledCount: { bsonType: "long" },
        completionCount: { bsonType: "long" },
        rating: { bsonType: "double" },
        ratingCount: { bsonType: "long" },
        price: { bsonType: ["double", "null"] }, // Free if null
        isPublished: { bsonType: "bool" },
        createdBy: { bsonType: "objectId" },
        updatedBy: { bsonType: ["objectId", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        isDeleted: { bsonType: "bool" }
      }
    }
  }
});

db.learningCourses.createIndex({ uuid: 1 }, { unique: true });
db.learningCourses.createIndex({ category: 1 });
db.learningCourses.createIndex({ isPublished: 1 });
db.learningCourses.createIndex({ rating: -1 }); // Best rated
```

---

### 23. COMPETITIONS Collection

```javascript
db.createCollection("competitions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["title", "startDate", "endDate"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        title: { bsonType: "string" },
        description: { bsonType: "string" },
        status: {
          enum: ["DRAFT", "REGISTRATION_OPEN", "LIVE", "CLOSED", "COMPLETED"],
          description: "Competition status"
        },
        type: {
          enum: ["PAPER_TRADING", "COPY_TRADING", "STRATEGY"],
          description: "Competition type"
        },
        startDate: { bsonType: "date" },
        endDate: { bsonType: "date" },
        registrationStartDate: { bsonType: "date" },
        registrationEndDate: { bsonType: "date" },
        initialCapital: { bsonType: "double" },
        participants: { bsonType: "long" },
        maxParticipants: { bsonType: ["int", "null"] },
        prizes: {
          bsonType: "array",
          items: {
            bsonType: "object",
            properties: {
              rank: { bsonType: "int" },
              prizeAmount: { bsonType: "double" },
              prizeName: { bsonType: "string" }
            }
          }
        },
        rules: { bsonType: "string" },
        createdBy: { bsonType: "objectId" },
        updatedBy: { bsonType: ["objectId", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.competitions.createIndex({ uuid: 1 }, { unique: true });
db.competitions.createIndex({ status: 1 });
db.competitions.createIndex({ startDate: 1, endDate: 1 });
```

---

### 24. COMPETITION_LEADERBOARD Collection

```javascript
db.createCollection("competitionLeaderboard", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["competitionId", "userId"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        competitionId: { bsonType: "objectId" },
        userId: { bsonType: "objectId" },
        rank: { bsonType: "int" },
        portfolioValue: { bsonType: "double" },
        pnl: { bsonType: "double" },
        pnlPercentage: { bsonType: "double" },
        totalTrades: { bsonType: "long" },
        winRate: { bsonType: "double" },
        maxDrawdown: { bsonType: "double" },
        sharpeRatio: { bsonType: "double" },
        lastUpdateAt: { bsonType: "date" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.competitionLeaderboard.createIndex({ uuid: 1 }, { unique: true });
db.competitionLeaderboard.createIndex({ competitionId: 1, rank: 1 }, { unique: true });
db.competitionLeaderboard.createIndex({ competitionId: 1, pnlPercentage: -1 });
```

---

## NOTIFICATION & ALERT COLLECTIONS

### 25. NOTIFICATIONS Collection

```javascript
db.createCollection("notifications", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "type", "title"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        type: {
          enum: ["ORDER", "EXECUTION", "POSITION", "RISK_ALERT", "NEWS", "PROMOTION", "SYSTEM"],
          description: "Notification type"
        },
        title: { bsonType: "string" },
        message: { bsonType: "string" },
        data: {
          bsonType: "object",
          additionalProperties: true
        },
        channel: {
          enum: ["IN_APP", "EMAIL", "SMS", "PUSH"],
          description: "Notification channel"
        },
        isRead: { bsonType: "bool" },
        readAt: { bsonType: ["date", "null"] },
        actionUrl: { bsonType: ["string", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        expiresAt: { bsonType: "date" } // For TTL
      }
    }
  }
});

db.notifications.createIndex({ uuid: 1 }, { unique: true });
db.notifications.createIndex({ userId: 1, createdAt: -1 });
db.notifications.createIndex({ userId: 1, isRead: 1 });
db.notifications.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL - 30 days
```

---

### 26. ALERTS Collection

```javascript
db.createCollection("alerts", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "alertType"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        alertType: {
          enum: ["PRICE", "PORTFOLIO", "RISK", "PERFORMANCE", "MARKET", "CUSTOM"],
          description: "Alert type"
        },
        instrumentId: { bsonType: ["objectId", "null"] },
        condition: { bsonType: "string" }, // e.g., "price >= 500"
        targetPrice: { bsonType: ["double", "null"] },
        targetValue: { bsonType: ["double", "null"] },
        threshold: { bsonType: ["double", "null"] },
        frequency: {
          enum: ["ONCE", "DAILY", "WEEKLY", "MONTHLY"],
          description: "Alert frequency"
        },
        isActive: { bsonType: "bool" },
        lastTriggeredAt: { bsonType: ["date", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.alerts.createIndex({ uuid: 1 }, { unique: true });
db.alerts.createIndex({ userId: 1, isActive: 1 });
db.alerts.createIndex({ alertType: 1 });
```

---

## AUDIT & LOGGING COLLECTIONS

### 27. AUDIT_LOGS Collection

```javascript
db.createCollection("auditLogs", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "action", "resource"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        action: { 
          enum: ["CREATE", "READ", "UPDATE", "DELETE", "EXPORT", "IMPORT"],
          description: "Action performed"
        },
        resource: { bsonType: "string" }, // e.g., "ORDER", "POSITION"
        resourceId: { bsonType: "objectId" },
        changes: {
          bsonType: "object",
          additionalProperties: true // Before/after values
        },
        ipAddress: { bsonType: "string" },
        userAgent: { bsonType: "string" },
        statusCode: { bsonType: "int" },
        errorMessage: { bsonType: ["string", "null"] },
        duration: { bsonType: "int" }, // milliseconds
        createdAt: { bsonType: "date" }
      }
    }
  }
});

db.auditLogs.createIndex({ uuid: 1 }, { unique: true });
db.auditLogs.createIndex({ userId: 1, createdAt: -1 });
db.auditLogs.createIndex({ resource: 1, resourceId: 1 });
db.auditLogs.createIndex({ createdAt: 1 }, { expireAfterSeconds: 7776000 }); // TTL - 90 days
db.auditLogs.createIndex({ action: 1 });
```

---

### 28. ACTIVITY_LOGS Collection

```javascript
db.createCollection("activityLogs", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "activityType"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        activityType: { bsonType: "string" },
        description: { bsonType: "string" },
        metadata: {
          bsonType: "object",
          additionalProperties: true
        },
        ipAddress: { bsonType: "string" },
        deviceId: { bsonType: ["string", "null"] },
        createdAt: { bsonType: "date" }
      }
    }
  }
});

db.activityLogs.createIndex({ uuid: 1 }, { unique: true });
db.activityLogs.createIndex({ userId: 1, createdAt: -1 });
db.activityLogs.createIndex({ createdAt: 1 }, { expireAfterSeconds: 15552000 }); // TTL - 180 days
```

---

## CONFIGURATION & SYSTEM COLLECTIONS

### 29. SYSTEM_CONFIGURATION Collection

```javascript
db.createCollection("systemConfiguration", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["key", "value"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        key: { bsonType: "string" }, // e.g., "MARKET_OPEN_TIME"
        value: {
          bsonType: "object",
          additionalProperties: true
        },
        description: { bsonType: "string" },
        category: { bsonType: "string" }, // e.g., "MARKET", "TRADING", "LIMITS"
        isEditable: { bsonType: "bool" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.systemConfiguration.createIndex({ uuid: 1 }, { unique: true });
db.systemConfiguration.createIndex({ key: 1 }, { unique: true });
db.systemConfiguration.createIndex({ category: 1 });
```

---

### 30. FEATURE_FLAGS Collection

```javascript
db.createCollection("featureFlags", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["flagName", "isEnabled"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        flagName: { bsonType: "string" },
        displayName: { bsonType: "string" },
        description: { bsonType: "string" },
        isEnabled: { bsonType: "bool" },
        category: { 
          enum: ["FEATURE", "EXPERIMENT", "MAINTENANCE", "SECURITY"],
          description: "Flag category"
        },
        targetUsers: {
          bsonType: "array",
          items: { bsonType: "objectId" }
        },
        rolloutPercentage: { bsonType: "int" }, // 0-100%
        conditions: {
          bsonType: "array",
          items: {
            bsonType: "object",
            properties: {
              key: { bsonType: "string" },
              operator: { bsonType: "string" },
              value: { bsonType: "string" }
            }
          }
        },
        createdBy: { bsonType: "objectId" },
        updatedBy: { bsonType: ["objectId", "null"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.featureFlags.createIndex({ uuid: 1 }, { unique: true });
db.featureFlags.createIndex({ flagName: 1 }, { unique: true });
db.featureFlags.createIndex({ category: 1 });
```

---

## ADDITIONAL COLLECTIONS

### 31. WEBHOOK_LOGS Collection

```javascript
db.createCollection("webhookLogs", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["webhookId", "eventType"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        webhookId: { bsonType: "string" },
        eventType: { bsonType: "string" },
        url: { bsonType: "string" },
        payload: {
          bsonType: "object",
          additionalProperties: true
        },
        statusCode: { bsonType: "int" },
        response: { bsonType: ["string", "null"] },
        retryCount: { bsonType: "int" },
        isSuccess: { bsonType: "bool" },
        createdAt: { bsonType: "date" }
      }
    }
  }
});

db.webhookLogs.createIndex({ uuid: 1 }, { unique: true });
db.webhookLogs.createIndex({ webhookId: 1, createdAt: -1 });
db.webhookLogs.createIndex({ createdAt: 1 }, { expireAfterSeconds: 2592000 }); // TTL - 30 days
```

---

### 32. API_KEYS Collection

```javascript
db.createCollection("apiKeys", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "keyHash"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        name: { bsonType: "string" },
        keyHash: { bsonType: "string" }, // hashed API key
        lastUsedAt: { bsonType: ["date", "null"] },
        expiresAt: { bsonType: ["date", "null"] },
        isActive: { bsonType: "bool" },
        scopes: {
          bsonType: "array",
          items: { bsonType: "string" }
        },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

db.apiKeys.createIndex({ uuid: 1 }, { unique: true });
db.apiKeys.createIndex({ userId: 1 });
db.apiKeys.createIndex({ keyHash: 1 }, { unique: true });
```

---

### 33. SUPPORT_TICKETS Collection

```javascript
db.createCollection("supportTickets", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "subject"],
      properties: {
        _id: { bsonType: "objectId" },
        uuid: { bsonType: "string" },
        ticketNumber: { bsonType: "string" }, // e.g., "TKT-2024-0001"
        userId: { bsonType: "objectId" },
        subject: { bsonType: "string" },
        description: { bsonType: "string" },
        category: { 
          enum: ["BUG", "FEATURE_REQUEST", "GENERAL_INQUIRY", "PAYMENT_ISSUE", "TECHNICAL_SUPPORT"],
          description: "Ticket category"
        },
        priority: {
          enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
          description: "Priority level"
        },
        status: {
          enum: ["OPEN", "IN_PROGRESS", "WAITING_USER", "RESOLVED", "CLOSED"],
          description: "Ticket status"
        },
        assignedTo: { bsonType: ["objectId", "null"] },
        attachments: {
          bsonType: "array",
          items: { bsonType: "string" } // S3 URLs
        },
        replies: {
          bsonType: "array",
          items: {
            bsonType: "object",
            properties: {
              repliedBy: { bsonType: "objectId" },
              message: { bsonType: "string" },
              attachments: {
                bsonType: "array",
                items: { bsonType: "string" }
              },
              createdAt: { bsonType: "date" }
            }
          }
        },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        resolvedAt: { bsonType: ["date", "null"] },
        closedAt: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.supportTickets.createIndex({ uuid: 1 }, { unique: true });
db.supportTickets.createIndex({ ticketNumber: 1 }, { unique: true });
db.supportTickets.createIndex({ userId: 1, createdAt: -1 });
db.supportTickets.createIndex({ status: 1 });
db.supportTickets.createIndex({ priority: 1, status: 1 });
```

---

## COMPLEX INDEXES FOR PERFORMANCE

```javascript
// Composite indexes for common queries

// Portfolio performance tracking
db.portfolios.createIndex({ userId: 1, updatedAt: -1 });

// Trade history with sorting
db.trades.createIndex({ userId: 1, status: 1, entryTime: -1 });

// Order execution analytics
db.orderExecutions.createIndex({ userId: 1, instrumentId: 1, executionTime: -1 });

// Market data real-time updates
db.marketData.createIndex({ symbol: 1, timestamp: -1 });

// Leaderboard rankings
db.competitionLeaderboard.createIndex({ competitionId: 1, pnlPercentage: -1, userId: 1 });

// Provider search and filter
db.providers.createIndex({ status: 1, verificationStatus: 1, rating: -1 });

// User activity tracking
db.auditLogs.createIndex({ userId: 1, resource: 1, createdAt: -1 });

// Notification batch processing
db.notifications.createIndex({ userId: 1, createdAt: -1, isRead: 1 });
```

---

## AGGREGATION PIPELINES EXAMPLES

```javascript
// Portfolio PnL Over Time
db.pnlHistory.aggregate([
  { $match: { userId: ObjectId(...), date: { $gte: ISODate("...") } } },
  { $sort: { date: 1 } },
  { $group: {
      _id: "$userId",
      avgDailyPnL: { $avg: "$dailyPnL" },
      maxDrawdown: { $min: "$dailyPnLPercentage" },
      maxGain: { $max: "$dailyPnLPercentage" }
    }
  }
]);

// Provider Performance Metrics
db.trades.aggregate([
  { $match: { providerId: ObjectId(...), status: "CLOSED" } },
  { $group: {
      _id: "$providerId",
      totalTrades: { $sum: 1 },
      totalPnL: { $sum: "$pnl" },
      winningTrades: { $sum: { $cond: [{ $gt: ["$pnl", 0] }, 1, 0] } },
      avgPnL: { $avg: "$pnl" }
    }
  },
  { $project: {
      totalTrades: 1,
      totalPnL: 1,
      winRate: { $divide: ["$winningTrades", "$totalTrades"] },
      avgPnL: 1
    }
  }
]);

// User Subscription Revenue
db.payments.aggregate([
  { $match: { status: "SUCCESS", createdAt: { $gte: ISODate("...") } } },
  { $group: {
      _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
      dailyRevenue: { $sum: "$amount" },
      transactionCount: { $sum: 1 }
    }
  },
  { $sort: { _id: 1 } }
]);
```

---

## SHARDING STRATEGY

```javascript
// Shard Orders by userId for horizontal scalability
sh.shardCollection("tradesphere_prod.orders", { userId: 1 });

// Shard Market Data by instrumentId
sh.shardCollection("tradesphere_prod.marketData", { instrumentId: 1, timestamp: 1 });

// Shard Audit Logs by createdAt for time-series
sh.shardCollection("tradesphere_prod.auditLogs", { createdAt: 1 });

// Shard User Activity
sh.shardCollection("tradesphere_prod.activityLogs", { userId: 1, createdAt: 1 });
```

---

## DATABASE BACKUP & RECOVERY STRATEGY

```
Daily Backups:
├── Full database backup at 02:00 UTC
├── Incremental backups every 6 hours
├── 30-day retention for backups
└── Cross-region replication

Point-in-Time Recovery:
├── Oplog retention: 7 days
├── Recovery window: 7 days
└── RTO: 1 hour

Disaster Recovery:
├── Multi-region replica sets
├── Active-passive failover
├── Automated failover on primary node failure
└── RPO: 0 (synchronous replication)
```

---

## SOFT DELETE STRATEGY

All collections follow this pattern:

```javascript
{
  isDeleted: { bsonType: "bool" }, // Default: false
  deletedAt: { bsonType: ["date", "null"] }, // Deletion timestamp
  deletedBy: { bsonType: ["objectId", "null"] } // Admin who deleted
}

// Query active records only
db.collection.find({ isDeleted: false });

// Soft delete operation
db.collection.updateOne(
  { _id: ObjectId(...) },
  { 
    $set: { 
      isDeleted: true, 
      deletedAt: new Date(), 
      deletedBy: ObjectId(...) 
    } 
  }
);

// Permanent delete (only by super admin after 90 days)
db.collection.deleteOne({ _id: ObjectId(...), deletedAt: { $lt: ISODate("90-days-ago") } });
```

---

## SCHEMA VERSIONING

All documents include version tracking:

```javascript
{
  schemaVersion: { bsonType: "int", default: 1 },
  migratedAt: { bsonType: ["date", "null"] }
}

// Migration strategy
// Version 1 → Version 2: Add new fields
// Version 2 → Version 3: Rename fields
// Keep backward compatibility until all documents migrated
```

---

## INDEXING STRATEGY SUMMARY

- **Unique Indexes**: uuid (unique), email (unique), externalOrderId
- **Composite Indexes**: (userId, createdAt), (instrumentId, timestamp)
- **Sparse Indexes**: Nullable fields like phoneNumber
- **TTL Indexes**: Market data (90 days), sessions (7 days), logs (30-180 days)
- **Compound Indexes**: (status, createdAt), (userId, status, createdAt)
- **Reverse Sort**: createdAt: -1 for latest records first

Total Indexes per Collection: 8-15 (optimized for read/write balance)

---

## COLLECTION RELATIONSHIPS

```
users
├── → roles (userId references role)
├── → subscriptions (userId has many)
├── → orders (userId places)
├── → positions (userId has)
├── → portfolios (userId has one)
├── → trades (userId executes)
└── → devices (userId has many)

providers
├── → providerClientMappings (providerId)
├── → providerStrategies (providerId)
└── → trades (providerId for copied trades)

orders
├── → orderExecutions (orderId)
├── → instruments (instrumentId)
└── → positions (auto-created on execution)

subscriptions
├── → subscriptionPlans (planId)
├── → payments (subscriptionId)
└── → invoices (subscriptionId)

competitions
├── → competitionLeaderboard (competitionId)
└── → users (participant userId)
```

---

## DATA CONSISTENCY GUARANTEES

```
ACID Properties:
├── Atomicity: Multi-document transactions for order execution
├── Consistency: Validators on all collections
├── Isolation: Change streams for real-time updates
└── Durability: Replica set with synchronous writes

Critical Operations (Must be atomic):
├── Order execution with position update
├── Payment processing with invoice generation
├── Portfolio PnL recalculation
└── Position closure
```

This completes **PHASE 2: DATABASE DESIGN** with production-grade MongoDB schema.
