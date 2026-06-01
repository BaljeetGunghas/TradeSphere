import { z } from 'zod';

export const competitionTypeEnum = z.enum(['PUBLIC', 'PRIVATE', 'PROVIDER', 'COMPANY_WIDE']);
export const competitionStatusEnum = z.enum(['DRAFT', 'ACTIVE', 'CLOSED', 'ARCHIVED']);
export const competitionLifecycleEnum = z.enum(['UPCOMING', 'ONGOING', 'COMPLETED']);
export const leaderboardPeriodEnum = z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY']);
export const scoringMethodEnum = z.enum(['PNL', 'RISK_ADJUSTED', 'CONSISTENCY', 'WIN_RATE', 'HYBRID']);
export const rewardTypeEnum = z.enum(['BADGE', 'POINTS', 'CERTIFICATE', 'PRIZE']);
export const achievementTypeEnum = z.enum([
  'FIRST_TRADE',
  'PROFIT_TARGET',
  'LOSS_CONTROL',
  'STREAK',
  'VOLUME',
  'CONSISTENCY',
  'RISK_MANAGEMENT',
  'MARKET_MASTERY',
]);
export const tierEnum = z.enum(['BRONZE', 'SILVER', 'GOLD', 'PLATINUM']);

export const createCompetitionSchema = z.object({
  name: z.string().min(3).max(255),
  description: z.string().max(1000).optional(),
  type: competitionTypeEnum,
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  minParticipants: z.number().positive().optional(),
  maxParticipants: z.number().positive().optional(),
  entryFee: z.number().nonnegative().default(0),
  prizePool: z.number().nonnegative().default(0),
  scoringMethod: scoringMethodEnum.default('PNL'),
  leaderboardTypes: z.array(leaderboardPeriodEnum).default(['DAILY', 'WEEKLY', 'MONTHLY']),
  allowedInstruments: z.array(z.string()).optional(),
  allowedOrderTypes: z.array(z.string()).optional(),
  restrictions: z
    .object({
      maxTradesPerDay: z.number().positive().optional(),
      minOrderValue: z.number().positive().optional(),
      maxOrderValue: z.number().positive().optional(),
      allowShortSelling: z.boolean().default(true),
      allowOptions: z.boolean().default(false),
      allowFutures: z.boolean().default(false),
    })
    .optional(),
  invitedClientIds: z.array(z.string()).optional(),
  metadata: z.record(z.any()).optional(),
});

export const updateCompetitionSchema = createCompetitionSchema.partial();

export const joinCompetitionSchema = z.object({
  competitionId: z.string(),
  clientId: z.string(),
  initialCapital: z.number().positive(),
});

export const leaderboardQuerySchema = z.object({
  competitionId: z.string(),
  period: leaderboardPeriodEnum,
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().default(50),
});

export const awardBadgeSchema = z.object({
  competitionId: z.string(),
  clientId: z.string(),
  rankingType: z.enum(['PNL', 'RISK_ADJUSTED', 'CONSISTENCY', 'WIN_RATE']),
  rank: z.number().positive(),
  badge: z.object({
    name: z.string(),
    icon: z.string().optional(),
    description: z.string().optional(),
  }),
  points: z.number().nonnegative().default(0),
});

export const awardPointsSchema = z.object({
  competitionId: z.string(),
  clientId: z.string(),
  points: z.number().positive(),
});

export const awardPrizeSchema = z.object({
  competitionId: z.string(),
  clientId: z.string(),
  rankingType: z.enum(['PNL', 'RISK_ADJUSTED', 'CONSISTENCY', 'WIN_RATE']),
  rank: z.number().positive(),
  amount: z.number().positive(),
  currency: z.string().default('INR'),
});

export const achievementSchema = z.object({
  competitionId: z.string(),
  clientId: z.string(),
  type: achievementTypeEnum,
  title: z.string(),
  description: z.string().optional(),
  icon: z.string().optional(),
  tier: tierEnum.default('BRONZE'),
  points: z.number().nonnegative().default(0),
  criteria: z
    .object({
      metric: z.string(),
      threshold: z.number(),
      achieved: z.boolean(),
      achievedValue: z.number().optional(),
    })
    .optional(),
});

type CreateCompetition = z.infer<typeof createCompetitionSchema>;
type UpdateCompetition = z.infer<typeof updateCompetitionSchema>;
type JoinCompetition = z.infer<typeof joinCompetitionSchema>;
type AwardBadge = z.infer<typeof awardBadgeSchema>;
type AwardPoints = z.infer<typeof awardPointsSchema>;
type AwardPrize = z.infer<typeof awardPrizeSchema>;
type Achievement = z.infer<typeof achievementSchema>;

export {
  CreateCompetition,
  UpdateCompetition,
  JoinCompetition,
  AwardBadge,
  AwardPoints,
  AwardPrize,
  Achievement,
};
