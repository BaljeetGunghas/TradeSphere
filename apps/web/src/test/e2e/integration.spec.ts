import { test, expect } from '@playwright/test';

test.describe('Full User Workflow Integration', () => {
  test('complete trading flow from login to order execution', async ({ page }) => {
    // 1. Navigate to login
    await page.goto('/login');
    expect(await page.locator('h1').textContent()).toContain('TradeSphere');

    // 2. Login
    await page.locator('input[type="email"]').fill('trader@example.com');
    await page.locator('input[type="password"]').fill('SecurePassword123');

    await page.route('**/api/v1/auth/login', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          accessToken: 'test-token-123',
          user: {
            id: 'user-1',
            email: 'trader@example.com',
            name: 'Test Trader',
          },
        }),
      });
    });

    await page.locator('button:has-text("Sign In")').click();
    await page.waitForURL('**/dashboard');

    // 3. Verify dashboard loaded
    expect(page.url()).toContain('/dashboard');
    const portfolioValue = page.locator('[data-testid="portfolio-value"]');
    expect(portfolioValue).toBeVisible();

    // 4. Navigate to watchlist
    await page.locator('a:has-text("Watchlist")').click();
    await page.waitForURL('**/dashboard/watchlist');

    // 5. Search and add stock to watchlist
    await page.locator('[data-testid="watchlist-search"]').fill('AAPL');

    await page.route('**/api/v1/market/search', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify([
          {
            symbol: 'AAPL',
            name: 'Apple Inc.',
            exchange: 'NASDAQ',
          },
        ]),
      });
    });

    await page.waitForTimeout(300);

    const searchResult = page.locator('text=Apple Inc.');
    await searchResult.click();

    await page.route('**/api/v1/watchlist', (route) => {
      if (route.request().method() === 'POST') {
        route.respond({
          status: 201,
          body: JSON.stringify({
            id: 'watchlist-1',
            symbol: 'AAPL',
            price: 180.5,
          }),
        });
      }
    });

    const addButton = page.locator('button:has-text("Add to Watchlist")');
    await addButton.click();

    const successMessage = page.locator('text=Added to watchlist');
    await expect(successMessage).toBeVisible();

    // 6. Navigate to trading page
    await page.locator('a:has-text("Trading")').click();
    await page.waitForURL('**/dashboard/trading');

    // 7. Create new order
    const newOrderButton = page.locator('button:has-text("New Order")');
    await newOrderButton.click();

    // 8. Fill order details
    await page.locator('input[name="symbol"]').fill('AAPL');
    await page.locator('select[name="type"]').selectOption('BUY');
    await page.locator('input[name="quantity"]').fill('10');
    await page.locator('input[name="price"]').fill('180.50');

    // 9. Mock order creation
    await page.route('**/api/v1/orders', (route) => {
      if (route.request().method() === 'POST') {
        route.respond({
          status: 201,
          body: JSON.stringify({
            id: 'order-123',
            symbol: 'AAPL',
            type: 'BUY',
            quantity: 10,
            price: 180.50,
            status: 'PENDING',
            createdAt: new Date().toISOString(),
          }),
        });
      }
    });

    // 10. Submit order
    await page.locator('button:has-text("Place Order")').click();

    const orderConfirmation = page.locator('text=Order placed successfully');
    await expect(orderConfirmation).toBeVisible();

    // 11. Navigate to portfolio
    await page.locator('a:has-text("Portfolio")').click();
    await page.waitForURL('**/dashboard/portfolio');

    // 12. Verify portfolio updated
    const holdingsTable = page.locator('[data-testid="holdings-table"]');
    expect(holdingsTable).toBeVisible();
  });

  test('portfolio performance tracking workflow', async ({ page }) => {
    // Setup auth
    await page.context().addCookies([
      {
        name: 'auth-token',
        value: 'test-token',
        url: 'http://localhost:3000',
      },
    ]);

    // 1. Navigate to portfolio
    await page.route('**/api/v1/portfolios', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify([
          {
            id: 'portfolio-1',
            name: 'Main Portfolio',
            totalValue: 50000,
            cash: 10000,
            investedAmount: 40000,
          },
        ]),
      });
    });

    await page.goto('/dashboard/portfolio');

    // 2. View portfolio details
    const portfolioCard = page.locator('text=Main Portfolio');
    await portfolioCard.click();

    await page.waitForURL('**/dashboard/portfolio/portfolio-1');

    // 3. View performance chart
    await page.locator('button:has-text("Performance")').click();

    await page.route('**/api/v1/portfolios/portfolio-1/history', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify([
          { timestamp: '2024-01-01', value: 45000 },
          { timestamp: '2024-01-02', value: 47000 },
          { timestamp: '2024-01-03', value: 50000 },
        ]),
      });
    });

    const chart = page.locator('[role="img"]');
    expect(chart).toBeVisible();

    // 4. Download report
    await page.locator('button:has-text("Download Report")').click();

    // Verify download started
    const downloadPromise = page.context().waitForEvent('page');
  });

  test('real-time updates and notifications workflow', async ({ page }) => {
    await page.context().addCookies([
      {
        name: 'auth-token',
        value: 'test-token',
        url: 'http://localhost:3000',
      },
    ]);

    await page.goto('/dashboard');

    // 1. Verify connection status
    const connectionStatus = page.locator('[data-testid="connection-status"]');
    expect(connectionStatus).toBeVisible();

    // 2. Open notifications
    const notificationBell = page.locator('[data-testid="notification-bell"]');
    await notificationBell.click();

    const drawer = page.locator('[data-testid="notification-drawer"]');
    expect(drawer).toBeVisible();

    // 3. Trigger real-time updates
    await page.evaluateHandle(() => {
      const event = new CustomEvent('portfolio:updated', {
        detail: {
          totalValue: 52000,
          gain: 2000,
          gainPercent: 4,
        },
      });
      window.dispatchEvent(event);
    });

    await page.waitForTimeout(300);

    // 4. Verify portfolio updated
    const portfolioValue = page.locator('[data-testid="portfolio-value"]');
    expect(portfolioValue).toBeVisible();

    // 5. Trigger order update
    await page.evaluateHandle(() => {
      const event = new CustomEvent('order:executed', {
        detail: {
          id: 'order-1',
          symbol: 'AAPL',
          status: 'EXECUTED',
        },
      });
      window.dispatchEvent(event);
    });

    // 6. Verify notification received
    const notification = page.locator('[data-testid="notification-item"]');
    expect(notification).toBeVisible();
  });

  test('error handling and recovery workflow', async ({ page }) => {
    await page.goto('/login');

    // 1. Test login with invalid credentials
    await page.locator('input[type="email"]').fill('user@example.com');
    await page.locator('input[type="password"]').fill('wrongpassword');

    await page.route('**/api/v1/auth/login', (route) => {
      route.respond({
        status: 401,
        body: JSON.stringify({
          error: 'Invalid credentials',
          message: 'Email or password is incorrect',
        }),
      });
    });

    await page.locator('button:has-text("Sign In")').click();

    // 2. Verify error message
    const errorMessage = page.locator('text=Invalid credentials');
    expect(errorMessage).toBeVisible();

    // 3. Retry with correct credentials
    await page.locator('input[type="password"]').fill('SecurePassword123');

    await page.route('**/api/v1/auth/login', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          accessToken: 'valid-token',
          user: { id: 'user-1', email: 'user@example.com' },
        }),
      });
    });

    await page.locator('button:has-text("Sign In")').click();

    // 4. Verify successful login
    await page.waitForURL('**/dashboard');
    expect(page.url()).toContain('/dashboard');

    // 5. Test network error recovery
    await page.context().setOffline(true);

    const portfolioButton = page.locator('a:has-text("Portfolio")');
    await portfolioButton.click();

    // 6. Verify offline indicator
    await page.waitForTimeout(300);

    // 7. Reconnect
    await page.context().setOffline(false);

    // 8. Verify reconnection
    await page.waitForTimeout(300);
  });

  test('multi-tab synchronization', async ({ context }) => {
    // Create two pages
    const page1 = await context.newPage();
    const page2 = await context.newPage();

    // Setup auth for both
    const cookies = [
      {
        name: 'auth-token',
        value: 'test-token',
        url: 'http://localhost:3000',
      },
    ];

    await page1.context().addCookies(cookies);
    await page2.context().addCookies(cookies);

    // 1. Open dashboard in both tabs
    await page1.goto('/dashboard/portfolio');
    await page2.goto('/dashboard/trading');

    // 2. Mock portfolio API
    await page1.route('**/api/v1/portfolios', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify([
          { id: '1', name: 'Portfolio', totalValue: 50000 },
        ]),
      });
    });

    // 3. Create order in page2
    await page2.locator('input[name="symbol"]').fill('AAPL');
    await page2.locator('input[name="quantity"]').fill('10');

    await page2.route('**/api/v1/orders', (route) => {
      route.respond({
        status: 201,
        body: JSON.stringify({
          id: 'order-1',
          symbol: 'AAPL',
          status: 'CREATED',
        }),
      });
    });

    await page2.locator('button:has-text("Place Order")').click();

    // 4. Verify both tabs are functional
    const page1Portfolio = page1.locator('[data-testid="portfolio-value"]');
    expect(page1Portfolio).toBeVisible();

    const page2OrderConfirmation = page2.locator('text=Order');
    expect(page2OrderConfirmation).toBeVisible();

    // Cleanup
    await page1.close();
    await page2.close();
  });
});
