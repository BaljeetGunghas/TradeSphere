# TradeSphere Local Development Infrastructure

Complete documentation of the local development infrastructure and startup process.

---

## Overview

TradeSphere is a monorepo with the following architecture:

```
┌─────────────────────────────────────────────────────────┐
│                  Frontend (Next.js)                     │
│              (Port 3000)                                │
│  ├─ React Components                                    │
│  ├─ Real-time Socket.IO Client                          │
│  ├─ TanStack Query Integration                          │
│  └─ Authentication Flow                                 │
└──────────────────┬──────────────────────────────────────┘
                   │
                   │ HTTP/WebSocket
                   │
┌──────────────────▼──────────────────────────────────────┐
│              Backend API (Express)                      │
│              (Port 3001)                                │
│  ├─ RESTful Endpoints (/api/v1/*)                       │
│  ├─ WebSocket Server (Socket.IO)                        │
│  ├─ Health Check Endpoints                              │
│  ├─ Swagger Documentation                               │
│  └─ Request Validation & Error Handling                 │
└──────────────┬─────────────────────┬────────────────────┘
               │                     │
      ┌────────▼────────┐  ┌────────▼─────────┐
      │   MongoDB       │  │     Redis        │
      │ (Port 27017)    │  │  (Port 6379)     │
      │                 │  │                  │
      │ - Models        │  │ - Cache          │
      │ - Repositories  │  │ - Sessions       │
      │ - Aggregations  │  │ - Queues (BullMQ)│
      └─────────────────┘  └──────────────────┘
```

---

## Infrastructure Stack

### Backend Services

| Service | Port | Purpose | Docker Container |
|---------|------|---------|------------------|
| Express API | 3001 | REST API & WebSocket | Host process |
| MongoDB | 27017 | Primary database | `tradesphere-mongodb` |
| Redis | 6379 | Cache & sessions | `tradesphere-redis` |
| BullMQ | - | Job queue (via Redis) | Part of Redis |
| Socket.IO | 3001 | Real-time updates | Embedded in Express |

### Frontend Services

| Service | Port | Purpose |
|---------|------|---------|
| Next.js Dev | 3000 | Web application |
| Webpack Dev | - | Hot module reloading |

### Management UIs (Optional)

| Service | Port | Purpose | Container |
|---------|------|---------|-----------|
| Mongo Express | 8082 | MongoDB management | `tradesphere-mongo-express` |
| Redis Commander | 8081 | Redis management | `tradesphere-redis-commander` |

---

## Startup Process

### Phase 1: Environment Validation

```
validateEnv.ts
├─ Check NODE_ENV
├─ Check API_PORT
├─ Check MONGODB_URI
├─ Check REDIS_URL
├─ Check JWT_SECRET (min 32 chars)
└─ Check JWT_REFRESH_SECRET (min 32 chars)
```

### Phase 2: Connection Checks

```
verify.ts
├─ Environment validation
├─ Port configuration validation
├─ MongoDB connection test
└─ Redis connection test
```

### Phase 3: Application Initialization

```
initialize.ts
├─ Load environment config
├─ Register health check endpoints
├─ Mount health routes
├─ Log startup information
└─ Ready for requests
```

### Phase 4: Health Checks

```
health-check.ts
├─ Database connectivity
├─ Redis connectivity
├─ BullMQ queue status
└─ Socket.IO readiness
```

---

## Database Layer

### Connection

```typescript
// apps/api/src/database/connection.ts

Mongoose Connection Flow:
1. Validate MONGODB_URI
2. Connect to MongoDB
3. Setup connection events (connected, disconnected, error)
4. Apply connection options (poolSize: 50)
5. Log connection state
```

### Models

Models organized by domain:

```
apps/api/src/database/models/
├─ Auth/
│  ├─ User.model.ts
│  ├─ Session.model.ts
│  └─ Device.model.ts
├─ Trading/
│  ├─ Order.model.ts
│  ├─ Position.model.ts
│  ├─ Trade.model.ts
│  └─ Execution.model.ts
├─ Portfolio/
│  ├─ Portfolio.model.ts
│  ├─ Holding.model.ts
│  ├─ PnLTimeline.model.ts
│  └─ RiskAlert.model.ts
├─ Market/
│  ├─ Instrument.model.ts
│  ├─ InstrumentPrice.model.ts
│  ├─ MarketSession.model.ts
│  └─ MarketHoliday.model.ts
└─ ... (other domains)
```

### Repositories

Repository pattern for data access:

