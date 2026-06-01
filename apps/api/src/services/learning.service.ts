import CourseRepository from '../database/repositories/CourseRepository.js';
import ModuleRepository from '../database/repositories/ModuleRepository.js';
import LessonRepository from '../database/repositories/LessonRepository.js';
import QuizRepository from '../database/repositories/QuizRepository.js';
import QuestionRepository from '../database/repositories/QuestionRepository.js';
import QuizAttemptRepository from '../database/repositories/QuizAttemptRepository.js';
import LearningProgressRepository from '../database/repositories/LearningProgressRepository.js';
import CertificateRepository from '../database/repositories/CertificateRepository.js';
import CourseReviewRepository from '../database/repositories/CourseReviewRepository.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('LearningService');

export default class LearningService {
  static async createCourse(data: any) {
    try {
      return await CourseRepository.create(data);
    } catch (error) {
      logger.error('Failed to create course', error);
      throw error;
    }
  }

  static async getCourseById(id: string, tenantId: string) {
    try {
      return await CourseRepository.findById(id, tenantId);
    } catch (error) {
      logger.error('Failed to get course', error);
      throw error;
    }
  }

  static async getPublishedCourses(tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await CourseRepository.findPublished(tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get published courses', error);
      throw error;
    }
  }

  static async getCoursesByCategory(category: string, tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await CourseRepository.findByCategory(category, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get courses by category', error);
      throw error;
    }
  }

  static async searchCourses(query: string, tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await CourseRepository.searchCourses(query, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to search courses', error);
      throw error;
    }
  }

  static async getFeaturedCourses(tenantId: string) {
    try {
      return await CourseRepository.getFeaturedCourses(tenantId);
    } catch (error) {
      logger.error('Failed to get featured courses', error);
      throw error;
    }
  }

  static async getTrendingCourses(tenantId: string) {
    try {
      return await CourseRepository.getTrendingCourses(tenantId);
    } catch (error) {
      logger.error('Failed to get trending courses', error);
      throw error;
    }
  }

  static async enrollCourse(courseId: string, clientId: string, providerId: string, tenantId: string) {
    try {
      const course = await CourseRepository.findById(courseId, tenantId);
      if (!course) throw new Error('Course not found');

      const totalLessons = (await LessonRepository.findByCourse(courseId, tenantId, 1, 1000)).total;

      const progress = await LearningProgressRepository.create({
        courseId,
        clientId,
        providerId,
        enrolledAt: new Date(),
        lastAccessedAt: new Date(),
        totalLessons,
        status: 'ENROLLED',
        tenantId,
      });

      await CourseRepository.incrementEnrollments(courseId, tenantId);
      return progress;
    } catch (error) {
      logger.error('Failed to enroll course', error);
      throw error;
    }
  }

  static async completeCourse(progressId: string, tenantId: string) {
    try {
      const progress = await LearningProgressRepository.update(progressId, tenantId, {
        status: 'COMPLETED',
        completedAt: new Date(),
        completionPercent: 100,
      });

      if (progress) {
        await CourseRepository.incrementCompletions(progress.courseId, tenantId);
      }

      return progress;
    } catch (error) {
      logger.error('Failed to complete course', error);
      throw error;
    }
  }

  static async updateProgress(progressId: string, tenantId: string, data: any) {
    try {
      return await LearningProgressRepository.update(progressId, tenantId, {
        ...data,
        lastAccessedAt: new Date(),
      });
    } catch (error) {
      logger.error('Failed to update progress', error);
      throw error;
    }
  }

  static async getClientDashboard(clientId: string, tenantId: string) {
    try {
      const inProgress = await LearningProgressRepository.getInProgressCourses(clientId, tenantId);
      const completed = await LearningProgressRepository.getCompletedCourses(clientId, tenantId);
      const certificates = await CertificateRepository.findByClient(clientId, tenantId, 1, 10);

      return {
        inProgress: inProgress.length,
        completed: completed.length,
        certificates: certificates.data,
        enrolledCourses: inProgress,
        completedCourses: completed,
      };
    } catch (error) {
      logger.error('Failed to get client dashboard', error);
      throw error;
    }
  }

  static async addBookmark(progressId: string, lessonId: string, tenantId: string) {
    try {
      return await LearningProgressRepository.addBookmark(progressId, tenantId, lessonId);
    } catch (error) {
      logger.error('Failed to add bookmark', error);
      throw error;
    }
  }

  static async removeBookmark(progressId: string, lessonId: string, tenantId: string) {
    try {
      return await LearningProgressRepository.removeBookmark(progressId, tenantId, lessonId);
    } catch (error) {
      logger.error('Failed to remove bookmark', error);
      throw error;
    }
  }

