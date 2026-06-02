# TradeSphere Development Guide

Complete guide for developing TradeSphere locally.

---

## Quick Start (5 Minutes)

```bash
# 1. Clone and install
git clone <repo>
cd TradeSphere
pnpm install

# 2. Start Docker services
pnpm docker:up

# 3. Verify setup
pnpm verify

# 4. Seed database
pnpm seed

# 5. Start development
pnpm dev
```

**Access:**

- Frontend: http://localhost:3000
- API: http://localhost:3001
- API Docs: http://localhost:3001/api-docs

---

## Environment Setup

### macOS / Linux

```bash
# Install Node.js (using Homebrew)
brew install node@20

# Install pnpm
npm install -g pnpm

# Verify installations
node --version
pnpm --version
docker --version
```

### Windows

1. Download and install Node.js v20+ from https://nodejs.org/
2. Install pnpm:
   ```bash
   npm install -g pnpm
   ```
3. Install Docker Desktop from https://www.docker.com/products/docker-desktop
4. Restart your terminal

### Verify Setup

```bash
pnpm verify
```

---

## Project Structure

```
TradeSphere/
├── apps/
│   ├── api/                    # Express backend
│   │   ├── src/
│   │   │   ├── index.ts        # Entry point
│   │   │   ├── config/         # Configuration
│   │   │   ├── database/       # MongoDB models & repositories
│   │   │   ├── routes/         # API routes
│   │   │   ├── services/       # Business logic
│   │   │   ├── controllers/    # Request handlers
│   │   │   ├── middleware/     # Express middleware
│   │   │   ├── utils/          # Utilities
│   │   │   └── cli/            # CLI scripts
│   │   └── package.json
│   └── web/                    # Next.js frontend
│       ├── src/
│       │   ├── app/            # Next.js app directory
│       │   ├── components/     # React components
│       │   ├── hooks/          # Custom hooks
│       │   ├── lib/            # Utilities
│       │   └── services/       # API services
│       └── package.json
├── packages/
│   ├── types/                  # Shared TypeScript types
│   └── utils/                  # Shared utilities
├── docker-compose.local.yml    # Docker services
├── .env.example                # Environment template
├── LOCAL_SETUP.md              # Setup guide
└── package.json                # Root package.json
```

---

## Database

### MongoDB

**Connection String (Docker):**

```
mongodb://admin:mongodb_dev_password@localhost:27017/tradesphere_dev?authSource=admin
```

**Credentials:**

- Username: admin
- Password: mongodb_dev_password

**Access via UI:**

- URL: http://localhost:8082
- Username: admin
- Password: admin

### Redis

**Connection String:**

```
redis://localhost:6379
```

**Access via UI:**

- URL: http://localhost:8081
- No authentication required

### Database Seeding

```bash
# View seeded roles
pnpm seed

# Reset database
pnpm reset-db

# Clear seeded data
# See apps/api/src/database/seeders/
```

---

## API Development

### Running API

```bash
# Full dev environment
pnpm dev

# API only
cd apps/api
pnpm dev
```

### API Routes

All routes are prefixed with `/api/v1`

#### Health Checks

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

#### Authentication

```bash
# Login
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "trader@tradesphere.com",
    "password": "Trader@123456"
  }'

# Logout
curl -X POST http://localhost:3001/api/v1/auth/logout \
  -H "Authorization: Bearer <token>"

# Refresh token
curl -X POST http://localhost:3001/api/v1/auth/refresh \
  -H "Authorization: Bearer <token>"
```

### API Documentation

Swagger UI: http://localhost:3001/api-docs

All endpoints are documented with:

- Request/response schemas
- Authentication requirements
- Example values
- Error responses

### Adding New Routes

1. Create route file: `apps/api/src/routes/feature.routes.ts`
2. Create service: `apps/api/src/services/feature.service.ts`
3. Create controller: `apps/api/src/controllers/feature.controller.ts`
4. Register in `apps/api/src/index.ts`

Example route:

```typescript
import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

// GET /api/v1/feature/list
router.get('/list', authMiddleware, async (req, res) => {
  try {
    const data = await featureService.list(req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
```

---

## Frontend Development

### Running Frontend

```bash
# Full dev environment
pnpm dev

# Frontend only
cd apps/web
pnpm dev
```

Runs on: http://localhost:3000

### Frontend Structure

