import { z } from 'zod';

export const levelEnum = z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']);
export const lessonTypeEnum = z.enum(['VIDEO', 'PDF', 'ARTICLE', 'PRESENTATION', 'LIVE_SESSION', 'ASSIGNMENT']);
export const questionTypeEnum = z.enum(['MULTIPLE_CHOICE', 'MULTI_SELECT', 'TRUE_FALSE', 'DESCRIPTIVE']);
export const certificateTypeEnum = z.enum(['COMPLETION', 'PROVIDER', 'COMPETITION']);

export const createCourseSchema = z.object({
  title: z.string().min(3).max(255),
  slug: z.string().min(3).max(255),
  description: z.string().max(2000).optional(),
  thumbnail: z.string().url().optional(),
  banner: z.string().url().optional(),
  category: z.string(),
  subcategory: z.string().optional(),
  level: levelEnum.default('BEGINNER'),
  language: z.string().default('en'),
  duration: z.number().nonnegative().default(0),
  tags: z.array(z.string()).optional(),
  price: z.number().nonnegative().default(0),
  isFree: z.boolean().default(false),
  certificateEnabled: z.boolean().default(false),
  metadata: z.record(z.any()).optional(),
});

export const updateCourseSchema = createCourseSchema.partial();

export const createModuleSchema = z.object({
  courseId: z.string(),
  title: z.string().min(3).max(255),
  description: z.string().max(1000).optional(),
  order: z.number().int().positive(),
  duration: z.number().nonnegative().default(0),
  metadata: z.record(z.any()).optional(),
});

export const createLessonSchema = z.object({
  courseId: z.string(),
  moduleId: z.string(),
  title: z.string().min(3).max(255),
  description: z.string().max(1000).optional(),
  type: lessonTypeEnum,
  content: z.record(z.any()).optional(),
  order: z.number().int().positive(),
  duration: z.number().nonnegative().default(0),
  metadata: z.record(z.any()).optional(),
});

export const createQuizSchema = z.object({
  courseId: z.string(),
  moduleId: z.string().optional(),
  lessonId: z.string().optional(),
  title: z.string().min(3).max(255),
  description: z.string().max(1000).optional(),
  questionsCount: z.number().int().positive(),
  passingPercentage: z.number().min(0).max(100).default(70),
  timeLimit: z.number().positive().optional(),
  allowedAttempts: z.number().int().positive().default(3),
  randomizeQuestions: z.boolean().default(false),
  randomizeOptions: z.boolean().default(false),
  showResults: z.boolean().default(true),
  showCorrectAnswers: z.boolean().default(true),
  metadata: z.record(z.any()).optional(),
});

export const createQuestionSchema = z.object({
  quizId: z.string(),
  questionText: z.string().min(5),
  type: questionTypeEnum,
  options: z.array(z.object({
    text: z.string(),
    isCorrect: z.boolean(),
  })).optional(),
  correctAnswer: z.string().optional(),
  correctAnswers: z.array(z.string()).optional(),
  explanation: z.string().optional(),
  points: z.number().nonnegative().default(1),
  order: z.number().int().positive(),
  metadata: z.record(z.any()).optional(),
});

export const enrollCourseSchema = z.object({
  courseId: z.string(),
});

export const submitQuizSchema = z.object({
  attemptId: z.string(),
  answers: z.array(z.object({
    questionId: z.string(),
    selectedAnswer: z.string().optional(),
    selectedAnswers: z.array(z.string()).optional(),
    descriptiveAnswer: z.string().optional(),
  })),
});

export const createReviewSchema = z.object({
  courseId: z.string(),
  rating: z.number().min(1).max(5),
  title: z.string().optional(),
  content: z.string().optional(),
});

type CreateCourse = z.infer<typeof createCourseSchema>;
type CreateModule = z.infer<typeof createModuleSchema>;
type CreateLesson = z.infer<typeof createLessonSchema>;
type CreateQuiz = z.infer<typeof createQuizSchema>;
type CreateQuestion = z.infer<typeof createQuestionSchema>;
type EnrollCourse = z.infer<typeof enrollCourseSchema>;
type SubmitQuiz = z.infer<typeof submitQuizSchema>;
type CreateReview = z.infer<typeof createReviewSchema>;

export {
  CreateCourse,
  CreateModule,
  CreateLesson,
  CreateQuiz,
  CreateQuestion,
  EnrollCourse,
  SubmitQuiz,
  CreateReview,
};