```typescript
// Example: UserRepository

class UserRepository {
  async findById(id: string): Promise<IUser | null>
  async findByEmail(email: string): Promise<IUser | null>
  async create(userData: CreateUserDTO): Promise<IUser>
  async update(id: string, userData: Partial<IUser>): Promise<IUser>
  async delete(id: string): Promise<void>
  async list(filters: FilterOptions): Promise<IUser[]>
}
```

---

## Redis Layer

### Connection

```typescript
// Redis client initialization
redis.createClient({
  url: process.env.REDIS_URL,
  socket: {
    reconnectStrategy: (retries) => Math.min(retries * 50, 500)
  }
})
```

### Uses

1. **Session Management**: Store user sessions
2. **Caching**: Cache API responses
3. **Rate Limiting**: Track request rates
4. **BullMQ Jobs**: Queue system for background tasks
5. **Real-time Data**: Publish/subscribe for live updates

---

## BullMQ Queues

Job queues for async processing:

```typescript
interface QueueConfig {
  name: string;
  defaultJobOptions?: {
    attempts: number;
    backoff: {
      type: 'exponential' | 'fixed';
      delay: number;
    };
    removeOnComplete: boolean;
  };
}

// Example queues:
- emailQueue (send emails)
- notificationQueue (send notifications)
- analyticsQueue (compute analytics)
- portfolioUpdateQueue (update portfolio values)
- tradeExecutionQueue (execute trades)
```

---

## API Routes

### Health Endpoints

```
GET /health
├─ Overall system health
├─ Returns: { status, uptime, checks }
└─ Status: ok | degraded | error

GET /health/db
├─ Database connectivity
└─ Status: connected | disconnected

GET /health/redis
├─ Redis connectivity
└─ Status: connected | disconnected

GET /health/queues
├─ BullMQ queues status
└─ Status: ok | error

GET /health/socket
├─ Socket.IO readiness
└─ Status: ok | error
```

### Authentication Routes

```
POST /api/v1/auth/login
├─ Body: { email, password }
└─ Returns: { accessToken, refreshToken, user }

POST /api/v1/auth/logout
├─ Header: Authorization: Bearer <token>
└─ Returns: { success }

POST /api/v1/auth/refresh
├─ Header: Authorization: Bearer <refreshToken>
└─ Returns: { accessToken }

GET /api/v1/auth/me
├─ Header: Authorization: Bearer <token>
└─ Returns: { user }
```

### API Documentation

```
GET /api-docs
├─ Swagger UI
├─ All endpoints documented
└─ Try-it-out functionality
```

---

## Socket.IO Real-time Events

### Client Events (emitted from frontend)

```
subscribe:portfolio
├─ Listen for portfolio updates
└─ Data: { portfolioId }

subscribe:watchlist
├─ Listen for price updates
└─ Data: { watchlistId }

subscribe:orders
├─ Listen for order updates
└─ Data: { portfolioId }

subscribe:notifications
├─ Listen for notifications
└─ Data: { userId }
```

### Server Events (emitted from backend)

```
portfolio:updated
├─ Portfolio value changed
└─ Data: { portfolioId, totalValue, gain, gainPercent }

price:updated
├─ Stock price changed
└─ Data: { symbol, price, change, changePercent }

order:created | order:updated | order:cancelled
├─ Order state changed
└─ Data: { orderId, ...orderData }

notification:new
├─ New notification received
└─ Data: { notificationId, type, message }
```

---

## Docker Services

### MongoDB Container

```yaml
Image: mongo:7.0
Port: 27017
Auth: admin / mongodb_dev_password
Volumes:
  - mongodb_data (persistent)
  - mongodb_config (persistent)
Healthcheck: mongosh ping
```

**Access:**
- Connection: `mongodb://admin:mongodb_dev_password@localhost:27017/tradesphere_dev?authSource=admin`
- UI: http://localhost:8082

### Redis Container

```yaml
Image: redis:7-alpine
Port: 6379
Volumes:
  - redis_data (persistent)
Healthcheck: redis-cli ping
Features:
  - Persistence (AOF)
  - Every-second fsync
```

**Access:**
- Connection: `redis://localhost:6379`
- UI: http://localhost:8081

---

## Seeding Process

### Role Seeding

```
SEED_ROLES
├─ SUPER_ADMIN (full access)
├─ ADMIN (system management)
├─ SERVICE_PROVIDER (provider access)
├─ CLIENT (client access)
├─ TRADER (trading access)
└─ ANALYST (analytics access)
```

### User Seeding

