import { TradeSphereClient } from '../../client';
import {
  Course,
  Lesson,
  Quiz,
  CourseProgress,
  CompleteLesson,
  SubmitQuizRequest,
  QuizResult,
  GetCoursesRequest,
  GetCoursesResponse,
  GetLessonsRequest,
  GetLessonsResponse,
  Certificate,
} from './types';

export class LearningModule {
  constructor(private client: TradeSphereClient) {}

  async getCourses(request?: GetCoursesRequest): Promise<GetCoursesResponse> {
    const params = {
      ...(request?.category && { category: request.category }),
      ...(request?.level && { level: request.level }),
      ...(request?.search && { search: request.search }),
      ...(request?.limit && { limit: request.limit }),
      ...(request?.offset && { offset: request.offset }),
    };
    return this.client.get('/learning/courses', { params });
  }

  async getCourse(courseId: string): Promise<Course> {
    return this.client.get(`/learning/courses/${courseId}`);
  }

  async enrollCourse(courseId: string): Promise<CourseProgress> {
    return this.client.post(`/learning/courses/${courseId}/enroll`, {});
  }

  async unenrollCourse(courseId: string): Promise<{ message: string }> {
    return this.client.post(`/learning/courses/${courseId}/unenroll`, {});
  }

  async getCourseProgress(courseId: string): Promise<CourseProgress> {
    return this.client.get(`/learning/courses/${courseId}/progress`);
  }

  async getLessons(request: GetLessonsRequest): Promise<GetLessonsResponse> {
    const params = {
      ...(request.limit && { limit: request.limit }),
      ...(request.offset && { offset: request.offset }),
    };
    return this.client.get(`/learning/courses/${request.courseId}/lessons`, { params });
  }

  async getLesson(courseId: string, lessonId: string): Promise<Lesson> {
    return this.client.get(`/learning/courses/${courseId}/lessons/${lessonId}`);
  }

  async completeLesson(request: CompleteLesson): Promise<CourseProgress> {
    return this.client.post(`/learning/courses/${request.courseId}/lessons/${request.lessonId}/complete`, {});
  }

  async getQuiz(courseId: string, quizId: string): Promise<Quiz> {
    return this.client.get(`/learning/courses/${courseId}/quizzes/${quizId}`);
  }

  async submitQuiz(courseId: string, request: SubmitQuizRequest): Promise<QuizResult> {
    return this.client.post(`/learning/courses/${courseId}/quizzes/${request.quizId}/submit`, request);
  }

  async getQuizResult(courseId: string, quizId: string): Promise<QuizResult> {
    return this.client.get(`/learning/courses/${courseId}/quizzes/${quizId}/result`);
  }

  async getEnrolledCourses(): Promise<{
    courses: (Course & { progress: CourseProgress })[];
  }> {
    return this.client.get('/learning/my-courses');
  }

  async getMyCertificates(): Promise<Certificate[]> {
    const response = await this.client.get<{ certificates: Certificate[] }>('/learning/certificates');
    return response.certificates;
  }

  async getCertificate(certificateId: string): Promise<Certificate> {
    return this.client.get(`/learning/certificates/${certificateId}`);
  }

  async getRecommendedCourses(): Promise<Course[]> {
    const response = await this.client.get<GetCoursesResponse>('/learning/recommended');
    return response.courses;
  }

  async searchCourses(query: string): Promise<Course[]> {
    const response = await this.client.get<GetCoursesResponse>('/learning/courses', {
      params: { search: query },
    });
    return response.courses;
  }

  async getCourseCategories(): Promise<string[]> {
    const response = await this.client.get<{ categories: string[] }>('/learning/categories');
    return response.categories;
  }
}
