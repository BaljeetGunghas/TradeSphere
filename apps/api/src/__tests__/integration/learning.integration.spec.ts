import { describe, it, expect, beforeEach } from 'vitest';
import CourseRepository from '../../database/repositories/CourseRepository.js';
import ModuleRepository from '../../database/repositories/ModuleRepository.js';
import LessonRepository from '../../database/repositories/LessonRepository.js';
import QuizRepository from '../../database/repositories/QuizRepository.js';
import QuestionRepository from '../../database/repositories/QuestionRepository.js';
import QuizAttemptRepository from '../../database/repositories/QuizAttemptRepository.js';
import LearningProgressRepository from '../../database/repositories/LearningProgressRepository.js';
import CertificateRepository from '../../database/repositories/CertificateRepository.js';
import CourseReviewRepository from '../../database/repositories/CourseReviewRepository.js';
import LearningService from '../../services/learning.service.js';

describe('Learning Integration Tests', () => {
  const tenantId = 'test-tenant';

  describe('Course Repository', () => {
    it('should create and retrieve course', async () => {
      const courseData = {
        title: 'Advanced Trading',
        slug: 'advanced-trading',
        providerId: 'provider-1',
        category: 'Trading',
        level: 'ADVANCED',
        status: 'PUBLISHED',
        tenantId,
      };

      const course = await CourseRepository.create(courseData);
      expect(course).toBeDefined();
      expect(course.title).toBe('Advanced Trading');
    });

    it('should find published courses', async () => {
      const result = await CourseRepository.findPublished(tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should search courses', async () => {
      const result = await CourseRepository.searchCourses('trading', tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should increment enrollments', async () => {
      const course = await CourseRepository.create({
        title: 'Test Course',
        slug: 'test-course',
        providerId: 'provider-1',
        category: 'Trading',
        tenantId,
      });

      const updated = await CourseRepository.incrementEnrollments(course._id.toString(), tenantId);
      expect(updated?.enrollmentCount).toBe(1);
    });
  });

  describe('Module Repository', () => {
    it('should create and retrieve module', async () => {
      const moduleData = {
        courseId: 'course-1',
        title: 'Module 1',
        order: 1,
        tenantId,
      };

      const module = await ModuleRepository.create(moduleData);
      expect(module).toBeDefined();
      expect(module.title).toBe('Module 1');
    });

    it('should find modules by course', async () => {
      const result = await ModuleRepository.findByCourse('course-1', tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });
  });

  describe('Lesson Repository', () => {
    it('should create and retrieve lesson', async () => {
      const lessonData = {
        courseId: 'course-1',
        moduleId: 'module-1',
        title: 'Introduction to Trading',
        type: 'VIDEO',
        order: 1,
        tenantId,
      };

      const lesson = await LessonRepository.create(lessonData);
      expect(lesson).toBeDefined();
      expect(lesson.type).toBe('VIDEO');
    });

    it('should find lessons by module', async () => {
      const result = await LessonRepository.findByModule('module-1', tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });
  });

  describe('Quiz Repository', () => {
    it('should create and retrieve quiz', async () => {
      const quizData = {
        courseId: 'course-1',
        title: 'Quiz 1',
        questionsCount: 10,
        passingPercentage: 70,
        tenantId,
      };

      const quiz = await QuizRepository.create(quizData);
      expect(quiz).toBeDefined();
      expect(quiz.questionsCount).toBe(10);
    });

    it('should find quizzes by course', async () => {
      const result = await QuizRepository.findByCourse('course-1', tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });
  });

  describe('Question Repository', () => {
    it('should create and retrieve question', async () => {
      const questionData = {
        quizId: 'quiz-1',
        questionText: 'What is the stock market?',
        type: 'MULTIPLE_CHOICE',
        options: [
          { text: 'Option A', isCorrect: true },
          { text: 'Option B', isCorrect: false },
        ],
        order: 1,
        tenantId,
      };

      const question = await QuestionRepository.create(questionData);
      expect(question).toBeDefined();
      expect(question.type).toBe('MULTIPLE_CHOICE');
    });

    it('should find questions by quiz', async () => {
      const result = await QuestionRepository.findByQuiz('quiz-1', tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should find random questions', async () => {
      const questions = await QuestionRepository.findRandomByQuiz('quiz-1', tenantId, 5);
      expect(Array.isArray(questions)).toBe(true);
    });
  });

  describe('Quiz Attempt Repository', () => {
    it('should create and retrieve quiz attempt', async () => {
      const attemptData = {
        quizId: 'quiz-1',
        courseId: 'course-1',
        clientId: 'client-1',
        providerId: 'provider-1',
        startedAt: new Date(),
        totalQuestions: 10,
        status: 'IN_PROGRESS',
        tenantId,
      };

      const attempt = await QuizAttemptRepository.create(attemptData);
      expect(attempt).toBeDefined();
      expect(attempt.status).toBe('IN_PROGRESS');
    });

    it('should find quiz attempts by client', async () => {
      const result = await QuizAttemptRepository.findByQuizAndClient('quiz-1', 'client-1', tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should get client quiz stats', async () => {
      const stats = await QuizAttemptRepository.getClientQuizStats('client-1', tenantId);
      expect(stats).toBeDefined();
    });
  });

  describe('Learning Progress Repository', () => {
    it('should create and retrieve progress', async () => {
      const progressData = {
        courseId: 'course-1',
        clientId: 'client-1',
        providerId: 'provider-1',
        enrolledAt: new Date(),
        lastAccessedAt: new Date(),
        totalLessons: 10,
        status: 'ENROLLED',
        tenantId,
      };

      const progress = await LearningProgressRepository.create(progressData);
      expect(progress).toBeDefined();
      expect(progress.status).toBe('ENROLLED');
    });

    it('should find progress by client and course', async () => {
      const progress = await LearningProgressRepository.findByClientAndCourse('client-1', 'course-1', tenantId);
      expect(progress).toBeDefined();
    });

    it('should add bookmark', async () => {
      const progress = await LearningProgressRepository.create({
        courseId: 'course-1',
        clientId: 'client-1',
        providerId: 'provider-1',
        enrolledAt: new Date(),
        lastAccessedAt: new Date(),
        totalLessons: 10,
        tenantId,
      });

      const updated = await LearningProgressRepository.addBookmark(progress._id.toString(), tenantId, 'lesson-1');
      expect(updated?.bookmarkedLessons).toContain('lesson-1');
    });
  });

  describe('Certificate Repository', () => {
    it('should create and retrieve certificate', async () => {
      const certData = {
        courseId: 'course-1',
        clientId: 'client-1',
        providerId: 'provider-1',
        certificateType: 'COMPLETION',
        title: 'Certificate of Completion',
        certificateNumber: 'CERT-001',
        issuedAt: new Date(),
        tenantId,
      };

      const certificate = await CertificateRepository.create(certData);
      expect(certificate).toBeDefined();
      expect(certificate.certificateType).toBe('COMPLETION');
    });

    it('should find certificates by client', async () => {
      const result = await CertificateRepository.findByClient('client-1', tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });
  });

  describe('Course Review Repository', () => {
    it('should create and retrieve review', async () => {
      const reviewData = {
        courseId: 'course-1',
        clientId: 'client-1',
        rating: 5,
        title: 'Excellent',
        content: 'Great course',
        status: 'APPROVED',
        tenantId,
      };

      const review = await CourseReviewRepository.create(reviewData);
      expect(review).toBeDefined();
      expect(review.rating).toBe(5);
    });

    it('should find reviews by course', async () => {
      const result = await CourseReviewRepository.findByCourse('course-1', tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should get course average rating', async () => {
      const rating = await CourseReviewRepository.getCourseAverageRating('course-1', tenantId);
      expect(typeof rating).toBe('number');
    });
  });

  describe('Learning Service', () => {
    it('should enroll in course', async () => {
      const progress = await LearningService.enrollCourse('course-1', 'client-1', 'provider-1', tenantId);
      expect(progress).toBeDefined();
      expect(progress.status).toBe('ENROLLED');
    });

    it('should create review', async () => {
      const review = await LearningService.createReview('course-1', 'client-1', 5, 'Great', 'Loved it', tenantId);
      expect(review).toBeDefined();
    });

    it('should get client dashboard', async () => {
      const dashboard = await LearningService.getClientDashboard('client-1', tenantId);
      expect(dashboard).toBeDefined();
      expect(dashboard.inProgress).toBeGreaterThanOrEqual(0);
    });
  });
});
