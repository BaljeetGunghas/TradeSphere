import { test, expect } from '@playwright/test';

test.describe('Portfolio Management', () => {
  test('should display portfolio overview', async ({ page }) => {
    // Mock authentication
    await page.context().addCookies([
      {
        name: 'auth-token',
        value: 'test-token',
        url: 'http://localhost:3000',
      },
    ]);

    // Mock API responses
    await page.route('**/api/v1/auth/me', (route) => {
      route.continue();
    });

    await page.route('**/api/v1/portfolios', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify([
          {
            id: '1',
            name: 'Main Portfolio',
            totalValue: 50000,
            cash: 10000,
            investedAmount: 40000,
          },
        ]),
      });
    });

    await page.goto('/dashboard/portfolio');

    // Verify portfolio card displays
    const portfolioCard = page.locator('text=Main Portfolio');
    expect(portfolioCard).toBeVisible();

    // Verify portfolio stats
    expect(page.locator('text=50000')).toBeVisible();
    expect(page.locator('text=10000')).toBeVisible();
  });

  describe('Portfolio Details', () => {
    test('should show holdings list', async ({ page }) => {
      await page.context().addCookies([
        {
          name: 'auth-token',
          value: 'test-token',
          url: 'http://localhost:3000',
        },
      ]);

      await page.route('**/api/v1/portfolios/1', (route) => {
        route.respond({
          status: 200,
          body: JSON.stringify({
            id: '1',
            name: 'Main Portfolio',
            totalValue: 50000,
            holdings: [
              {
                symbol: 'AAPL',
                quantity: 10,
                averagePrice: 150,
                currentPrice: 180,
                totalValue: 1800,
                change: 300,
                changePercent: 20,
              },
              {
                symbol: 'GOOGL',
                quantity: 5,
                averagePrice: 2800,
                currentPrice: 3000,
                totalValue: 15000,
                change: 1000,
                changePercent: 7.14,
              },
            ],
          }),
        });
      });

      await page.goto('/dashboard/portfolio/1');

      // Verify holdings display
      expect(page.locator('text=AAPL')).toBeVisible();
      expect(page.locator('text=GOOGL')).toBeVisible();

      // Verify holdings data
      expect(page.locator('text=10')).toBeVisible(); // quantity
      expect(page.locator('text=180')).toBeVisible(); // current price
    });

    test('should display portfolio performance chart', async ({ page }) => {
      await page.context().addCookies([
        {
          name: 'auth-token',
          value: 'test-token',
          url: 'http://localhost:3000',
        },
      ]);

      await page.route('**/api/v1/portfolios/1/history', (route) => {
        route.respond({
          status: 200,
          body: JSON.stringify([
            { timestamp: '2024-01-01', value: 45000 },
            { timestamp: '2024-01-02', value: 47000 },
            { timestamp: '2024-01-03', value: 50000 },
          ]),
        });
      });

      await page.goto('/dashboard/portfolio/1/performance');

      // Verify chart container exists
      const chart = page.locator('[role="img"]');
      expect(chart).toBeVisible();
    });
  });
});

test.describe('Portfolio Operations', () => {
  test('should handle portfolio update', async ({ page }) => {
    await page.context().addCookies([
      {
        name: 'auth-token',
        value: 'test-token',
        url: 'http://localhost:3000',
      },
    ]);

    let updateCalled = false;

    await page.route('**/api/v1/portfolios/1', (route) => {
      if (route.request().method() === 'PUT') {
        updateCalled = true;
        route.respond({
          status: 200,
          body: JSON.stringify({ id: '1', name: 'Updated Portfolio' }),
        });
      } else {
        route.continue();
      }
    });

    await page.goto('/dashboard/portfolio/1/settings');

    // Edit portfolio name
    const nameInput = page.locator('input[name="name"]');
    await nameInput.fill('Updated Portfolio');

    // Submit form
    await page.locator('button:has-text("Save")').click();

    // Verify update was called
    await page.waitForTimeout(500);
    expect(updateCalled).toBe(true);
  });

  test('should handle portfolio deletion with confirmation', async ({ page }) => {
    await page.context().addCookies([
      {
        name: 'auth-token',
        value: 'test-token',
        url: 'http://localhost:3000',
      },
    ]);

    await page.route('**/api/v1/portfolios/1', (route) => {
      if (route.request().method() === 'DELETE') {
        route.respond({ status: 204 });
      } else {
        route.continue();
      }
    });

    await page.goto('/dashboard/portfolio/1/settings');

    // Click delete button
    await page.locator('button:has-text("Delete Portfolio")').click();

    // Verify confirmation dialog
    const confirmDialog = page.locator('[role="dialog"]');
    expect(confirmDialog).toBeVisible();
    expect(confirmDialog).toContainText('Are you sure');

    // Confirm deletion
    await page.locator('button:has-text("Confirm")').click();

    // Verify redirect to portfolios list
    await page.waitForURL('**/dashboard/portfolio');
    expect(page.url()).toContain('/dashboard/portfolio');
  });
});