```
apps/web/src/
├── app/                    # Next.js 13+ app directory
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   ├── dashboard/         # Dashboard routes
│   └── [slug]/            # Dynamic routes
├── components/            # React components
│   ├── UI/                # Reusable components
│   ├── Layout/            # Layout components
│   └── Features/          # Feature-specific
├── hooks/                 # Custom React hooks
│   ├── api/               # API hooks
│   └── realtime/          # Real-time hooks
├── lib/                   # Utilities
│   ├── api.ts             # API client
│   ├── socket.ts          # Socket.IO setup
│   └── csrf.ts            # CSRF protection
├── services/              # API service classes
├── context/               # React context
└── test/                  # Test utilities
```

### Environment Variables (Frontend)

Create `.env.local` in `apps/web`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_API_PREFIX=/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

---

## Testing

### Run All Tests

```bash
pnpm test
```

### Run Tests in Watch Mode

```bash
pnpm test:watch
```

### Run with Coverage

```bash
pnpm test:coverage
```

### Test Structure

```
src/
├── __tests__/                    # Integration tests
├── services/__tests__/          # Service unit tests
├── routes/__tests__/            # Route tests
└── middleware/__tests__/        # Middleware tests
```

### Writing Tests

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('Feature', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should do something', async () => {
    const result = await featureService.action();
    expect(result).toBeDefined();
  });
});
```

---

## Code Quality

### Linting

```bash
# Check linting
pnpm lint

# Fix issues
pnpm lint:fix
```

### Type Checking

```bash
# Check TypeScript
pnpm type-check
```

### Formatting

```bash
# Format code
pnpm format

# Check formatting
pnpm format:check
```

### Pre-commit Hooks

Husky automatically runs:

- TypeScript type checking
- ESLint
- Prettier formatting

---

## Common Tasks

### Add New Environment Variable

1. Add to `.env.example`
2. Update `apps/api/src/config/validateEnv.ts`
3. Add to your local `.env`
4. Restart development server

### Add New Database Model

1. Create model: `apps/api/src/database/models/Feature.model.ts`
2. Create repository: `apps/api/src/database/repositories/FeatureRepository.ts`
3. Export from `apps/api/src/database/models/index.ts`

### Add New API Endpoint

1. Create route handler in `apps/api/src/routes/feature.routes.ts`
2. Create service logic in `apps/api/src/services/feature.service.ts`
3. Register route in `apps/api/src/index.ts`
4. Add Swagger documentation
5. Add tests

### Connect Frontend to New API

1. Create service: `apps/web/src/services/feature.service.ts`
2. Create hook: `apps/web/src/hooks/api/useFeature.ts`
3. Use in component:

```typescript
import { useFeature } from '@/hooks/api/useFeature';

export function FeatureComponent() {
  const { data, loading, error } = useFeature();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return <div>{data}</div>;
}
```

---

## Troubleshooting

### MongoDB Connection Issues

```bash
# Restart MongoDB
pnpm docker:reset

# Verify connection
pnpm verify
```

### Redis Connection Issues

```bash
# Check Redis
docker-compose -f docker-compose.local.yml logs redis

# Restart Redis
docker-compose -f docker-compose.local.yml restart redis
```

### Port Already in Use

```bash
# Find process
lsof -i :3001      # macOS/Linux
netstat -ano | findstr :3001  # Windows

# Kill process
kill <PID>
```

### Module Not Found

```bash
# Reinstall dependencies
pnpm install

# Clear cache
pnpm store prune

# Rebuild
pnpm build:deps
```

### TypeScript Errors

```bash
# Check types
pnpm type-check

# Update types
pnpm build:deps
```

---

## Deployment Preparation

### Build for Production

```bash
# Build all packages
pnpm build

# Build specific app
pnpm build --filter=@repo/api
```

### Check Build Output

```bash
# Verify output directories exist
ls -la apps/api/dist
ls -la apps/web/.next
```

### Environment for Production

Create `.env` for production with:

```env
NODE_ENV=production
API_PORT=3001
MONGODB_URI=<production-mongodb-uri>
REDIS_URL=<production-redis-url>
JWT_SECRET=<strong-random-32-char-key>
JWT_REFRESH_SECRET=<strong-random-32-char-key>
```

---

## Performance Tips

1. **Use React.memo()** for expensive components
2. **Lazy load components** with dynamic imports
3. **Optimize database queries** with proper indexing
4. **Cache API responses** with Redis
5. **Use BullMQ** for async tasks
6. **Profile with DevTools** before optimizing

---

## Resources

- [Getting Started](GETTING_STARTED.md) - Quick overview
- [Local Setup](LOCAL_SETUP.md) - Setup instructions
- [Infrastructure Guide](INFRASTRUCTURE.md) - System architecture
- [Database Schema](DATABASE_SCHEMA.md) - Data models
