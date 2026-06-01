import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('should display login page', async ({ page }) => {
    await page.goto('/login');

    expect(await page.locator('h1').textContent()).toContain('TradeSphere');
    expect(page.locator('input[type="email"]')).toBeVisible();
    expect(page.locator('input[type="password"]')).toBeVisible();
    expect(page.locator('button:has-text("Sign In")')).toBeVisible();
  });

  test('should validate email input', async ({ page }) => {
    await page.goto('/login');

    const emailInput = page.locator('input[type="email"]');
    await emailInput.fill('invalid-email');
    await page.locator('button:has-text("Sign In")').click();

    const errorText = page.locator('text=Please enter a valid email address');
    expect(errorText).toBeVisible();
  });

  test('should validate password length', async ({ page }) => {
    await page.goto('/login');

    const passwordInput = page.locator('input[type="password"]');
    await passwordInput.fill('short');
    await page.locator('button:has-text("Sign In")').click();

    const errorText = page.locator(
      'text=Password must be at least 8 characters'
    );
    expect(errorText).toBeVisible();
  });

  test('should handle login error', async ({ page }) => {
    await page.goto('/login');

    // Fill form with test credentials
    await page.locator('input[type="email"]').fill('test@example.com');
    await page.locator('input[type="password"]').fill('TestPassword123');

    // Mock API to return error
    await page.route('**/api/v1/auth/login', (route) => {
      route.abort('failed');
    });

    await page.locator('button:has-text("Sign In")').click();

    // Should show error message
    const errorMessage = page.locator('[role="alert"]');
    expect(errorMessage).toBeVisible();
  });

  test('should disable button while loading', async ({ page }) => {
    await page.goto('/login');

    await page.locator('input[type="email"]').fill('test@example.com');
    await page.locator('input[type="password"]').fill('TestPassword123');

    const button = page.locator('button:has-text("Sign In")');

    // Mock API to be slow
    await page.route('**/api/v1/auth/login', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      route.abort();
    });

    await button.click();

    // Button should be disabled while loading
    expect(button).toBeDisabled();
  });

  test('should show input validation on blur', async ({ page }) => {
    await page.goto('/login');

    const emailInput = page.locator('input[type="email"]');

    // Focus and blur with invalid email
    await emailInput.focus();
    await emailInput.fill('invalid');
    await emailInput.blur();

    const errorText = page.locator('text=Please enter a valid email address');
    expect(errorText).toBeVisible();
  });
});

test.describe('Protected Routes', () => {
  test('should redirect unauthenticated user to login', async ({ page }) => {
    // Clear auth token from storage
    page.context().clearCookies();
    await page.evaluate(() => localStorage.clear());

    await page.goto('/dashboard');

    // Should redirect to login
    expect(page.url()).toContain('/login');
  });

  test('should allow authenticated user to access dashboard', async ({ page }) => {
    // Set auth token in storage
    await page.context().addCookies([
      {
        name: 'auth-token',
        value: 'test-token',
        url: 'http://localhost:3000',
      },
    ]);

    // Mock auth endpoint
    await page.route('**/api/v1/auth/me', (route) => {
      route.continue();
    });

    await page.goto('/dashboard');

    // Should stay on dashboard (not redirect)
    expect(page.url()).toContain('/dashboard');
  });
});
