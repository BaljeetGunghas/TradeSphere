# Move Documentation to /docs Folder

**Instructions to organize documentation files**

---

## Automated: Using File Explorer

### Option 1: Manual File Movement (Windows File Explorer)

1. **Create `/docs` folder** (if not exists)
   - Right-click in TradeSphere folder
   - New → Folder → Name it `docs`

2. **Move these files to `/docs` folder:**

   From root (`D:\Project\Leaning\TradeSphere\`) to (`D:\Project\Leaning\TradeSphere\docs\`):
   - GETTING_STARTED.md
   - LOCAL_SETUP.md
   - DEVELOPMENT.md
   - INFRASTRUCTURE.md
   - STARTUP_SUMMARY.md
   - FILES_CREATED.md
   - QUICK_REFERENCE.md
   - DATABASE_SCHEMA.md
   - README.md
   - IMPLEMENTATION_PROGRESS.md
   - PRODUCTION_READINESS_REPORT.md
   - PRODUCTION_READINESS_AUDIT_2.md
   - SOCKET_INFRASTRUCTURE.md
   - SOCKET_INFRASTRUCTURE_COMPLETION.md
   - BULLMQ_JOBS_IMPLEMENTATION.md
   - BULLMQ_COMPLETION_REPORT.md
   - AUDIT_COMPLIANCE_IMPLEMENTATION.md
   - AUTH_MODULE_COMPLETE.md
   - TRADING_COMPETITIONS.md
   - BENCHMARK_SUPPORT.md
   - PHASE5_COMPLETION_SUMMARY.md
   - PHASE_21_REPORTING_ENGINE.md
   - PHASE_21_COMPLETION_REPORT.md
   - ADMIN_APP_IMPLEMENTATION.md
   - PROVIDER_APP_IMPLEMENTATION.md
   - WEB_APP_IMPLEMENTATION.md
   - API_SDK_IMPLEMENTATION.md
   - GENERATION_PLAN.md

3. **Steps:**
   - Select all files (Ctrl+A on multiple files)
   - Cut (Ctrl+X)
   - Navigate to `/docs` folder
   - Paste (Ctrl+V)

---

### Option 2: Using Command Prompt / PowerShell

```cmd
cd D:\Project\Leaning\TradeSphere

# Create docs folder
mkdir docs

# Move all markdown files (one by one or batch)
move GETTING_STARTED.md docs\
move LOCAL_SETUP.md docs\
move DEVELOPMENT.md docs\
move INFRASTRUCTURE.md docs\
move STARTUP_SUMMARY.md docs\
move FILES_CREATED.md docs\
move QUICK_REFERENCE.md docs\
move DATABASE_SCHEMA.md docs\
move README.md docs\
move IMPLEMENTATION_PROGRESS.md docs\
move PRODUCTION_READINESS_REPORT.md docs\
move PRODUCTION_READINESS_AUDIT_2.md docs\
move SOCKET_INFRASTRUCTURE.md docs\
move SOCKET_INFRASTRUCTURE_COMPLETION.md docs\
move BULLMQ_JOBS_IMPLEMENTATION.md docs\
move BULLMQ_COMPLETION_REPORT.md docs\
move AUDIT_COMPLIANCE_IMPLEMENTATION.md docs\
move AUTH_MODULE_COMPLETE.md docs\
move TRADING_COMPETITIONS.md docs\
move BENCHMARK_SUPPORT.md docs\
move PHASE5_COMPLETION_SUMMARY.md docs\
move PHASE_21_REPORTING_ENGINE.md docs\
move PHASE_21_COMPLETION_REPORT.md docs\
move ADMIN_APP_IMPLEMENTATION.md docs\
move PROVIDER_APP_IMPLEMENTATION.md docs\
move WEB_APP_IMPLEMENTATION.md docs\
move API_SDK_IMPLEMENTATION.md docs\
move GENERATION_PLAN.md docs\
```

**Verify:**

```cmd
dir docs\*.md
```

---

## After Moving Files

### 1. Update Root README

Create a new root `README.md` that points to documentation:

````markdown
# TradeSphere - Production-Grade Indian Stock Market Paper Trading SaaS Platform

> A comprehensive, production-ready paper trading platform for Indian stock markets.

## 📚 Documentation

All documentation has been moved to the `/docs` folder for better organization.

**Quick Links:**

- 🚀 [Getting Started](docs/GETTING_STARTED.md)
- 🛠️ [Local Setup](docs/LOCAL_SETUP.md)
- 📖 [Development Guide](docs/DEVELOPMENT.md)
- 🏗️ [Infrastructure](docs/INFRASTRUCTURE.md)

## Quick Start

```bash
pnpm install
pnpm docker:up      # or skip if using local MongoDB/Redis
pnpm verify
pnpm seed
pnpm dev
```
````

Access at: http://localhost:3000

## Documentation Index

See [docs/README.md](docs/README.md) for complete documentation index.

---

For more details, see the [documentation folder](docs/README.md).

```

### 2. Keep These in Root

**Do NOT move these files:**
- .env.example
- package.json
- pnpm-workspace.yaml
- tsconfig.json
- docker-compose.local.yml
- .gitignore
- .prettierrc.json
- .eslintrc.json
- .husky/
- lint-staged.config.js
- turbo.json

### 3. Update Git

If using git, add to `.gitignore` (if needed):
```

docs/

```

Or if you want to keep docs:
```

# docs/ is tracked

```

---

## Verification Checklist

- [ ] `/docs` folder created
- [ ] All markdown files moved to `/docs`
- [ ] Root `README.md` updated
- [ ] `docs/README.md` exists (index file)
- [ ] `docs/STRUCTURE.md` exists
- [ ] All links still work (test: `docs/GETTING_STARTED.md`)
- [ ] No markdown files left in root (except new ROOT README.md)

---

## New Project Structure

```

TradeSphere/
├── apps/
│ ├── api/
│ ├── web/
│ ├── admin/
│ └── provider/
├── packages/
│ ├── types/
│ ├── utils/
│ └── api-sdk/
├── docs/ ← All documentation here
│ ├── README.md ← Documentation index
│ ├── GETTING_STARTED.md
│ ├── LOCAL_SETUP.md
│ ├── DEVELOPMENT.md
│ ├── INFRASTRUCTURE.md
│ ├── STARTUP_SUMMARY.md
│ ├── FILES_CREATED.md
│ ├── QUICK_REFERENCE.md
│ ├── DATABASE_SCHEMA.md
│ ├── IMPLEMENTATION_PROGRESS.md
│ ├── PRODUCTION_READINESS_REPORT.md
│ ├── SOCKET_INFRASTRUCTURE.md
│ ├── BULLMQ_JOBS_IMPLEMENTATION.md
│ ├── AUDIT_COMPLIANCE_IMPLEMENTATION.md
│ ├── AUTH_MODULE_COMPLETE.md
│ ├── TRADING_COMPETITIONS.md
│ ├── BENCHMARK_SUPPORT.md
│ ├── PHASE5_COMPLETION_SUMMARY.md
│ ├── PHASE_21_REPORTING_ENGINE.md
│ ├── ADMIN_APP_IMPLEMENTATION.md
│ ├── PROVIDER_APP_IMPLEMENTATION.md
│ ├── WEB_APP_IMPLEMENTATION.md
│ ├── API_SDK_IMPLEMENTATION.md
│ ├── GENERATION_PLAN.md
│ ├── STRUCTURE.md
│ └── backend/
│ └── DATABASE_LAYER.md
├── .env.example
├── .gitignore
├── .prettierrc.json
├── .eslintrc.json
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.json
├── docker-compose.local.yml
├── turbo.json
├── lint-staged.config.js
├── README.md ← Root index (points to /docs)
└── node_modules/

````

---

## Commands After Reorganization

Everything still works the same:

```cmd
# Install & setup
pnpm install
pnpm verify
pnpm seed

# Development
pnpm dev
pnpm build
pnpm test

# Docker (if using)
pnpm docker:up
pnpm docker:down
````

**Accessing documentation:**

```
Open: docs/README.md
Or: docs/GETTING_STARTED.md
Or: docs/LOCAL_SETUP.md
```

---

## Done! ✅

Your documentation is now organized and cleaner to navigate.

All markdown files are in `/docs` folder, making the root directory cleaner and documentation easier to find.
