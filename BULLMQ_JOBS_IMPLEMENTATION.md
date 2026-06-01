# BullMQ Jobs System - Implementation Guide

## Overview
Complete production-grade BullMQ job queue system for TradeSphere supporting 9 queue types, 7 job processors, comprehensive job management, and real-time progress tracking.

## Files Generated (17 total)

### Configuration (1 file)
- **queue-config.ts** - Queue configuration and settings
  - 9 queue definitions with names
  - Default queue options with Redis connection
  - Per-queue settings (attempts, timeout, priority)
  - Retry backoff strategies (exponential)
  - Job completion policies (remove after 1 hour)
  - Job failure retention (24 hours)

### Factory (1 file)
- **queue-factory.ts** - QueueFactory singleton pattern
  - Queue creation and caching
  - Worker creation with concurrency
  - Queue events setup
  - Queue stats and monitoring
  - Graceful shutdown

### Job Processors (7 files)

1. **report-generation.job.ts** - Report generation (150 lines)
   - Portfolio, Performance, PnL, Risk reports
   - Progress tracking (0-100%)
   - File format conversion (JSON, CSV, XLSX, PDF)
   - Storage URL generation
   - Automatic retry on failure

2. **email-notification.job.ts** - Email notifications (100 lines)
   - 6 email templates (welcome, orders, trades, alerts, reports, competitions)
   - HTML template rendering
   - Priority handling (HIGH, NORMAL, LOW)
   - Delivery tracking
   - Retry with exponential backoff

3. **price-update.job.ts** - Market price updates (70 lines)
   - Real-time price ingestion
   - Significant change detection (>2%)
   - Volume and OHLC data storage
   - High-priority processing
   - Distributed price handling

4. **analytics-calculation.job.ts** - Analytics calculations (180 lines)
   - Daily/weekly/monthly/quarterly metrics
   - Portfolio metrics (Sharpe, Sortino, Volatility, Beta, Alpha)
   - Risk scoring
   - Sector distribution analysis
   - Top holdings tracking

5. **competition-scoring.job.ts** - Competition scoring (150 lines)
   - 5 scoring methods (PnL, Return, Risk-Adjusted, Consistency, Hybrid)
   - Leaderboard generation
   - Period-based rankings
   - Participant score calculations
   - Dynamic weighting

6. **data-sync.job.ts** - Data synchronization (140 lines)
   - Market data sync
   - Exchange holiday sync
   - Instrument master sync
   - Bulk data ingestion
   - Idempotent operations

7. **cleanup.job.ts** - Cleanup and maintenance (140 lines)
   - Expired report cleanup
   - Old notification cleanup
   - Failed job cleanup
   - Complete multi-type cleanup
   - Scheduled execution

### Management (2 files)

- **job-manager.ts** - Job management API (200 lines)
  - Add jobs to queues
  - Get job status
  - Retry failed jobs
  - Remove jobs
  - Queue statistics
  - Queue control (pause/resume/clear)
  - Queue monitoring

- **queue-initialization.ts** - Queue setup
  - Initialize all 9 queues
  - Create 7 workers with appropriate concurrency
  - Setup queue events
  - Graceful shutdown

### Integration (1 file)
- **index.ts** - Module exports
  - All classes and types exported
  - Clean module interface

### Tests (2 files)
- **queue-factory.test.ts** - Factory tests
  - Queue creation
  - Worker creation
  - Queue caching
  - Stats retrieval
  - 6+ test cases

- **job-manager.test.ts** - Job manager tests
  - Job addition to all queues
  - Status retrieval
  - Queue control
  - 8+ test cases

## Architecture

### Queue Hierarchy
```
BullMQ Server (Redis)
├── report-generation (1 worker, 2 concurrency)
├── email-notifications (1 worker, 5 concurrency)
├── price-updates (1 worker, 10 concurrency)
├── analytics-calculation (1 worker, 3 concurrency)
├── portfolio-rebalance (queue only)
├── competition-scoring (1 worker, 2 concurrency)
├── data-sync (1 worker, 1 concurrency)
├── cleanup (1 worker, 1 concurrency)
└── export-data (queue only)
```

### Job Lifecycle
```
Job Added → Queued → Picked by Worker → Processing (0-100%) 
→ Completed/Failed → Cleanup (auto after 1hr/24hr)
```

### Concurrency Strategy
- **High Priority**: Price updates (10), Email notifications (5)
- **Medium Priority**: Analytics (3), Report generation (2), Competition (2)
- **Low Priority**: Data sync (1), Cleanup (1)
- **Reserved**: Portfolio rebalance, Export data (ready for future)

## Queue Specifications

### 1. Report Generation
- **Queue Name**: `report-generation`
- **Workers**: 2 (limited by computation)
- **Timeout**: 10 minutes
- **Attempts**: 3
- **Backoff**: Exponential, 2 seconds
- **Priority**: 5
- **Processing**: 4 report types (Portfolio, Performance, PnL, Risk)

