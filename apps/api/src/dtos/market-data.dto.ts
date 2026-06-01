export class InstrumentDTO {
  id!: string;
  symbol!: string;
  exchange!: string;
  name!: string;
  type!: string;
  lotSize!: number;
  tickSize!: number;
  sector?: string;
  industry?: string;
  tradingStatus!: string;
  lastPrice?: number;
}

export class InstrumentDetailDTO extends InstrumentDTO {
  instrumentToken!: string;
  isin!: string;
  description?: string;
  expiryDate?: Date;
  strikePrice?: number;
  optionType?: string;
  underlyingSymbol?: string;
  marketCap?: number;
  metadata?: any;
}

export class PriceDTO {
  symbol!: string;
  exchange!: string;
  open!: number;
  high!: number;
  low!: number;
  close!: number;
  ltp!: number;
  volume!: number;
  oi?: number;
  change!: number;
  changePercent!: number;
  timestamp!: Date;
}

export class MarketStatusDTO {
  exchange!: string;
  isOpen!: boolean;
  status!: string;
  isHoliday!: boolean;
  marketStartTime!: string;
  marketEndTime!: string;
  timezone!: string;
  segments!: any[];
}

export class MarketIndexDTO {
  symbol!: string;
  name!: string;
  exchange!: string;
  open!: number;
  high!: number;
  low!: number;
  close!: number;
  ltp!: number;
  change!: number;
  changePercent!: number;
  volume!: number;
  timestamp!: Date;
}

export class InstrumentListResponseDTO {
  instruments!: InstrumentDTO[];
  total!: number;
  page!: number;
  limit!: number;
  totalPages!: number;
}

export class ExchangeDTO {
  code!: string;
  name!: string;
  displayName!: string;
  isOpen!: boolean;
  timezone!: string;
}

export class SyncResultDTO {
  synced!: number;
  failed?: number;
  updated?: number;
}
