export class CreateCourseRequest {
  title: string;
  slug: string;
  description?: string;
  thumbnail?: string;
  banner?: string;
  category: string;
  subcategory?: string;
  level?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
  language?: string;
  duration?: number;
  tags?: string[];
  price?: number;
  isFree?: boolean;
  certificateEnabled?: boolean;
  metadata?: Record<string, any>;
}

export class CourseResponse {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  thumbnail?: string;
  banner?: string;
  providerId: string;
  category: string;
  subcategory?: string;
  level: string;
  language: string;
  duration: number;
  tags?: string[];
  price: number;
  isFree: boolean;
  status: string;
  rating: number;
  enrollmentCount: number;
  completionCount: number;
  certificateEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateModuleRequest {
  courseId: string;
  title: string;
  description?: string;
  order: number;
  duration?: number;
  metadata?: Record<string, any>;
}

export class ModuleResponse {
  _id: string;
  courseId: string;
  title: string;
  description?: string;
  order: number;
  duration: number;
  lessonsCount: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateLessonRequest {
  courseId: string;
  moduleId: string;
  title: string;
  description?: string;
  type: 'VIDEO' | 'PDF' | 'ARTICLE' | 'PRESENTATION' | 'LIVE_SESSION' | 'ASSIGNMENT';
  content?: Record<string, any>;
  order: number;
  duration?: number;
  metadata?: Record<string, any>;
}

export class LessonResponse {
  _id: string;
  courseId: string;
  moduleId: string;
  title: string;
  description?: string;
  type: string;
  content?: Record<string, any>;
  order: number;
  duration: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateQuizRequest {
  courseId: string;
  moduleId?: string;
  lessonId?: string;
  title: string;
  description?: string;
  questionsCount: number;
  passingPercentage?: number;
  timeLimit?: number;
  allowedAttempts?: number;
  randomizeQuestions?: boolean;
  randomizeOptions?: boolean;
  showResults?: boolean;
  showCorrectAnswers?: boolean;
  metadata?: Record<string, any>;
}

export class QuizResponse {
  _id: string;
  courseId: string;
  moduleId?: string;
  lessonId?: string;
  title: string;
  description?: string;
  questionsCount: number;
  passingPercentage: number;
  timeLimit?: number;
  allowedAttempts: number;
  randomizeQuestions: boolean;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateQuestionRequest {
  quizId: string;
  questionText: string;
  type: 'MULTIPLE_CHOICE' | 'MULTI_SELECT' | 'TRUE_FALSE' | 'DESCRIPTIVE';
  options?: { text: string; isCorrect: boolean }[];
  correctAnswer?: string;
  correctAnswers?: string[];
  explanation?: string;
  points?: number;
  order: number;
  metadata?: Record<string, any>;
}

export class QuestionResponse {
  _id: string;
  quizId: string;
  questionText: string;
  type: string;
  options?: { text: string; isCorrect: boolean }[];
  explanation?: string;
  points: number;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export class QuizAttemptResponse {
  _id: string;
  quizId: string;
  courseId: string;
  clientId: string;
  startedAt: Date;
  completedAt?: Date;
  totalQuestions: number;
  correctAnswers: number;
  score: number;
  scorePercent: number;
  passed: boolean;
  timeSpent: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export class LearningProgressResponse {
  _id: string;
  courseId: string;
  clientId: string;
  providerId: string;
  enrolledAt: Date;
  lastAccessedAt: Date;
  completedAt?: Date;
  completionPercent: number;
  lessonsCompleted: number;
  totalLessons: number;
  quizzesPassed: number;
  status: string;
  bookmarkedLessons: string[];
  createdAt: Date;
  updatedAt: Date;
}

export class CertificateResponse {
  _id: string;
  courseId: string;
  clientId: string;
  providerId: string;
  certificateType: string;
  title: string;
  certificateNumber: string;
  issuedAt: Date;
  expiresAt?: Date;
  downloadUrl?: string;
  verificationUrl?: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class CourseReviewResponse {
  _id: string;
  courseId: string;
  clientId: string;
  rating: number;
  title?: string;
  content?: string;
  helpful: number;
  notHelpful: number;
  verified: boolean;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export class EnrollCourseRequest {
  courseId: string;
}

export class SubmitQuizRequest {
  attemptId: string;
  answers: {
    questionId: string;
    selectedAnswer?: string;
    selectedAnswers?: string[];
    descriptiveAnswer?: string;
  }[];
}

export class CreateReviewRequest {
  courseId: string;
  rating: number;
  title?: string;
  content?: string;
}

export class ClientDashboardResponse {
  inProgress: number;
  completed: number;
  certificates: CertificateResponse[];
  enrolledCourses: LearningProgressResponse[];
  completedCourses: LearningProgressResponse[];
}
