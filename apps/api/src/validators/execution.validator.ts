import { z } from 'zod';

export const executeOrderSchema = z.object({
  body: z.object({
    executionPrice: z.number().min(0.01),
    quantity: z.number().int().min(1),
    executionMode: z.enum(['MANUAL', 'AUTOMATED', 'ALGO']).optional(),
    brokerTradeId: z.string().optional(),
    commission: z.number().min(0).optional(),
  }),
});
