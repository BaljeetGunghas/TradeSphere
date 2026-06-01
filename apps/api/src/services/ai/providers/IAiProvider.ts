export interface IAiProvider {
  name: string;
  models: string[];
  isAvailable(): Promise<boolean>;
  chat(messages: Array<{ role: string; content: string }>, options?: any): Promise<{
    content: string;
    tokens: number;
    cost: number;
    model: string;
  }>;
  countTokens(content: string): Promise<number>;
  estimateCost(tokens: number): Promise<number>;
}
