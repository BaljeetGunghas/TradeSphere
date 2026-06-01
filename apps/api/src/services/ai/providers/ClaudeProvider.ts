import { IAiProvider } from './IAiProvider.js';
import { createLogger } from '../../../utils/logger.js';

const logger = createLogger('ClaudeProvider');

export class ClaudeProvider implements IAiProvider {
  name = 'CLAUDE';
  models = ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku'];
  private apiKey: string;
  private baseUrl = 'https://api.anthropic.com/v1';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async isAvailable(): Promise<boolean> {
    try {
      if (!this.apiKey) return false;
      return true;
    } catch (error) {
      logger.error('Claude availability check failed', error);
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
      if (!this.apiKey) throw new Error('Claude API key not configured');

      const model = options?.model || 'claude-3-sonnet';
      const maxTokens = options?.maxTokens || 1024;
      const systemPrompt = options?.systemPrompt || 'You are a helpful AI assistant for trading and investment advice.';

      const response = await fetch(`${this.baseUrl}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: maxTokens,
          system: systemPrompt,
          messages: messages.map(m => ({
            role: m.role.toLowerCase(),
            content: m.content,
          })),
        }),
      });

      const data: any = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Claude API error');
      }

      const content = data.content?.[0]?.text || '';
      const tokens = (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0);
      const cost = this.calculateCost(model, tokens);

      return {
        content,
        tokens,
        cost,
        model,
      };
    } catch (error) {
      logger.error('Claude chat failed', error);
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
    return this.calculateCost('claude-3-sonnet', tokens);
  }

  private calculateCost(model: string, tokens: number): number {
    const rates: Record<string, number> = {
      'claude-3-opus': 0.000015,
      'claude-3-sonnet': 0.000003,
      'claude-3-haiku': 0.00000025,
    };
    return tokens * (rates[model] || rates['claude-3-sonnet']);
  }
}
