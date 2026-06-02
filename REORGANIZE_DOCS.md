# Reorganize Documentation Files

Complete guide to move all documentation to the `/docs` folder.

---

## Option 1: Automated (Easiest) - PowerShell Script ⭐ RECOMMENDED

### Step 1: Open PowerShell

1. Press `Win + X`
2. Select "Windows PowerShell" or "Windows Terminal"
3. Navigate to the project:
   ```powershell
   cd "D:\Project\Leaning\TradeSphere"
   ```

### Step 2: Run the Script

```powershell
.\move-docs.ps1
```

**That's it!** The script will:

- ✅ Create `/docs` folder
- ✅ Move all markdown files
- ✅ Organize backend files
- ✅ Show summary report

---

## Option 2: Manual - Command Prompt

If PowerShell script doesn't work:

```cmd
cd D:\Project\Leaning\TradeSphere

# Create docs folder
mkdir docs

# Move files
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

# Move backend files
mkdir docs\backend
move backend\DATABASE_LAYER.md docs\backend\
```

---

## Option 3: Manual File Explorer

### Quickest Steps:

1. Open `D:\Project\Leaning\TradeSphere`
2. Right-click → New → Folder → Name: `docs`
3. Select all `.md` files from root (except new root README once created)
4. Cut (Ctrl+X)
5. Open `docs` folder
6. Paste (Ctrl+V)

---

## After Moving Files

### Create New Root README

Create a new `README.md` in the root folder:

````markdown
# TradeSphere - Production-Grade Indian Stock Market Paper Trading SaaS Platform

> A comprehensive, production-ready paper trading platform for Indian stock markets.

## 📚 Documentation

All documentation has been moved to the [`/docs`](docs/README.md) folder.

**Quick Links:**

- 🚀 [Getting Started](docs/GETTING_STARTED.md)
- 🛠️ [Local Setup](docs/LOCAL_SETUP.md)
- 📖 [Development Guide](docs/DEVELOPMENT.md)
- 🏗️ [Infrastructure](docs/INFRASTRUCTURE.md)
- 📋 [Full Index](docs/README.md)

## Quick Start

```bash
pnpm install
pnpm verify
pnpm seed
pnpm dev
```
````

Access at: http://localhost:3000

## Key Features

- 📊 Paper trading
- 💼 Portfolio management
- 🔐 RBAC authentication
- ⚡ Real-time updates
- 📈 Analytics & reporting
- 🎓 Learning resources

## Documentation

All documentation is in the `/docs` folder:

```
docs/
├── README.md (index)
├── GETTING_STARTED.md
├── LOCAL_SETUP.md
├── DEVELOPMENT.md
├── INFRASTRUCTURE.md
└── ... (20+ guide files)
```

For complete documentation, see [docs/README.md](docs/README.md).

---

## Support

- Setup help: [docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md)
- Development: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)
- Architecture: [docs/INFRASTRUCTURE.md](docs/INFRASTRUCTURE.md)

````

---

## Verify the Move

After moving, check:

```cmd
# Should show docs folder
dir docs /b

# Should show many .md files
dir docs\*.md /b

# Should show 30+ files
dir docs\*.md | find /c ".md"
````

---

## New Directory Structure

After reorganization:

```
TradeSphere/
├── apps/
├── packages/
├── docs/                    ← All documentation
│   ├── README.md           ← Documentation index
│   ├── GETTING_STARTED.md
│   ├── LOCAL_SETUP.md
│   ├── DEVELOPMENT.md
│   ├── INFRASTRUCTURE.md
│   ├── STARTUP_SUMMARY.md
│   ├── FILES_CREATED.md
│   ├── QUICK_REFERENCE.md
│   ├── DATABASE_SCHEMA.md
│   ├── IMPLEMENTATION_PROGRESS.md
│   ├── PRODUCTION_READINESS_REPORT.md
│   ├── SOCKET_INFRASTRUCTURE.md
│   ├── BULLMQ_JOBS_IMPLEMENTATION.md
│   ├── AUDIT_COMPLIANCE_IMPLEMENTATION.md
│   ├── AUTH_MODULE_COMPLETE.md
│   ├── TRADING_COMPETITIONS.md
│   ├── BENCHMARK_SUPPORT.md
│   ├── PHASE5_COMPLETION_SUMMARY.md
│   ├── PHASE_21_REPORTING_ENGINE.md
│   ├── ADMIN_APP_IMPLEMENTATION.md
│   ├── PROVIDER_APP_IMPLEMENTATION.md
│   ├── WEB_APP_IMPLEMENTATION.md
│   ├── API_SDK_IMPLEMENTATION.md
│   ├── GENERATION_PLAN.md
│   ├── STRUCTURE.md
│   └── backend/
│       └── DATABASE_LAYER.md
├── .env.example
├── .gitignore
├── .eslintrc.json
├── .prettierrc.json
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.json
├── docker-compose.local.yml
├── turbo.json
├── lint-staged.config.js
├── README.md                ← ROOT INDEX (NEW)
├── MOVE_DOCS.md            ← This file (can delete after)
└── move-docs.ps1           ← PowerShell script (can delete after)
```

---

## After Success ✅

You can now:

1. **Delete cleanup files** (optional):
   - `MOVE_DOCS.md`
   - `move-docs.ps1`

2. **Continue development**:

   ```cmd
   pnpm dev
   ```

3. **Access documentation**:
   - [docs/README.md](docs/README.md) - Documentation index
   - [docs/GETTING_STARTED.md](docs/GETTING_STARTED.md) - Quick start
   - [docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md) - Full setup

---

## Troubleshooting

### PowerShell Script Won't Run

If you get "cannot be loaded because running scripts is disabled":

```powershell
# Run once:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Then run:
.\move-docs.ps1
```

### Permission Denied

- Close any open file explorer windows
- Restart Command Prompt / PowerShell
- Try again

### Files Still in Root

- Make sure script finished successfully
- Check for hidden files: `dir /ah`
- Try manual move via File Explorer

---

## Quick Reference

| Method            | Time  | Difficulty    |
| ----------------- | ----- | ------------- |
| PowerShell Script | 1 min | ⭐ Easy       |
| Command Prompt    | 3 min | ⭐⭐ Medium   |
| File Explorer     | 5 min | ⭐⭐⭐ Manual |

---

## Done! 🎉

Your documentation is now organized in `/docs` folder.

**Next:** Run `pnpm dev` and start developing!

```cmd
pnpm verify && pnpm seed && pnpm dev
```
