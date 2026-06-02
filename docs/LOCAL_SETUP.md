# TradeSphere - Local Development Setup Guide

Complete guide to set up and run TradeSphere locally for development.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Environment Configuration](#environment-configuration)
4. [Docker Setup](#docker-setup)
5. [Database Setup](#database-setup)
6. [Running the Application](#running-the-application)
7. [Test Credentials](#test-credentials)
8. [Verification](#verification)
9. [Troubleshooting](#troubleshooting)
10. [Development Workflows](#development-workflows)

---

## Prerequisites

### System Requirements

- **Node.js**: v20.0.0 or higher
- **pnpm**: v8.0.0 or higher
- **Docker**: Latest version with Docker Compose
- **Git**: Latest version

### Verify Installations

```bash
# Check Node.js version
node --version

# Check pnpm version
pnpm --version

# Check Docker
docker --version
docker-compose --version
```

---

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd TradeSphere
```

### 2. Install Dependencies

```bash
# Install root dependencies
pnpm install

# Install workspace dependencies (automatic with pnpm)
# Dependencies will be installed for all packages and apps
```

### 3. Verify Installation

```bash
# Build all packages
pnpm build:deps

# Type check
pnpm type-check
```

---

## Environment Configuration

### 1. Create Environment File

```bash
# Copy .env.example to .env
cp .env.example .env
```

### 2. Configure .env File

Update `.env` with local development settings:

```env
# ============================================================================
# ENVIRONMENT
# ============================================================================
NODE_ENV=development
ENVIRONMENT=dev

# ============================================================================
# API
# ============================================================================
API_URL=http://localhost:3001
API_PORT=3001
API_PREFIX=/api/v1

# ============================================================================
# DATABASE
# ============================================================================
# For Docker MongoDB:
MONGODB_URI=mongodb://admin:mongodb_dev_password@localhost:27017/tradesphere_dev?authSource=admin

# For local MongoDB (if not using Docker):
# MONGODB_URI=mongodb://localhost:27017/tradesphere_dev

MONGODB_POOL_SIZE=50

# ============================================================================
# REDIS
# ============================================================================
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=

# ============================================================================
# JWT
# ============================================================================
JWT_SECRET=dev-secret-key-change-in-production-super-secret-key-min-32-chars
JWT_REFRESH_SECRET=dev-refresh-key-change-in-production-super-secret-key-min-32-chars
JWT_ACCESS_TOKEN_EXPIRY=15m
JWT_REFRESH_TOKEN_EXPIRY=7d

# ============================================================================
# FRONTEND URLs
# ============================================================================
FRONTEND_URL=http://localhost:3000
ADMIN_URL=http://localhost:3002
PROVIDER_URL=http://localhost:3003

# ============================================================================
# LOGGING
# ============================================================================
LOG_LEVEL=debug
LOG_FORMAT=json
```

### 3. Key Environment Variables

| Variable             | Description                              | Example                                                    |
| -------------------- | ---------------------------------------- | ---------------------------------------------------------- |
| `MONGODB_URI`        | MongoDB connection string                | `mongodb://admin:password@localhost:27017/tradesphere_dev` |
| `REDIS_URL`          | Redis connection URL                     | `redis://localhost:6379`                                   |
| `JWT_SECRET`         | Secret for JWT signing (min 32 chars)    | Your secret key                                            |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens (min 32 chars) | Your refresh secret                                        |
| `API_PORT`           | Backend API port                         | `3001`                                                     |

---

## Docker Setup

### 1. Start Docker Services

```bash
# Start MongoDB and Redis containers
pnpm docker:up

# Verify containers are running
docker ps
```

### 2. Docker Services

- **MongoDB**: `localhost:27017` (Admin: admin / password: mongodb_dev_password)
  - UI: http://localhost:8082 (Mongo Express)
- **Redis**: `localhost:6379`
  - UI: http://localhost:8081 (Redis Commander)

### 3. View Logs

```bash
# View all service logs
pnpm docker:logs

# View specific service
docker-compose -f docker-compose.local.yml logs mongodb
docker-compose -f docker-compose.local.yml logs redis
```

### 4. Stop Services

```bash
# Stop all services (keep data)
pnpm docker:down

# Reset all services (remove all data)
pnpm docker:reset
```

---

## Database Setup

### 1. Verify Database Connection

```bash
# Run verification script
pnpm verify
```

This will check:

- ✓ Environment variables
- ✓ MongoDB connection
- ✓ Redis connection
- ✓ Port configuration

### 2. Seed Database

```bash
# Seed with initial data (roles and test users)
pnpm seed
```

**What gets seeded:**

- Roles: SUPER_ADMIN, ADMIN, SERVICE_PROVIDER, CLIENT, TRADER, ANALYST
- Test Users: One user for each role
- Permissions: Associated with roles

### 3. Reset Database

```bash
# Reset database (clears and re-seeds)
pnpm reset-db

# This is equivalent to:
# 1. Clear all seeded data
# 2. Re-seed from scratch
```

### 4. Access Database UI

**MongoDB (Mongo Express):**

```
URL: http://localhost:8082
Username: admin
Password: admin
```

**Redis (Redis Commander):**

```
URL: http://localhost:8081
```

---

## Running the Application

### Option 1: Development Mode (All Services)

```bash
# Start all services (frontend, API, etc.)
pnpm dev

# This runs:
# - Next.js frontend on http://localhost:3000
# - Express API on http://localhost:3001
# - TypeScript compilation with hot reload
```

### Option 2: Backend Only

```bash
cd apps/api
pnpm dev

# Runs on: http://localhost:3001
# Swagger UI: http://localhost:3001/api-docs
```

### Option 3: Frontend Only

```bash
cd apps/web
pnpm dev

# Runs on: http://localhost:3000
```

### Access the Application

| Service         | URL                            | Purpose               |
| --------------- | ------------------------------ | --------------------- |
| Frontend        | http://localhost:3000          | Web application       |
| API             | http://localhost:3001          | REST API              |
| API Docs        | http://localhost:3001/api-docs | Swagger documentation |
| Health Check    | http://localhost:3001/health   | API health status     |
| Mongo Express   | http://localhost:8082          | MongoDB management    |
| Redis Commander | http://localhost:8081          | Redis management      |

---

## Test Credentials

### Default Test Users

After running `pnpm seed`, use these credentials to log in:

#### 1. Super Administrator

```
Email: super@tradesphere.com
Password: SuperAdmin@123456
Role: SUPER_ADMIN
Access: Full system access
```

#### 2. Administrator

```
Email: admin@tradesphere.com
Password: Admin@123456
Role: ADMIN
Access: System management, user management
```

#### 3. Service Provider

```
Email: provider@tradesphere.com
Password: Provider@123456
Role: SERVICE_PROVIDER
Access: Manage services and clients
```

#### 4. Client / Trader

```
Email: client@tradesphere.com
Password: Client@123456
Roles: CLIENT, TRADER
Access: Trading, portfolio management
```

#### 5. Trader

```
Email: trader@tradesphere.com
Password: Trader@123456
Roles: TRADER, ANALYST
Access: Trading, analytics
```

#### 6. Analyst

```
Email: analyst@tradesphere.com
Password: Analyst@123456
Role: ANALYST
Access: Analytics and reporting
```

### API Authentication

When testing API endpoints, use JWT tokens:

```bash
# Login endpoint
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "trader@tradesphere.com",
    "password": "Trader@123456"
  }'

# Response includes accessToken and refreshToken
# Use accessToken in Authorization header:
# Authorization: Bearer <accessToken>
```

---

## Verification

### 1. Run Health Checks

```bash
# Check all services
pnpm verify

# Output:
# ✓ Environment      : All required variables configured
# ✓ Port Configuration : API will run on port 3001
# ✓ MongoDB         : Connected to: mongodb://...
# ✓ Redis           : Connected to: redis://localhost:6379
# ✓ All checks passed! Ready to start development.
```

### 2. Verify API Health Endpoints

```bash
# General health check
curl http://localhost:3001/health

# Database health
curl http://localhost:3001/health/db

# Redis health
curl http://localhost:3001/health/redis

# Queues health
curl http://localhost:3001/health/queues

# Socket health
curl http://localhost:3001/health/socket
```

### 3. Check Swagger Documentation

Open: http://localhost:3001/api-docs

You should see all API endpoints documented with:

- Request/response examples
- Authentication requirements
- Error responses

---

## Troubleshooting

### Issue: MongoDB Connection Failed

**Symptoms:**

```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solutions:**

```bash
# Check if Docker is running
docker ps

# Start Docker services
pnpm docker:up

# Verify MongoDB connection
pnpm verify

# Check MongoDB logs
pnpm docker:logs
```

### Issue: Redis Connection Failed

**Symptoms:**

```
Error: connect ECONNREFUSED 127.0.0.1:6379
```

**Solutions:**

```bash
# Restart Redis
docker-compose -f docker-compose.local.yml restart redis

# Or reset all services
pnpm docker:reset

# Verify Redis
pnpm verify
```

### Issue: Port Already in Use

**Symptoms:**

```
Error: listen EADDRINUSE :::3001
```

**Solutions:**

```bash
# Find process using port 3001
# On macOS/Linux:
lsof -i :3001

# On Windows:
netstat -ano | findstr :3001

# Kill the process
kill <PID>  # or use appropriate tool for Windows

# Or use a different port:
API_PORT=3002 pnpm dev
```

### Issue: Dependencies Installation Failed

**Symptoms:**

```
Error: ERESOLVE unable to resolve dependency tree
```

**Solutions:**

```bash
# Clear pnpm cache
pnpm store prune

# Reinstall dependencies
rm -rf node_modules
pnpm install
```

---

## Development Workflows

### Daily Development Cycle

```bash
# 1. Start Docker services
pnpm docker:up

# 2. Start development servers
pnpm dev

# 3. Code and test
# Edit files, test in browser at http://localhost:3000

# 4. Verify changes
pnpm lint
pnpm type-check

# 5. Stop services when done
pnpm docker:down
```

### Before Committing

```bash
# 1. Fix linting issues
pnpm lint:fix

# 2. Format code
pnpm format

# 3. Type check
pnpm type-check

# 4. Run tests
pnpm test

# 5. Build to verify
pnpm build
```

### Deployment Preparation

```bash
# 1. Build all packages
pnpm build

# 2. Verify with production environment
NODE_ENV=production pnpm verify

# 3. Run full test suite
pnpm test --coverage
```

---

## Complete Startup Sequence

Use this command to do everything in the right order:

```bash
# Install dependencies
pnpm install

# Start Docker services
pnpm docker:up

# Verify connections
pnpm verify

# Seed database
pnpm seed

# Start development
pnpm dev
```

Then open: **http://localhost:3000**

---

## Resources

- [Getting Started](GETTING_STARTED.md) - Quick overview
- [Development Guide](DEVELOPMENT.md) - Development workflows
- [Infrastructure Guide](INFRASTRUCTURE.md) - System architecture
- [Database Schema](DATABASE_SCHEMA.md) - Data models
