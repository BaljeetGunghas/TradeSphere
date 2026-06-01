import { IAiProvider } from './IAiProvider.js';
import { createLogger } from '../../../utils/logger.js';

const logger = createLogger('GeminiProvider');

export class GeminiProvider implements IAiProvider {
  name = 'GEMINI';
  models = ['gemini-pro', 'gemini-pro-vision'];
  private apiKey: string;
  private baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async isAvailable(): Promise<boolean> {
    try {
      if (!this.apiKey) return false;
      return true;
    } catch (error) {
      logger.error('Gemini availability check failed', error);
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
      if (!this.apiKey) throw new Error('Gemini API key not configured');

      const model = options?.model || 'gemini-pro';
      const temperature = options?.temperature || 0.7;

      const response = await fetch(
        `${this.baseUrl}/${model}:generateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: messages.map(m => ({
              role: m.role === 'user' ? 'user' : 'model',
              parts: [{ text: m.content }],
            })),
            generationConfig: {
              temperature,
              maxOutputTokens: options?.maxTokens || 1024,
            },
          }),
        }
      );

      const data: any = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error?.message || 'Gemini API error');
      }

      const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const tokens = data.usageMetadata?.totalTokenCount || 0;
      const cost = this.calculateCost(model, tokens);

      return {
        content,
        tokens,
        cost,
        model,
      };
    } catch (error) {
      logger.error('Gemini chat failed', error);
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
    return this.calculateCost('gemini-pro', tokens);
  }

  private calculateCost(model: string, tokens: number): number {
    const rates: Record<string, number> = {
      'gemini-pro': 0.000005,
      'gemini-pro-vision': 0.00001,
    };
    return tokens * (rates[model] || rates['gemini-pro']);
  }
}
