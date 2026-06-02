# Getting Started with TradeSphere

Welcome to TradeSphere! This guide will get you up and running in minutes.

---

## 📚 Documentation Guide

### Start Here

1. **[LOCAL_SETUP.md](LOCAL_SETUP.md)** ← Read this first!
   - Complete installation guide
   - Environment setup
   - Docker configuration
   - Database seeding
   - Troubleshooting

### For Development

2. **[DEVELOPMENT.md](DEVELOPMENT.md)**
   - Development workflow
   - Code structure
   - Adding features
   - Testing guide
   - Common tasks

### For Understanding Architecture

3. **[INFRASTRUCTURE.md](INFRASTRUCTURE.md)**
   - System architecture
   - Infrastructure components
   - Startup process
   - API documentation
   - Real-time events

### Quick Reference

4. **[STARTUP_SUMMARY.md](STARTUP_SUMMARY.md)**
   - What was implemented
   - Quick commands
   - File locations
   - Verification checklist

### Project Overview

5. **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)**
   - Project structure
   - Key files
   - Architecture layers

---

## ⚡ 5-Minute Quick Start

### Prerequisites

```bash
# Check you have these installed
node --version          # v20+
pnpm --version         # v8+
docker --version       # Latest
```

### Setup

```bash
# 1. Install dependencies (2 min)
pnpm install

# 2. Create environment file (1 min)
cp .env.example .env
cp apps/web/.env.local.example apps/web/.env.local

# 3. Start Docker (1 min)
pnpm docker:up

# 4. Seed database (1 min)
pnpm seed
```

### Start Development

```bash
# Start all services
pnpm dev
```

### Access Application

- **Frontend**: http://localhost:3000
- **API Docs**: http://localhost:3001/api-docs
- **MongoDB UI**: http://localhost:8082
- **Redis UI**: http://localhost:8081

---

## 🔑 Test Credentials

Use these to log in after seeding:

| Email                  | Password      | Role   |
| ---------------------- | ------------- | ------ |
| trader@tradesphere.com | Trader@123456 | TRADER |
| admin@tradesphere.com  | Admin@123456  | ADMIN  |
| client@tradesphere.com | Client@123456 | CLIENT |

---

## 📋 Checklist

- [ ] Clone repository
- [ ] Install Node.js v20+
- [ ] Install pnpm
- [ ] Install Docker
- [ ] Run `pnpm install`
- [ ] Create `.env` file
- [ ] Run `pnpm docker:up`
- [ ] Run `pnpm verify`
- [ ] Run `pnpm seed`
- [ ] Run `pnpm dev`
- [ ] Open http://localhost:3000

---

## 🛠️ Essential Commands

### Development

```bash
pnpm dev                # Start all services
pnpm build              # Build all packages
pnpm test               # Run tests
pnpm lint               # Check code quality
pnpm type-check         # TypeScript check
```

### Docker

```bash
pnpm docker:up          # Start services
pnpm docker:down        # Stop services
pnpm docker:logs        # View logs
pnpm docker:reset       # Reset all services
```

### Database

```bash
pnpm verify             # Verify all connections
pnpm seed               # Seed database
pnpm reset-db           # Reset database
```

---

## 📖 Documentation Structure

```
TradeSphere Docs/
├─ GETTING_STARTED.md .................. ✅ You are here
├─ LOCAL_SETUP.md ...................... Step-by-step setup guide
├─ DEVELOPMENT.md ...................... Development guidelines
├─ INFRASTRUCTURE.md ................... System architecture
├─ STARTUP_SUMMARY.md .................. Implementation summary
├─ QUICK_REFERENCE.md .................. Project structure
├─ DATABASE_SCHEMA.md .................. Database models
└─ Implementation docs.................  Feature implementation
```

---

## 🚀 What's Included

### Backend (Express)

- ✅ REST API (`/api/v1/*`)
- ✅ WebSocket server (Socket.IO)
- ✅ MongoDB database
- ✅ Redis caching
- ✅ BullMQ job queues
- ✅ JWT authentication
- ✅ RBAC system
- ✅ Health checks
- ✅ Swagger documentation

### Frontend (Next.js)

- ✅ React components
- ✅ TanStack Query integration
- ✅ Socket.IO client
- ✅ Real-time updates
- ✅ Authentication flow
- ✅ Responsive design

### Infrastructure

- ✅ Docker Compose setup
- ✅ Database seeders
- ✅ CLI tools
- ✅ Health monitoring
- ✅ Environment validation

