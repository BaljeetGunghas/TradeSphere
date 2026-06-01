import { IMarketDataProvider, ProviderConfig } from './types/provider.interface.js';
import { UpstoxProvider } from './providers/upstox.provider.js';
import { AngelOneProvider } from './providers/angel-one.provider.js';
import { DhanProvider } from './providers/dhan.provider.js';
import { ZerodhaProvider } from './providers/zerodha.provider.js';
import { MockProvider } from './providers/mock.provider.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('ProviderFactory');

type ProviderType = 'upstox' | 'angel-one' | 'dhan' | 'zerodha' | 'mock';

export class MarketDataProviderFactory {
  private static providers: Map<string, IMarketDataProvider> = new Map();

  static createProvider(type: ProviderType, config: ProviderConfig): IMarketDataProvider {
    const key = `${type}:${config.broker}`;

    // Return cached provider if exists
    if (this.providers.has(key)) {
      return this.providers.get(key)!;
    }

    let provider: IMarketDataProvider;

    switch (type) {
      case 'upstox':
        provider = new UpstoxProvider(config);
        break;

      case 'angel-one':
        provider = new AngelOneProvider(config);
        break;

      case 'dhan':
        provider = new DhanProvider(config);
        break;

      case 'zerodha':
        provider = new ZerodhaProvider(config);
        break;

      case 'mock':
        provider = new MockProvider(config);
        break;

      default:
        throw new Error(`Unknown provider type: ${type}`);
    }

    this.providers.set(key, provider);
    logger.info(`Created ${type} provider for ${config.broker}`);

    return provider;
  }

  static getProvider(key: string): IMarketDataProvider | undefined {
    return this.providers.get(key);
  }

  static removeProvider(key: string): void {
    const provider = this.providers.get(key);
    if (provider) {
      try {
        provider.disconnect();
      } catch (error) {
        logger.error(`Error disconnecting provider ${key}`, error);
      }
      this.providers.delete(key);
      logger.info(`Removed provider ${key}`);
    }
  }

  static async disconnectAll(): Promise<void> {
    const disconnectPromises = Array.from(this.providers.entries()).map(async ([key, provider]) => {
      try {
        await provider.disconnect();
        logger.info(`Disconnected provider ${key}`);
      } catch (error) {
        logger.error(`Error disconnecting provider ${key}`, error);
      }
    });

    await Promise.all(disconnectPromises);
    this.providers.clear();
  }

  static getAllProviders(): Map<string, IMarketDataProvider> {
    return new Map(this.providers);
  }
}
