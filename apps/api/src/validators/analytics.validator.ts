import { z } from 'zod';

export const leaderboardQuerySchema = z.object({
  query: z.object({
    type: z.enum(['CLIENT_RETURNS', 'CLIENT_RISK_ADJUSTED', 'PROVIDER_RETURNS', 'PROVIDER_CLIENTS', 'CONSISTENCY', 'RECOVERY']),
    period: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY', 'ALL_TIME']),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  }),
});

export const snapshotQuerySchema = z.object({
  query: z.object({
    page: z.string().regex(/^\d+$/).transform(Number).optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  }),
});

export const comparisonQuerySchema = z.object({
  query: z.object({
    period1: z.string(),
    period2: z.string(),
  }),
});
