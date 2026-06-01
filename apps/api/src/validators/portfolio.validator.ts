import { z } from 'zod';

export const createPortfolioSchema = z.object({
  body: z.object({
    totalCapital: z.number().min(100),
  }),
});

export const updatePortfolioSchema = z.object({
  body: z.object({
    totalCapital: z.number().min(100).optional(),
    status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']).optional(),
  }),
});