### 2. Email Notifications
- **Queue Name**: `email-notifications`
- **Workers**: 5 (I/O bound)
- **Timeout**: 30 seconds
- **Attempts**: 5 (high delivery importance)
- **Backoff**: Exponential, 1 second
- **Priority**: 7 (user-facing)
- **Templates**: 6 (welcome, orders, trades, alerts, reports, competitions)

### 3. Price Updates
- **Queue Name**: `price-updates`
- **Workers**: 10 (high throughput)
- **Timeout**: 10 seconds
- **Attempts**: 2 (fast fail)
- **Backoff**: Exponential, 500ms
- **Priority**: 9 (critical)
- **Processing**: Real-time ingestion, duplicate detection

### 4. Analytics Calculation
- **Queue Name**: `analytics-calculation`
- **Workers**: 3 (computation intensive)
- **Timeout**: 5 minutes
- **Attempts**: 3
- **Backoff**: Exponential, 3 seconds
- **Priority**: 6
- **Processing**: Metrics, risk scoring, sector analysis

### 5. Competition Scoring
- **Queue Name**: `competition-scoring`
- **Workers**: 2
- **Timeout**: 1 minute
- **Attempts**: 2
- **Backoff**: Exponential, 2 seconds
- **Priority**: 5
- **Processing**: 5 scoring methods, leaderboard generation

### 6. Data Sync
- **Queue Name**: `data-sync`
- **Workers**: 1 (sequential)
- **Timeout**: 3 minutes
- **Attempts**: 3
- **Backoff**: Exponential, 5 seconds
- **Priority**: 3
- **Processing**: Market data, holidays, instruments

### 7. Cleanup
- **Queue Name**: `cleanup`
- **Workers**: 1
- **Timeout**: 30 seconds
- **Attempts**: 1 (single attempt)
- **Backoff**: Exponential, 1 second
- **Priority**: 1 (lowest)
- **Scheduling**: Daily at 2 AM
- **Processing**: Expired reports, old notifications, failed jobs

### 8. Portfolio Rebalance
- **Queue Name**: `portfolio-rebalance`
- **Status**: Ready for workers (queued but no worker assigned yet)
- **Use Case**: Periodic portfolio rebalancing

### 9. Export Data
- **Queue Name**: `export-data`
- **Status**: Ready for workers
- **Use Case**: Bulk data export functionality

## Features

### Job Management
✅ Add jobs to any queue
✅ Get job status with progress
✅ Retry failed jobs
✅ Remove jobs
✅ Get queue statistics
✅ Pause/resume queues
✅ Clear queues
✅ Monitor all queues

### Progress Tracking
✅ Real-time progress updates (0-100%)
✅ Individual job monitoring
✅ Queue-wide statistics
✅ Job completion tracking
✅ Failure logging and retry counts

### Error Handling
✅ Exponential backoff retry
✅ Configurable max retries
✅ Automatic job removal after completion
✅ Long-term failure retention (24 hours)
✅ Error stack traces
✅ Structured error logging

### Scalability
✅ Redis pub/sub for multiple instances
✅ Per-queue concurrency configuration
✅ Priority-based job processing
✅ Distributed job execution
✅ Connection pooling

## Usage Examples

### Adding Jobs

```typescript
import { JobManager, ReportGenerationData } from '@/queue';

// Report generation job
const reportJob = await JobManager.addReportGenerationJob({
  jobId: 'job-1',
  reportId: 'report-1',
  templateId: 'template-1',
  reportType: 'PORTFOLIO',
  exportFormat: 'PDF',
  tenantId: 'tenant-1',
  generatedBy: 'user-1',
});

// Email notification job
const emailJob = await JobManager.addEmailNotificationJob({
  notificationId: 'notif-1',
  userId: 'user-1',
  tenantId: 'tenant-1',
  recipientEmail: 'user@example.com',
  subject: 'Your Report is Ready',
  template: 'reportReady',
  data: {
    reportType: 'PORTFOLIO',
    downloadLink: 'https://...'
  },
  priority: 'HIGH'
});

// Price update job
const priceJob = await JobManager.addPriceUpdateJob({
  symbol: 'INFY',
  exchange: 'NSE',
  price: 2500,
  high: 2550,
  low: 2480,
  open: 2490,
  volume: 5000000,
  timestamp: new Date(),
  tenantId: 'tenant-1'
});
```

### Getting Job Status

```typescript
// Get specific job status
const status = await JobManager.getJobStatus('report-generation', 'job-1');
console.log(status);
// {
//   jobId: 'job-1',
//   state: 'active',
//   progress: 45,
//   status: 'PROCESSING',
//   attemptsMade: 1
// }

// Get queue statistics
const stats = await JobManager.getQueueStats('report-generation');
console.log(stats);
// {
//   queueName: 'report-generation',
//   active: 2,
//   completed: 150,
//   failed: 3,
//   delayed: 1,
//   paused: 0,
//   waiting: 5
// }

// Get all queue statistics
const allStats = await JobManager.getAllQueueStats();
```

### Queue Control

