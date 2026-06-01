export class ChatRequest {
  conversationId: string;
  message: string;
  provider?: string;
}

export class ChatResponse {
  content: string;
  tokens: number;
  cost: number;
  conversationId: string;
}

export class CreateConversationRequest {
  type: string;
  title: string;
  clientId?: string;
  provider?: string;
}

export class ConversationResponse {
  _id: string;
  userId: string;
  type: string;
  title: string;
  provider: string;
  model: string;
  messageCount: number;
  totalTokens: number;
  estimatedCost: number;
  createdAt: Date;
  updatedAt: Date;
}

export class GenerateInsightRequest {
  clientId: string;
  insightType: string;
  title: string;
  description: string;
  severity?: string;
  actionItems?: string[];
}

export class InsightResponse {
  _id: string;
  clientId: string;
  insightType: string;
  title: string;
  description: string;
  severity: string;
  confidence: number;
  actionItems: string[];
  generatedAt: Date;
  isActive: boolean;
}

export class GenerateRecommendationRequest {
  clientId: string;
  recommendationType: string;
  targetId: string;
  title: string;
  description: string;
  priority?: string;
  score?: number;
  reasons?: string[];
}

export class RecommendationResponse {
  _id: string;
  clientId: string;
  recommendationType: string;
  targetId: string;
  title: string;
  description: string;
  priority: string;
  score: number;
  status: string;
  generatedAt: Date;
}

export class CreateFeedbackRequest {
  feedbackType: string;
  rating: number;
  conversationId?: string;
  recommendationId?: string;
  comment?: string;
  result?: string;
}

export class FeedbackResponse {
  _id: string;
  userId: string;
  feedbackType: string;
  rating: number;
  comment?: string;
  createdAt: Date;
}

export class ProviderResponse {
  name: string;
  models: string[];
}

export class MessageResponse {
  _id: string;
  conversationId: string;
  role: string;
  content: string;
  tokens: number;
  createdAt: Date;
}
