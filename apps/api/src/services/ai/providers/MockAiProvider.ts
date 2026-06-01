import { IAiProvider } from './IAiProvider.js';

export class MockAiProvider implements IAiProvider {
  name = 'MOCK';
  models = ['mock-model-1', 'mock-model-2'];

  async isAvailable(): Promise<boolean> {
    return true;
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
    const lastMessage = messages[messages.length - 1]?.content || '';
    const mockResponses: Record<string, string> = {
      portfolio: 'Your portfolio shows strong diversification across sectors. Consider rebalancing tech exposure.',
      risk: 'Current portfolio volatility is within acceptable range. Monitor correlation between holdings.',
      recommendation: 'Based on your profile, consider the Advanced Trading course and joining the Q3 competition.',
      default: 'This is a mock AI response for your query. In production, this would use real AI providers.',
    };

    let response = mockResponses.default;
    if (lastMessage.toLowerCase().includes('portfolio')) response = mockResponses.portfolio;
    else if (lastMessage.toLowerCase().includes('risk')) response = mockResponses.risk;
    else if (lastMessage.toLowerCase().includes('recommend')) response = mockResponses.recommendation;

    const tokens = Math.ceil(response.split(' ').length * 1.3);
    const cost = tokens * 0.00002;

    return {
      content: response,
      tokens,
      cost,
      model: options?.model || 'mock-model-1',
    };
  }

  async countTokens(content: string): Promise<number> {
    return Math.ceil(content.split(' ').length * 1.3);
  }

  async estimateCost(tokens: number): Promise<number> {
    return tokens * 0.00002;
  }
}
