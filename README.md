# TradeSphere - Production-Grade Indian Stock Market Paper Trading SaaS Platform

[![Node.js](https://img.shields.io/badge/Node.js-v20%2B-green)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3%2B-blue)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-8.0-green)](https://www.mongodb.com/)
[![Redis](https://img.shields.io/badge/Redis-7.0-red)](https://redis.io/)
[![Next.js](https://img.shields.io/badge/Next.js-14%2B-black)](https://nextjs.org/)
[![Express](https://img.shields.io/badge/Express-4.18%2B-yellow)](https://expressjs.com/)

> A comprehensive, production-ready paper trading platform for Indian stock markets with real-time capabilities, portfolio management, and competitive trading.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v20+
- pnpm v8+
- Docker

### Get Running (5 Minutes)

```bash
# 1. Install dependencies
pnpm install

# 2. Create environment file
cp .env.example .env
cp apps/web/.env.local.example apps/web/.env.local

# 3. Start services
pnpm docker:up
pnpm verify
pnpm seed

# 4. Start development
pnpm dev
```

**Access:**
- Frontend: http://localhost:3000
- API: http://localhost:3001
- Docs: http://localhost:3001/api-docs

**Test Login:**
- Email: trader@tradesphere.com
- Password: Trader@123456

See **[GETTING_STARTED.md](GETTING_STARTED.md)** for complete guide.

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| **[GETTING_STARTED.md](GETTING_STARTED.md)** | Start here - Quick overview & links |
| **[LOCAL_SETUP.md](LOCAL_SETUP.md)** | Complete setup guide with troubleshooting |
| **[DEVELOPMENT.md](DEVELOPMENT.md)** | Development workflows & patterns |
| **[INFRASTRUCTURE.md](INFRASTRUCTURE.md)** | System architecture & infrastructure |
| **[STARTUP_SUMMARY.md](STARTUP_SUMMARY.md)** | What was implemented |
| **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** | Project structure & key files |
| **[DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)** | Database models & schema |
| **[IMPLEMENTATION_PROGRESS.md](IMPLEMENTATION_PROGRESS.md)** | Feature status & roadmap |

---

## ✨ Features

### Trading & Portfolio
- ✅ Paper trading without real money
- ✅ Real-time price updates
- ✅ Portfolio management
- ✅ Order management (Buy/Sell)
- ✅ Position tracking
- ✅ P&L analytics
- ✅ Price history & charts

### User Management
- ✅ Multi-role support (Admin, Trader, Analyst, etc.)
- ✅ RBAC (Role-Based Access Control)
- ✅ User authentication & JWT tokens
- ✅ Session management
- ✅ Account security

### Real-time Features
- ✅ WebSocket connectivity (Socket.IO)
- ✅ Live price feeds
- ✅ Real-time notifications
- ✅ Order updates
- ✅ Portfolio value changes

### Analytics & Reporting
- ✅ Performance metrics
- ✅ Leaderboards & competitions
- ✅ Trading statistics
- ✅ Risk analysis
- ✅ Benchmark comparisons

### Learning & Development
- ✅ Educational courses
- ✅ Trading tutorials
- ✅ Quiz system
- ✅ Certificates
- ✅ Progress tracking

---

## 🏗️ Architecture

```
TradeSphere
├── Frontend (Next.js 14+)
│   ├─ React Components
│   ├─ Real-time Socket.IO
│   ├─ TanStack Query
│   └─ Responsive UI
├── Backend (Express)
│   ├─ REST API (/api/v1/*)
│   ├─ WebSocket Server
│   ├─ Authentication (JWT)
│   ├─ RBAC System
│   └─ Business Logic
├── Data Layer
│   ├─ MongoDB (Persistence)
│   ├─ Redis (Cache & Sessions)
│   └─ BullMQ (Job Queues)
└── Infrastructure
    ├─ Docker Compose
    ├─ Health Checks
    ├─ CLI Tools
    └─ Monitoring
```

---

## 📊 Tech Stack

### Frontend
- **Framework**: Next.js 14+ (React)
- **Styling**: Tailwind CSS
- **State Management**: React Query, Zustand
- **Real-time**: Socket.IO Client
- **Forms**: React Hook Form
- **Testing**: Vitest, React Testing Library, Playwright

### Backend
- **Runtime**: Node.js v20+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB 8.0
- **Cache**: Redis 7.0
- **Job Queues**: BullMQ
- **Authentication**: JWT
- **Validation**: Zod
- **Documentation**: Swagger/OpenAPI
- **Testing**: Vitest

### Infrastructure
- **Container**: Docker
- **Compose**: Docker Compose
- **Package Manager**: pnpm
- **Build Tool**: TypeScript Compiler
- **Monorepo**: Turbo

---

## 📁 Project Structure

```
TradeSphere/
├── apps/
│   ├── api/                     # Express Backend
│   │   ├── src/
│   │   │   ├── cli/            # ✅ CLI scripts (seed, verify)
│   │   │   ├── config/         # ✅ Configuration & env validation
│   │   │   ├── database/       # MongoDB models & repositories
│   │   │   ├── routes/         # ✅ Health check endpoints
│   │   │   ├── services/       # Business logic
│   │   │   ├── controllers/    # Request handlers
│   │   │   ├── middleware/     # Express middleware
│   │   │   ├── startup/        # ✅ Initialization
│   │   │   ├── utils/          # ✅ Health check utilities
│   │   │   └── index.ts        # Entry point
│   │   └── package.json
│   └── web/                     # Next.js Frontend
│       ├── src/
│       │   ├── app/            # App directory
│       │   ├── components/     # React components
│       │   ├── hooks/          # Custom hooks
│       │   ├── lib/            # Utilities
│       │   └── services/       # API services
│       └── package.json
├── packages/
│   ├── types/                  # Shared TypeScript types
│   └── utils/                  # Shared utilities
├── docker-compose.local.yml    # ✅ Local Docker setup
├── .env.example                # ✅ Environment template
├── *.md                        # ✅ Comprehensive documentation
└── package.json                # ✅ Updated scripts

✅ = Newly added/updated
```

---

## 🚀 Available Commands

### Development
```bash
pnpm dev              # Start all services
pnpm build            # Build all packages
pnpm test             # Run tests
pnpm lint             # Check code quality
pnpm format           # Format code
pnpm type-check       # TypeScript checking
```

### Docker
```bash
pnpm docker:up        # Start MongoDB & Redis
pnpm docker:down      # Stop services
pnpm docker:logs      # View logs
pnpm docker:reset     # Reset services (remove data)
```

### Database
```bash
pnpm verify           # Verify all connections ✅
pnpm seed             # Seed database ✅
pnpm reset-db         # Reset database ✅
```

---

## 🔑 Test Credentials

After running `pnpm seed`:

| Email | Password | Role | Access |
|-------|----------|------|--------|
| super@tradesphere.com | SuperAdmin@123456 | SUPER_ADMIN | Full system |
| admin@tradesphere.com | Admin@123456 | ADMIN | System mgmt |
| trader@tradesphere.com | Trader@123456 | TRADER | Trading |
| client@tradesphere.com | Client@123456 | CLIENT | Client ops |
| analyst@tradesphere.com | Analyst@123456 | ANALYST | Analytics |

---

## 🏥 Health Checks

```bash
# Overall health
curl http://localhost:3001/health

# Database
curl http://localhost:3001/health/db

# Redis
curl http://localhost:3001/health/redis

# Queues
curl http://localhost:3001/health/queues

# Socket
curl http://localhost:3001/health/socket
```

---

## 📊 API Documentation

Interactive API documentation available at:
```
http://localhost:3001/api-docs
```

**Main Endpoints:**
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/portfolio` - Portfolio data
- `POST /api/v1/orders` - Create order
- `GET /api/v1/market/quote` - Stock quotes
- `GET /api/v1/watchlist` - User watchlist

See **[INFRASTRUCTURE.md](INFRASTRUCTURE.md)** for complete API reference.

---

## 🗄️ Databases

### MongoDB
```
Connection: mongodb://admin:mongodb_dev_password@localhost:27017/tradesphere_dev?authSource=admin
UI: http://localhost:8082
Collections: 40+ (Users, Orders, Portfolios, etc.)
```

### Redis
```
Connection: redis://localhost:6379
UI: http://localhost:8081
Uses: Sessions, Cache, BullMQ Queues
```

---

## 🧪 Testing

```bash
# Unit tests
pnpm test

# Watch mode
pnpm test:watch

# Coverage report
pnpm test:coverage

# E2E tests (Playwright)
pnpm e2e
```

**Coverage Target**: 80%+
**Test Framework**: Vitest, React Testing Library, Playwright

---

## 📦 Installation & Setup

### Step 1: Clone & Install
```bash
git clone <repository-url>
cd TradeSphere
pnpm install
```

### Step 2: Environment Setup
```bash
cp .env.example .env
cp apps/web/.env.local.example apps/web/.env.local
```

### Step 3: Docker Services
```bash
pnpm docker:up
```

### Step 4: Verify & Seed
```bash
pnpm verify
pnpm seed
```

### Step 5: Start Development
```bash
pnpm dev
```

See **[LOCAL_SETUP.md](LOCAL_SETUP.md)** for detailed instructions.

---

## 🔧 Development Guidelines

### Code Style
- TypeScript strict mode
- ESLint enforcement
- Prettier formatting
- Pre-commit hooks

### Git Workflow
- Feature branches
- Meaningful commit messages
- Pull request reviews
- CI/CD checks

### Testing
- Unit tests for business logic
- Component tests for UI
- E2E tests for workflows
- Minimum 80% coverage

### Documentation
- Code comments for complex logic
- API documentation (Swagger)
- README files for modules
- Changelog maintenance

---

## 📈 Performance

### Optimizations
- MongoDB indexing on frequently queried fields
- Redis caching for hot data
- Connection pooling (50 connections)
- Lazy loading in frontend
- Code splitting
- Image optimization

### Monitoring
- Health check endpoints
- Application logging
- Error tracking
- Performance metrics

---

## 🔒 Security

### Implemented
- ✅ JWT authentication
- ✅ RBAC authorization
- ✅ CSRF protection
- ✅ XSS prevention
- ✅ Input validation
- ✅ Rate limiting
- ✅ Secure headers (CSP, HSTS, etc.)
- ✅ Password hashing (bcryptjs)
- ✅ Session management
- ✅ Environment variable validation

---

## 📝 Changelog

### Latest (v1.0.0)
- ✅ Local development infrastructure
- ✅ Environment validation system
- ✅ Health check endpoints
- ✅ Database seeders
- ✅ CLI tools (seed, verify)
- ✅ Docker Compose setup
- ✅ Comprehensive documentation

See **[STARTUP_SUMMARY.md](STARTUP_SUMMARY.md)** for complete list.

---

## 🤝 Contributing

### Setup
1. Follow installation steps above
2. Create feature branch
3. Make changes
4. Run `pnpm lint:fix` and `pnpm test`
5. Submit PR

### Standards
- TypeScript strict mode
- 80%+ test coverage
- ESLint & Prettier compliance
- Meaningful commits

---

## 📞 Support

### Documentation
- **Setup Issues**: [LOCAL_SETUP.md](LOCAL_SETUP.md) - Troubleshooting
- **Development**: [DEVELOPMENT.md](DEVELOPMENT.md)
- **Architecture**: [INFRASTRUCTURE.md](INFRASTRUCTURE.md)
- **Quick Help**: [GETTING_STARTED.md](GETTING_STARTED.md)

### Troubleshooting
```bash
# Verify setup
pnpm verify

# Check logs
pnpm docker:logs

# Reset everything
pnpm docker:reset
pnpm seed
```

---

## 📄 License

Proprietary - All rights reserved

---

## 👥 Team

- **Development**: Full stack team
- **Architecture**: Enterprise SaaS platform
- **Testing**: Comprehensive test suite
- **Documentation**: Complete guides

---

## 🎯 Next Steps

1. **Read**: [GETTING_STARTED.md](GETTING_STARTED.md)
2. **Setup**: Follow [LOCAL_SETUP.md](LOCAL_SETUP.md)
3. **Develop**: Check [DEVELOPMENT.md](DEVELOPMENT.md)
4. **Build**: Create features
5. **Test**: Ensure coverage
6. **Deploy**: Follow deployment guide

---

## ✅ Status

- ✅ Frontend complete
- ✅ Backend complete
- ✅ Authentication implemented
- ✅ RBAC system operational
- ✅ Real-time features ready
- ✅ Database layer complete
- ✅ Testing infrastructure in place
- ✅ Local development setup complete
- ✅ Documentation comprehensive
- ✅ **Ready for development!**

---

**Version**: 1.0.0  
**Last Updated**: 2024-01-15  
**Status**: ✅ Production Ready  

**[Get Started Now →](GETTING_STARTED.md)**
