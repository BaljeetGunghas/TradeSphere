import { IAiProvider } from './IAiProvider.js';
import { createLogger } from '../../../utils/logger.js';

const logger = createLogger('OpenAiProvider');

export class OpenAiProvider implements IAiProvider {
  name = 'OPENAI';
  models = ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo'];
  private apiKey: string;
  private baseUrl = 'https://api.openai.com/v1';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async isAvailable(): Promise<boolean> {
    try {
      if (!this.apiKey) return false;
      return true;
    } catch (error) {
      logger.error('OpenAI availability check failed', error);
      return false;
    }
  }

  async chat(
    messages: Array<{ role: string; content: string }>,
    options?: any
  ): Promise<{
    content: string;
    tokens: number;
    cost: number;
    model: string;
  }> {
    try {
      if (!this.apiKey) throw new Error('OpenAI API key not configured');

      const model = options?.model || 'gpt-3.5-turbo';
      const temperature = options?.temperature || 0.7;
      const maxTokens = options?.maxTokens || 1000;

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: messages.map(m => ({
            role: m.role.toLowerCase(),
            content: m.content,
          })),
          temperature,
          max_tokens: maxTokens,
        }),
      });

      const data: any = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'OpenAI API error');
      }

      const content = data.choices[0]?.message?.content || '';
      const tokens = data.usage?.total_tokens || 0;
      const cost = this.calculateCost(model, tokens);

      return {
        content,
        tokens,
        cost,
        model,
      };
    } catch (error) {
      logger.error('OpenAI chat failed', error);
      throw error;
    }
  }

  async countTokens(content: string): Promise<number> {
    try {
      const approxTokens = Math.ceil(content.split(/\s+/).length * 1.3);
      return approxTokens;
    } catch (error) {
      logger.error('Token counting failed', error);
      throw error;
    }
  }

  async estimateCost(tokens: number): Promise<number> {
    return this.calculateCost('gpt-3.5-turbo', tokens);
  }

  private calculateCost(model: string, tokens: number): number {
    const rates: Record<string, number> = {
      'gpt-4': 0.00003,
      'gpt-4-turbo': 0.00001,
      'gpt-3.5-turbo': 0.0000005,
    };
    return tokens * (rates[model] || rates['gpt-3.5-turbo']);
  }
}
