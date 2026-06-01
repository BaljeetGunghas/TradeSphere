import { describe, it, expect, beforeEach } from 'vitest';
import LearningService from '../../services/learning.service.js';

describe('LearningService', () => {
  const tenantId = 'test-tenant';

  describe('Course Operations', () => {
    it('should create a course', async () => {
      const courseData = {
        title: 'Trading Basics',
        slug: 'trading-basics',
        category: 'Trading',
        level: 'BEGINNER',
        isFree: true,
        tenantId,
      };

      const result = await LearningService.createCourse(courseData);
      expect(result).toBeDefined();
    });

    it('should get published courses', async () => {
      const result = await LearningService.getPublishedCourses(tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should search courses', async () => {
      const result = await LearningService.searchCourses('trading', tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should get featured courses', async () => {
      const courses = await LearningService.getFeaturedCourses(tenantId);
      expect(Array.isArray(courses)).toBe(true);
    });

    it('should get trending courses', async () => {
      const courses = await LearningService.getTrendingCourses(tenantId);
      expect(Array.isArray(courses)).toBe(true);
    });
  });

  describe('Enrollment Operations', () => {
    it('should enroll in course', async () => {
      const progress = await LearningService.enrollCourse('course-1', 'client-1', 'provider-1', tenantId);
      expect(progress).toBeDefined();
      expect(progress.status).toBe('ENROLLED');
    });

    it('should complete course', async () => {
      const progress = await LearningService.completeCourse('progress-1', tenantId);
      expect(progress).toBeDefined();
    });

    it('should get client dashboard', async () => {
      const dashboard = await LearningService.getClientDashboard('client-1', tenantId);
      expect(dashboard).toBeDefined();
      expect(dashboard.inProgress).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Quiz Operations', () => {
    it('should start quiz attempt', async () => {
      const attempt = await LearningService.startQuizAttempt('quiz-1', 'course-1', 'client-1', 'provider-1', tenantId);
      expect(attempt).toBeDefined();
      expect(attempt.status).toBe('IN_PROGRESS');
    });

    it('should submit quiz attempt', async () => {
      const attempt = await LearningService.startQuizAttempt('quiz-1', 'course-1', 'client-1', 'provider-1', tenantId);
      const submitted = await LearningService.submitQuizAttempt(attempt._id.toString(), tenantId, []);
      expect(submitted).toBeDefined();
    });

    it('should get client stats', async () => {
      const stats = await LearningService.getClientStats('client-1', tenantId);
      expect(stats).toBeDefined();
    });
  });

  describe('Certificate Operations', () => {
    it('should generate certificate', async () => {
      const certificate = await LearningService.generateCertificate('progress-1', tenantId);
      expect(certificate).toBeDefined();
    });
  });

  describe('Review Operations', () => {
    it('should create review', async () => {
      const review = await LearningService.createReview('course-1', 'client-1', 5, 'Great Course', 'Loved it', tenantId);
      expect(review).toBeDefined();
    });

    it('should approve review', async () => {
      const review = await LearningService.createReview('course-1', 'client-1', 4, 'Good', 'Well structured', tenantId);
      const approved = await LearningService.approveReview(review._id.toString(), tenantId);
      expect(approved?.status).toBe('APPROVED');
    });
  });

  describe('Bookmark Operations', () => {
    it('should add bookmark', async () => {
      const progress = await LearningService.addBookmark('progress-1', 'lesson-1', tenantId);
      expect(progress).toBeDefined();
    });

    it('should remove bookmark', async () => {
      const progress = await LearningService.removeBookmark('progress-1', 'lesson-1', tenantId);
      expect(progress).toBeDefined();
    });
  });
});