```
SEED_USERS
├─ super@tradesphere.com (SUPER_ADMIN)
├─ admin@tradesphere.com (ADMIN)
├─ provider@tradesphere.com (SERVICE_PROVIDER)
├─ client@tradesphere.com (CLIENT, TRADER)
├─ trader@tradesphere.com (TRADER, ANALYST)
└─ analyst@tradesphere.com (ANALYST)
```

---

## Startup Commands

### Docker Management

```bash
pnpm docker:up       # Start services
pnpm docker:down     # Stop services
pnpm docker:logs     # View logs
pnpm docker:reset    # Reset (remove data)
```

### Database Management

```bash
pnpm verify          # Verify all connections
pnpm seed            # Seed database
pnpm reset-db        # Reset database
```

### Development

```bash
pnpm dev             # Start all services
pnpm build           # Build all packages
pnpm test            # Run tests
pnpm lint            # Check linting
pnpm type-check      # TypeScript checking
```

---

## Startup Flow Diagram

```
START
  │
  ├─▶ docker:up (start MongoDB, Redis)
  │
  ├─▶ pnpm install (install dependencies)
  │
  ├─▶ pnpm verify (check connections)
  │    └─ ✓ Environment
  │    └─ ✓ MongoDB
  │    └─ ✓ Redis
  │
  ├─▶ pnpm seed (populate database)
  │    └─ Roles
  │    └─ Users
  │
  └─▶ pnpm dev (start servers)
       ├─ Frontend: http://localhost:3000
       ├─ API: http://localhost:3001
       └─ Swagger: http://localhost:3001/api-docs
```

---

## Environment Variables

### Critical Variables

```
NODE_ENV=development
API_PORT=3001
MONGODB_URI=mongodb://admin:...@localhost:27017/...
REDIS_URL=redis://localhost:6379
JWT_SECRET=<min 32 chars>
JWT_REFRESH_SECRET=<min 32 chars>
```

### Optional Variables

```
LOG_LEVEL=debug
LOG_FORMAT=json
CORS_ORIGINS=http://localhost:3000,...
SESSION_TIMEOUT_MS=1800000
```

---

## Error Handling

### Error Codes

```
400 - Bad Request (invalid input)
401 - Unauthorized (no token)
403 - Forbidden (insufficient permissions)
404 - Not Found (resource not found)
500 - Internal Server Error (server error)
503 - Service Unavailable (service down)
```

### Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": "Additional context"
  }
}
```

---

## Logging

### Log Levels

```
error   - Critical errors that need immediate attention
warn    - Warnings about potentially problematic situations
info    - Informational messages about application state
debug   - Detailed debugging information
```

### Log Format

```json
{
  "timestamp": "2024-01-15T10:30:45.123Z",
  "level": "info",
  "service": "ServiceName",
  "message": "User logged in",
  "metadata": { "userId": "123" }
}
```

---

## Performance Considerations

### MongoDB

- **Connection Pool**: 50 connections
- **Query Optimization**: Indexing on frequently queried fields
- **Aggregation Pipeline**: For complex queries

### Redis

- **Key Expiration**: Set TTL for cache entries
- **Memory**: Monitor memory usage
- **Persistence**: AOF (Append Only File) enabled

### Node.js

- **Event Loop**: Monitor for blocking operations
- **Memory**: Set appropriate heap size
- **CPU**: Profile for bottlenecks

---

## Monitoring & Debugging

### Health Check Endpoints

All accessible without authentication to monitor system health.

### Logs

```bash
# API logs
docker-compose -f docker-compose.local.yml logs api

# Database logs
docker-compose -f docker-compose.local.yml logs mongodb

# Redis logs
docker-compose -f docker-compose.local.yml logs redis
```

### Database Inspection

```
Mongo Express: http://localhost:8082
Redis Commander: http://localhost:8081
Swagger UI: http://localhost:3001/api-docs
```

---

## Checklist

### Before Starting Development

- [ ] Node.js v20+ installed
- [ ] pnpm v8+ installed
- [ ] Docker installed
- [ ] Docker running
- [ ] `.env` file created
- [ ] `pnpm install` completed
- [ ] `pnpm docker:up` executed
- [ ] `pnpm verify` passed
- [ ] `pnpm seed` completed

### Daily Development

- [ ] Services running (`pnpm dev`)
- [ ] Check logs for errors
- [ ] Access http://localhost:3000
- [ ] API working http://localhost:3001/health

---

## Summary

✓ Complete local development infrastructure  
✓ MongoDB and Redis running  
✓ Health checks and monitoring  
✓ Database seeding with test data  
✓ API and frontend ready  
✓ Real-time capabilities enabled  
✓ Fully testable and debuggable  

**Ready for development! 🚀**