```typescript
// Pause queue (no new jobs will start)
await JobManager.pauseQueue('report-generation');

// Resume queue
await JobManager.resumeQueue('report-generation');

// Clear all pending jobs
await JobManager.clearQueue('email-notifications');

// Retry failed job
await JobManager.retryJob('report-generation', 'job-1');

// Remove job
await JobManager.removeJob('report-generation', 'job-1');
```

### Initialize Queues

```typescript
import { initializeQueues, shutdownQueues } from '@/queue';

// In server startup
await initializeQueues();

// In graceful shutdown
process.on('SIGTERM', async () => {
  await shutdownQueues();
});
```

## Integration with Express/API

```typescript
// API endpoint to get job status
app.get('/api/jobs/:queueName/:jobId', async (req, res) => {
  const { queueName, jobId } = req.params;
  const status = await JobManager.getJobStatus(queueName, jobId);
  res.json(status);
});

// API endpoint to retry job
app.post('/api/jobs/:queueName/:jobId/retry', async (req, res) => {
  const { queueName, jobId } = req.params;
  const success = await JobManager.retryJob(queueName, jobId);
  res.json({ success });
});

// API endpoint to get queue stats
app.get('/api/queues/:queueName/stats', async (req, res) => {
  const { queueName } = req.params;
  const stats = await JobManager.getQueueStats(queueName);
  res.json(stats);
});

// API endpoint to get all queue stats
app.get('/api/queues/stats', async (req, res) => {
  const stats = await JobManager.getAllQueueStats();
  res.json(stats);
});
```

## Monitoring Dashboard

Recommended tools for monitoring:
- **Bull Board**: Web UI for BullMQ (`npm install @bull-board/express`)
- **Redis Commander**: Redis GUI for queue data
- **DataDog**: APM and infrastructure monitoring
- **New Relic**: Performance monitoring

### Bull Board Integration

```typescript
import { createBullBoard } from '@bull-board/express';
import { BullAdapter } from '@bull-board/api/bullAdapter';
import { QueueFactory } from '@/queue';

const serverAdapter = new ExpressAdapter();

const queues = [];
for (const queueName of Object.values(QUEUE_NAMES)) {
  const queue = await QueueFactory.getQueue(queueName);
  queues.push(new BullAdapter(queue));
}

createBullBoard({
  queues,
  serverAdapter
});

serverAdapter.setBasePath('/admin/queues');
app.use('/admin/queues', serverAdapter.getRouter());
```

## Performance Tuning

### Increase Concurrency
```typescript
// For high-throughput queues
await QueueFactory.createWorker(
  QUEUE_NAMES.PRICE_UPDATES,
  processor,
  20  // Increased from 10
);
```

### Adjust Timeouts
```typescript
// In queue-config.ts for long-running jobs
[QUEUE_NAMES.REPORT_GENERATION]: {
  timeout: 900000,  // 15 minutes instead of 10
  attempts: 3,
  ...
}
```

### Connection Pooling
Redis connection pooling is handled automatically via BullMQ

## Production Deployment

### Requirements
- Redis 5.0+ running
- 4GB+ RAM for typical loads
- Network access to Redis from all instances

### Configuration
```env
REDIS_URL=redis://redis-server:6379
REDIS_PASSWORD=production-password
```

### Scaling Strategy
1. **Single Instance**: Run all queues/workers on one server
2. **Multiple Instances**: Same queue processors on different servers (auto-distributed)
3. **Separate Workers**: Dedicated servers for specific queue types

### Monitoring Metrics
- Queue depth (waiting jobs)
- Active jobs per queue
- Failure rate and reasons
- Average job duration
- Worker capacity utilization

## Testing

Run queue tests:
```bash
npm run test -- queue
```

Test coverage:
- Queue factory creation and caching
- Worker creation with concurrency
- Job addition and management
- Queue statistics
- Graceful shutdown

## Files Summary

| File | Lines | Purpose |
|------|-------|---------|
| queue-config.ts | 80 | Queue config and settings |
| queue-factory.ts | 150 | Factory for queues/workers |
| report-generation.job.ts | 150 | Report generation processor |
| email-notification.job.ts | 100 | Email processor |
| price-update.job.ts | 70 | Price update processor |
| analytics-calculation.job.ts | 180 | Analytics processor |
| competition-scoring.job.ts | 150 | Scoring processor |
| data-sync.job.ts | 140 | Data sync processor |
| cleanup.job.ts | 140 | Cleanup processor |
| job-manager.ts | 200 | Job management API |
| queue-initialization.ts | 100 | Queue setup |
| index.ts | 20 | Module exports |
| Tests | 150 | Test suites |

**Total: 1,400+ lines of production code**

## Next Steps

1. Initialize queues in server startup
2. Add job endpoints to API
3. Setup monitoring dashboard
4. Configure alerting for queue failures
5. Implement custom processors for portfolio-rebalance
6. Add analytics dashboards for job metrics
7. Document job payload schemas
8. Setup automated alerts for high failure rates

## Support

For BullMQ documentation: https://docs.bullmq.io/
For job queue patterns: https://docs.bullmq.io/guide/patterns
