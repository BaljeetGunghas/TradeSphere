import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    symbol: z.string().min(1).max(50),
    exchange: z.enum(['NSE', 'BSE', 'MCX', 'NFO']),
    orderType: z.enum(['MARKET', 'LIMIT', 'STOP', 'STOP_LIMIT']),
    side: z.enum(['BUY', 'SELL']),
    quantity: z.number().int().min(1),
    price: z.number().min(0.01),
    stopPrice: z.number().optional(),
    expiryDate: z.string().datetime().optional(),
  }),
});

export const bracketOrderSchema = z.object({
  body: z.object({
    parentOrder: z.object({
      symbol: z.string().min(1),
      exchange: z.enum(['NSE', 'BSE', 'MCX', 'NFO']),
      orderType: z.enum(['MARKET', 'LIMIT']),
      side: z.enum(['BUY', 'SELL']),
      quantity: z.number().int().min(1),
      price: z.number().min(0.01),
    }),
    childOrders: z.array(
      z.object({
        orderType: z.enum(['LIMIT', 'STOP']),
        side: z.enum(['BUY', 'SELL']),
        quantity: z.number().int().min(1),
        price: z.number().min(0.01),
        stopPrice: z.number().optional(),
      })
    ).min(2).max(2),
  }),
});
