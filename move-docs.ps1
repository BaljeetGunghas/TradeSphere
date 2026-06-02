# PowerShell Script to Move Documentation Files to /docs Folder
# Usage: Run this script from the TradeSphere root directory
# .\move-docs.ps1

# Set error action preference
$ErrorActionPreference = "Continue"

# Get the script's directory (where the script is running from)
$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $rootDir

Write-Host "TradeSphere Documentation Reorganization" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Create docs folder if it doesn't exist
$docsFolder = Join-Path $rootDir "docs"
if (-not (Test-Path $docsFolder)) {
    Write-Host "Creating /docs folder..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $docsFolder -Force | Out-Null
    Write-Host "✓ /docs folder created" -ForegroundColor Green
} else {
    Write-Host "✓ /docs folder already exists" -ForegroundColor Green
}

# List of markdown files to move
$filesToMove = @(
    "GETTING_STARTED.md",
    "LOCAL_SETUP.md",
    "DEVELOPMENT.md",
    "INFRASTRUCTURE.md",
    "STARTUP_SUMMARY.md",
    "FILES_CREATED.md",
    "QUICK_REFERENCE.md",
    "DATABASE_SCHEMA.md",
    "README.md",
    "IMPLEMENTATION_PROGRESS.md",
    "PRODUCTION_READINESS_REPORT.md",
    "PRODUCTION_READINESS_AUDIT_2.md",
    "SOCKET_INFRASTRUCTURE.md",
    "SOCKET_INFRASTRUCTURE_COMPLETION.md",
    "BULLMQ_JOBS_IMPLEMENTATION.md",
    "BULLMQ_COMPLETION_REPORT.md",
    "AUDIT_COMPLIANCE_IMPLEMENTATION.md",
    "AUTH_MODULE_COMPLETE.md",
    "TRADING_COMPETITIONS.md",
    "BENCHMARK_SUPPORT.md",
    "PHASE5_COMPLETION_SUMMARY.md",
    "PHASE_21_REPORTING_ENGINE.md",
    "PHASE_21_COMPLETION_REPORT.md",
    "ADMIN_APP_IMPLEMENTATION.md",
    "PROVIDER_APP_IMPLEMENTATION.md",
    "WEB_APP_IMPLEMENTATION.md",
    "API_SDK_IMPLEMENTATION.md",
    "GENERATION_PLAN.md"
)

Write-Host ""
Write-Host "Moving documentation files..." -ForegroundColor Yellow
Write-Host ""

$movedCount = 0
$skippedCount = 0
$errorCount = 0

foreach ($file in $filesToMove) {
    $sourcePath = Join-Path $rootDir $file
    $destPath = Join-Path $docsFolder $file

    if (Test-Path $sourcePath) {
        try {
            Move-Item -Path $sourcePath -Destination $destPath -Force
            Write-Host "✓ Moved: $file" -ForegroundColor Green
            $movedCount++
        } catch {
            Write-Host "✗ Error moving: $file - $_" -ForegroundColor Red
            $errorCount++
        }
    } else {
        Write-Host "  Skipped: $file (not found)" -ForegroundColor Gray
        $skippedCount++
    }
}

Write-Host ""
Write-Host "Moving backend files..." -ForegroundColor Yellow

# Move backend DATABASE_LAYER.md
$backendFile = Join-Path $rootDir "backend\DATABASE_LAYER.md"
if (Test-Path $backendFile) {
    $backendDocsFolder = Join-Path $docsFolder "backend"
    if (-not (Test-Path $backendDocsFolder)) {
        New-Item -ItemType Directory -Path $backendDocsFolder -Force | Out-Null
    }
    try {
        Move-Item -Path $backendFile -Destination (Join-Path $backendDocsFolder "DATABASE_LAYER.md") -Force
        Write-Host "✓ Moved: backend/DATABASE_LAYER.md" -ForegroundColor Green
        $movedCount++
    } catch {
        Write-Host "✗ Error moving backend/DATABASE_LAYER.md - $_" -ForegroundColor Red
        $errorCount++
    }
}

Write-Host ""
Write-Host "Summary" -ForegroundColor Cyan
Write-Host "=======" -ForegroundColor Cyan
Write-Host "Moved:   $movedCount files" -ForegroundColor Green
Write-Host "Skipped: $skippedCount files" -ForegroundColor Gray
Write-Host "Errors:  $errorCount files" -ForegroundColor Red if ($errorCount -gt 0)
Write-Host ""

# List what's now in docs folder
Write-Host "Files in /docs folder:" -ForegroundColor Cyan
Get-ChildItem -Path $docsFolder -Filter "*.md" | ForEach-Object {
    Write-Host "  - $($_.Name)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "✓ Documentation reorganization complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Review: docs/README.md (documentation index)"
Write-Host "2. Start: pnpm verify && pnpm seed && pnpm dev"
Write-Host "3. Visit: http://localhost:3000"
Write-Host ""