---

## 🆘 Need Help?

### Common Issues

**MongoDB won't connect:**

```bash
pnpm docker:reset
pnpm seed
```

**Port already in use:**

```bash
# Check what's using port 3001
lsof -i :3001

# Kill the process
kill <PID>
```

**Dependencies not installing:**

```bash
pnpm store prune
rm -rf node_modules
pnpm install
```

See **LOCAL_SETUP.md** - Troubleshooting section for more issues.

---

## 📖 Next Steps

### First Time?

1. Read [LOCAL_SETUP.md](LOCAL_SETUP.md) completely
2. Follow the installation steps
3. Run the verification checks
4. Explore the API with Swagger

### Ready to Code?

1. Check [DEVELOPMENT.md](DEVELOPMENT.md)
2. Review [QUICK_REFERENCE.md](QUICK_REFERENCE.md)
3. Look at existing code patterns
4. Start building!

### Need Architecture Details?

1. Read [INFRASTRUCTURE.md](INFRASTRUCTURE.md)
2. Review [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)
3. Check implementation progress in [IMPLEMENTATION_PROGRESS.md](IMPLEMENTATION_PROGRESS.md)

---

## 📞 Resources

| Resource   | Link                            | Purpose                 |
| ---------- | ------------------------------- | ----------------------- |
| Express    | https://expressjs.com/          | Backend framework       |
| Next.js    | https://nextjs.org/             | Frontend framework      |
| MongoDB    | https://docs.mongodb.com/       | Database                |
| Redis      | https://redis.io/docs/          | Caching & sessions      |
| Socket.IO  | https://socket.io/              | Real-time communication |
| TypeScript | https://www.typescriptlang.org/ | Type safety             |

---

## ✨ Features

- 📊 Trading & Portfolio Management
- 💼 Multi-user Support with RBAC
- 📈 Real-time Price Updates
- 🔐 Secure Authentication
- 🎯 Order Management
- 📱 Responsive UI
- 🧪 Comprehensive Testing
- 📚 API Documentation

---

## 🎯 Development Workflow

### Daily

```bash
# 1. Start services
pnpm docker:up

# 2. Start development
pnpm dev

# 3. Code and test
# Edit files, test in browser

# 4. When done
pnpm docker:down
```

### Before Committing

```bash
pnpm lint:fix          # Fix linting issues
pnpm type-check        # Check types
pnpm test              # Run tests
pnpm format            # Format code
```

### Deploying

```bash
pnpm build             # Build all packages
docker-compose up      # Start production services
```

---

## 📋 Project Stats

- **Languages**: TypeScript, React, Node.js
- **Packages**: 3 (api, web, types, utils)
- **Models**: 40+ MongoDB models
- **Routes**: 25+ API route files
- **Components**: 20+ React components
- **Tests**: 220+ test cases

---

## 🎓 Learning Resources

### Architecture

- [INFRASTRUCTURE.md](INFRASTRUCTURE.md) - System design
- [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) - Data models
- [QUICK_REFERENCE.md](QUICK_REFERENCE.md) - Code structure

### Implementation

- [IMPLEMENTATION_PROGRESS.md](IMPLEMENTATION_PROGRESS.md) - Feature status
- [Phase completion docs](PHASE5_COMPLETION_SUMMARY.md) - What's done

### Code Examples

- Check `apps/api/src/services/` for service patterns
- Check `apps/web/src/components/` for component patterns
- Check test files for testing patterns

---

## 🔄 Feedback Loop

1. **Read Documentation** - Start with LOCAL_SETUP.md
2. **Follow Instructions** - Step by step
3. **Run Commands** - Test everything works
4. **Explore Code** - Understand structure
5. **Start Coding** - Develop features
6. **Ask Questions** - Check docs again

---

## ✅ Success Indicators

You'll know it's working when:

- [ ] `pnpm verify` passes ✓
- [ ] `pnpm seed` completes ✓
- [ ] Frontend loads at http://localhost:3000 ✓
- [ ] API responds at http://localhost:3001/health ✓
- [ ] Can login with test credentials ✓
- [ ] Swagger docs show all endpoints ✓

---

## 🚀 Ready?

**Start with [LOCAL_SETUP.md](LOCAL_SETUP.md) now!**

It has everything you need to get up and running.

Happy coding! 🎉

---

**Last Updated**: 2024-01-15  
**Status**: ✅ Ready for Development  
**Next**: Read LOCAL_SETUP.md
