import { IAiProvider } from './IAiProvider.js';
import { OpenAiProvider } from './OpenAiProvider.js';
import { ClaudeProvider } from './ClaudeProvider.js';
import { GeminiProvider } from './GeminiProvider.js';
import { MockAiProvider } from './MockAiProvider.js';
import { createLogger } from '../../../utils/logger.js';

const logger = createLogger('AiProviderFactory');

export class AiProviderFactory {
  private static providers: Map<string, IAiProvider> = new Map();
  private static defaultProvider: string = 'MOCK';

  static initialize(config: Record<string, any>) {
    try {
      if (config.openaiApiKey) {
        this.providers.set('OPENAI', new OpenAiProvider(config.openaiApiKey));
      }
      if (config.claudeApiKey) {
        this.providers.set('CLAUDE', new ClaudeProvider(config.claudeApiKey));
      }
      if (config.geminiApiKey) {
        this.providers.set('GEMINI', new GeminiProvider(config.geminiApiKey));
      }

      this.providers.set('MOCK', new MockAiProvider());

      if (config.defaultProvider && this.providers.has(config.defaultProvider)) {
        this.defaultProvider = config.defaultProvider;
      }

      logger.info(`Initialized AI providers: ${Array.from(this.providers.keys()).join(', ')}`);
    } catch (error) {
      logger.error('Failed to initialize AI providers', error);
    }
  }

  static getProvider(providerName?: string): IAiProvider {
    const name = providerName || this.defaultProvider;
    const provider = this.providers.get(name);

    if (!provider) {
      logger.warn(`Provider ${name} not found, falling back to MOCK`);
      return this.providers.get('MOCK')!;
    }

    return provider;
  }

  static async getAvailableProvider(preferredProvider?: string): Promise<IAiProvider> {
    if (preferredProvider) {
      const provider = this.providers.get(preferredProvider);
      if (provider && (await provider.isAvailable())) {
        return provider;
      }
    }

    for (const [name, provider] of this.providers) {
      if (name !== 'MOCK' && (await provider.isAvailable())) {
        return provider;
      }
    }

    return this.providers.get('MOCK')!;
  }

  static getProviders(): Map<string, IAiProvider> {
    return this.providers;
  }

  static setDefaultProvider(providerName: string) {
    if (this.providers.has(providerName)) {
      this.defaultProvider = providerName;
    } else {
      logger.warn(`Provider ${providerName} not found`);
    }
  }
}
