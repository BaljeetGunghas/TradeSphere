export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  instructor: string;
  duration: number;
  rating: number;
  reviews: number;
  enrolledCount: number;
  price: number;
  createdAt: string;
  updatedAt: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  content: string;
  videoUrl?: string;
  duration: number;
  order: number;
  createdAt: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  lessonId?: string;
  title: string;
  questions: QuizQuestion[];
  passingScore: number;
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface CourseProgress {
  userId: string;
  courseId: string;
  enrolledAt: string;
  completedAt?: string;
  progress: number;
  lessonsCompleted: number;
  totalLessons: number;
  quizzesCompleted: number;
  averageQuizScore: number;
}

export interface EnrollCourseRequest {
  courseId: string;
}

export interface CompleteLesson {
  courseId: string;
  lessonId: string;
}

export interface SubmitQuizRequest {
  quizId: string;
  answers: number[];
}

export interface QuizResult {
  quizId: string;
  score: number;
  passed: boolean;
  totalQuestions: number;
  correctAnswers: number;
  submittedAt: string;
}

export interface GetCoursesRequest {
  category?: string;
  level?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface GetCoursesResponse {
  courses: Course[];
  total: number;
  limit: number;
  offset: number;
}

export interface GetLessonsRequest {
  courseId: string;
  limit?: number;
  offset?: number;
}

export interface GetLessonsResponse {
  lessons: Lesson[];
  total: number;
}

export interface Certificate {
  id: string;
  userId: string;
  courseId: string;
  courseName: string;
  issuedAt: string;
  certificateUrl: string;
}