  static async startQuizAttempt(quizId: string, courseId: string, clientId: string, providerId: string, tenantId: string) {
    try {
      const quiz = await QuizRepository.findById(quizId, tenantId);
      if (!quiz) throw new Error('Quiz not found');

      const questions = quiz.randomizeQuestions
        ? await QuestionRepository.findRandomByQuiz(quizId, tenantId, quiz.questionsCount)
        : (await QuestionRepository.findByQuiz(quizId, tenantId, 1, quiz.questionsCount)).data;

      const attempt = await QuizAttemptRepository.create({
        quizId,
        courseId,
        clientId,
        providerId,
        startedAt: new Date(),
        totalQuestions: questions.length,
        status: 'IN_PROGRESS',
        tenantId,
        answers: questions.map(q => ({ questionId: q._id.toString() })),
      });

      return attempt;
    } catch (error) {
      logger.error('Failed to start quiz attempt', error);
      throw error;
    }
  }

  static async submitQuizAttempt(attemptId: string, tenantId: string, answers: any[]) {
    try {
      const attempt = await QuizAttemptRepository.findById(attemptId, tenantId);
      if (!attempt) throw new Error('Attempt not found');

      let correctCount = 0;
      let totalPoints = 0;
      const processedAnswers = [];

      for (const answer of answers) {
        const question = await QuestionRepository.findById(answer.questionId, tenantId);
        if (!question) continue;

        let isCorrect = false;
        let points = 0;

        if (question.type === 'MULTIPLE_CHOICE') {
          isCorrect = answer.selectedAnswer === question.correctAnswer;
        } else if (question.type === 'MULTI_SELECT') {
          isCorrect = JSON.stringify(answer.selectedAnswers?.sort()) === JSON.stringify(question.correctAnswers?.sort());
        } else if (question.type === 'TRUE_FALSE') {
          isCorrect = answer.selectedAnswer === question.correctAnswer;
        }

        if (isCorrect) {
          correctCount++;
          points = question.points;
        }

        totalPoints += points;
        processedAnswers.push({
          questionId: answer.questionId,
          ...answer,
          isCorrect,
          points,
        });
      }

      const scorePercent = (correctCount / attempt.totalQuestions) * 100;
      const quiz = await QuizRepository.findById(attempt.quizId, tenantId);
      const passed = scorePercent >= (quiz?.passingPercentage || 70);

      const timeSpent = Date.now() - attempt.startedAt.getTime();

      return await QuizAttemptRepository.update(attemptId, tenantId, {
        completedAt: new Date(),
        answeredQuestions: answers.length,
        correctAnswers: correctCount,
        score: totalPoints,
        scorePercent,
        passed,
        timeSpent,
        status: 'COMPLETED',
        answers: processedAnswers,
      });
    } catch (error) {
      logger.error('Failed to submit quiz attempt', error);
      throw error;
    }
  }

  static async generateCertificate(progressId: string, tenantId: string, type: 'COMPLETION' | 'PROVIDER' | 'COMPETITION' = 'COMPLETION') {
    try {
      const progress = await LearningProgressRepository.findById(progressId, tenantId);
      if (!progress || progress.status !== 'COMPLETED') throw new Error('Progress must be completed');

      const course = await CourseRepository.findById(progress.courseId, tenantId);
      if (!course || !course.certificateEnabled) throw new Error('Certificate not enabled for this course');

      const certificateNumber = `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      return await CertificateRepository.create({
        courseId: progress.courseId,
        clientId: progress.clientId,
        providerId: progress.providerId,
        certificateType: type,
        title: `${course.title} - Certificate of Completion`,
        certificateNumber,
        issuedAt: new Date(),
        isVerified: true,
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to generate certificate', error);
      throw error;
    }
  }

  static async createReview(courseId: string, clientId: string, rating: number, title: string, content: string, tenantId: string) {
    try {
      const review = await CourseReviewRepository.create({
        courseId,
        clientId,
        rating,
        title,
        content,
        status: 'PENDING',
        tenantId,
      });

      const avgRating = await CourseReviewRepository.getCourseAverageRating(courseId, tenantId);
      await CourseRepository.updateRating(courseId, tenantId, avgRating);

      return review;
    } catch (error) {
      logger.error('Failed to create review', error);
      throw error;
    }
  }

  static async approveReview(reviewId: string, tenantId: string) {
    try {
      const review = await CourseReviewRepository.update(reviewId, tenantId, {
        status: 'APPROVED',
      });

      if (review) {
        const avgRating = await CourseReviewRepository.getCourseAverageRating(review.courseId, tenantId);
        await CourseRepository.updateRating(review.courseId, tenantId, avgRating);
      }

      return review;
    } catch (error) {
      logger.error('Failed to approve review', error);
      throw error;
    }
  }

  static async getProviderAnalytics(providerId: string, tenantId: string) {
    try {
      const stats = await LearningProgressRepository.getProviderStats(providerId, tenantId);
      return stats;
    } catch (error) {
      logger.error('Failed to get provider analytics', error);
      throw error;
    }
  }

  static async getClientStats(clientId: string, tenantId: string) {
    try {
      const stats = await QuizAttemptRepository.getClientQuizStats(clientId, tenantId);
      return stats;
    } catch (error) {
      logger.error('Failed to get client stats', error);
      throw error;
    }
  }
}
