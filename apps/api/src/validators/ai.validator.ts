import { z } from 'zod';

export const chatSchema = z.object({
  conversationId: z.string(),
  message: z.string().min(1).max(5000),
  provider: z.enum(['OPENAI', 'CLAUDE', 'GEMINI', 'MOCK']).optional(),
});

export const createConversationSchema = z.object({
  type: z.enum(['GENERAL', 'PORTFOLIO_ANALYSIS', 'RISK_ANALYSIS', 'TRADING_ADVICE', 'LEARNING', 'COMPETITION']),
  title: z.string().min(3).max(255),
  clientId: z.string().optional(),
  provider: z.enum(['OPENAI', 'CLAUDE', 'GEMINI', 'MOCK']).optional(),
});

export const generateInsightSchema = z.object({
  clientId: z.string(),
  insightType: z.enum([
    'PORTFOLIO_OVEREXPOSURE',
    'SECTOR_CONCENTRATION',
    'RISK_WARNING',
    'PERFORMANCE_TREND',
    'BEHAVIORAL_ANALYSIS',
    'WINNING_PATTERN',
    'LOSS_PATTERN',
    'TRADE_TIMING',
    'MARKET_OPPORTUNITY',
    'LEARNING_GAP',
    'COMPETITION_OPPORTUNITY',
  ]),
  title: z.string().min(5),
  description: z.string().min(10),
  severity: z.enum(['INFO', 'WARNING', 'CRITICAL']).optional(),
  actionItems: z.array(z.string()).optional(),
});

export const generateRecommendationSchema = z.object({
  clientId: z.string(),
  recommendationType: z.enum(['COURSE', 'PROVIDER', 'COMPETITION', 'WATCHLIST', 'INSTRUMENT', 'STRATEGY', 'RISK_ACTION', 'PORTFOLIO_ACTION']),
  targetId: z.string(),
  title: z.string().min(5),
  description: z.string().min(10),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  score: z.number().min(0).max(100).optional(),
  reasons: z.array(z.string()).optional(),
});

export const feedbackSchema = z.object({
  feedbackType: z.enum(['HELPFUL', 'UNHELPFUL', 'INACCURATE', 'MISLEADING', 'EXCELLENT']),
  rating: z.number().min(1).max(5),
  conversationId: z.string().optional(),
  recommendationId: z.string().optional(),
  comment: z.string().optional(),
  result: z.enum(['POSITIVE', 'NEGATIVE', 'NEUTRAL']).optional(),
});

type Chat = z.infer<typeof chatSchema>;
type CreateConversation = z.infer<typeof createConversationSchema>;
type GenerateInsight = z.infer<typeof generateInsightSchema>;
type GenerateRecommendation = z.infer<typeof generateRecommendationSchema>;
type Feedback = z.infer<typeof feedbackSchema>;

export { Chat, CreateConversation, GenerateInsight, GenerateRecommendation, Feedback };
