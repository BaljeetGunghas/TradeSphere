import { z } from 'zod';

export const createWatchlistSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255),
    description: z.string().max(1000).optional(),
    isPublic: z.boolean().optional(),
    color: z.string().optional(),
  }),
});

export const updateWatchlistSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255).optional(),
    description: z.string().max(1000).optional(),
    isPublic: z.boolean().optional(),
    color: z.string().optional(),
  }),
});

export const addItemSchema = z.object({
  body: z.object({
    instrumentId: z.string().min(1),
    symbol: z.string().min(1).max(50),
    exchange: z.enum(['NSE', 'BSE', 'MCX', 'NFO']),
    notes: z.string().max(500).optional(),
  }),
});

export const reorderItemsSchema = z.object({
  body: z.object({
    items: z.array(
      z.object({
        id: z.string().min(1),
        displayOrder: z.number().min(0),
      })
    ).min(1),
  }),
});

export const shareWatchlistSchema = z.object({
  body: z.object({
    userId: z.string().min(1),
    userType: z.enum(['CLIENT', 'SERVICE_PROVIDER']),
    permissions: z.array(z.enum(['VIEW', 'EDIT', 'DELETE', 'SHARE'])).min(1),
    expiresAt: z.string().datetime().optional(),
  }),
});

export const importWatchlistSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255),
    data: z.object({
      watchlist: z.object({
        description: z.string().optional(),
        color: z.string().optional(),
        isPublic: z.boolean().optional(),
      }).optional(),
      items: z.array(
        z.object({
          instrumentId: z.string().optional(),
          symbol: z.string().min(1),
          exchange: z.enum(['NSE', 'BSE', 'MCX', 'NFO']),
          notes: z.string().optional(),
          tags: z.array(z.string()).optional(),
          alerts: z.array(z.object({
            type: z.enum(['PRICE_ABOVE', 'PRICE_BELOW', 'VOLUME_SURGE', 'LIMIT_UP', 'LIMIT_DOWN']),
            value: z.number(),
            enabled: z.boolean(),
          })).optional(),
        })
      ).optional(),
    }),
  }),
});
