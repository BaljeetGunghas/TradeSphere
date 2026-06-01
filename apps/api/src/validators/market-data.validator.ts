import { z } from 'zod';

export const SyncInstrumentsSchema = z.object({
  exchange: z.enum(['NSE', 'BSE', 'MCX', 'NFO']),
  instruments: z.array(
    z.object({
      symbol: z.string(),
      instrumentToken: z.string(),
      isin: z.string(),
      type: z.enum(['EQUITY', 'ETF', 'INDEX', 'FUTURE', 'OPTION', 'CURRENCY', 'COMMODITY']),
      name: z.string(),
      lotSize: z.number(),
      tickSize: z.number(),
      sector: z.string().optional(),
      industry: z.string().optional(),
      expiryDate: z.date().optional(),
      strikePrice: z.number().optional(),
      optionType: z.enum(['CE', 'PE']).optional(),
      underlyingSymbol: z.string().optional(),
    })
  ),
});

export const SyncPricesSchema = z.object({
  exchange: z.enum(['NSE', 'BSE', 'MCX', 'NFO']),
  prices: z.array(
    z.object({
      instrumentToken: z.string(),
      symbol: z.string(),
      open: z.number(),
      high: z.number(),
      low: z.number(),
      close: z.number(),
      ltp: z.number(),
      volume: z.number(),
      oi: z.number().optional(),
      change: z.number(),
      changePercent: z.number(),
      bid: z.number().optional(),
      bidSize: z.number().optional(),
      ask: z.number().optional(),
      askSize: z.number().optional(),
      timestamp: z.string(),
    })
  ),
});

export function validateSyncInstruments(data: any) {
  return SyncInstrumentsSchema.safeParse(data);
}

export function validateSyncPrices(data: any) {
  return SyncPricesSchema.safeParse(data);
}
