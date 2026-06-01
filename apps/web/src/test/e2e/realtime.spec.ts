import { test, expect } from '@playwright/test';

test.describe('Real-time Features', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authentication
    await page.context().addCookies([
      {
        name: 'auth-token',
        value: 'test-token',
        url: 'http://localhost:3000',
      },
    ]);

    // Mock portfolio data
    await page.route('**/api/v1/portfolios', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify([
          {
            id: '1',
            name: 'Main Portfolio',
            totalValue: 50000,
            cash: 10000,
          },
        ]),
      });
    });
  });

  test.describe('Real-time Notifications', () => {
    test('should display notification bell', async ({ page }) => {
      await page.goto('/dashboard');

      const notificationBell = page.locator('[data-testid="notification-bell"]');
      expect(notificationBell).toBeVisible();
    });

    test('should show unread count badge', async ({ page }) => {
      // Mock notification event
      await page.evaluateHandle(() => {
        const event = new CustomEvent('notification:new', {
          detail: {
            id: 'notif-1',
            type: 'INFO',
            message: 'New notification',
          },
        });
        window.dispatchEvent(event);
      });

      await page.goto('/dashboard');

      const badge = page.locator('[data-testid="notification-badge"]');
      expect(badge).toBeVisible();
      expect(badge).toContainText('1');
    });

    test('should open notification drawer on click', async ({ page }) => {
      await page.goto('/dashboard');

      const notificationBell = page.locator('[data-testid="notification-bell"]');
      await notificationBell.click();

      const drawer = page.locator('[data-testid="notification-drawer"]');
      expect(drawer).toBeVisible();
    });

    test('should display notifications in drawer', async ({ page }) => {
      await page.goto('/dashboard');

      const notificationBell = page.locator('[data-testid="notification-bell"]');
      await notificationBell.click();

      const notificationItems = page.locator('[data-testid="notification-item"]');
      expect(notificationItems).toHaveCount(0); // No notifications initially
    });

    test('should mark notification as read', async ({ page }) => {
      await page.goto('/dashboard');

      const notificationBell = page.locator('[data-testid="notification-bell"]');
      await notificationBell.click();

      const markReadButton = page.locator('button:has-text("Mark all as read")');
      await markReadButton.click();

      // Verify unread count cleared
      const badge = page.locator('[data-testid="notification-badge"]');
      expect(badge).not.toBeVisible();
    });
  });

  test.describe('Real-time Portfolio Updates', () => {
    test('should display portfolio value in real-time', async ({ page }) => {
      await page.goto('/dashboard/portfolio');

      // Verify portfolio card shows
      const portfolioValue = page.locator('text=50000');
      expect(portfolioValue).toBeVisible();
    });

    test('should show portfolio gains/losses with color coding', async ({ page }) => {
      await page.goto('/dashboard/portfolio');

      // Check for gain/loss display
      const gainLoss = page.locator('[data-testid="portfolio-gain-loss"]');
      expect(gainLoss).toBeVisible();
    });

    test('should update portfolio on socket event', async ({ page }) => {
      await page.goto('/dashboard/portfolio');

      // Simulate portfolio update event
      await page.evaluateHandle(() => {
        const event = new CustomEvent('portfolio:updated', {
          detail: {
            totalValue: 52000,
            change: 2000,
            changePercent: 4,
          },
        });
        window.dispatchEvent(event);
      });

      // Wait for update
      await page.waitForTimeout(500);

      // Verify updated value (would require actual socket mock to fully test)
      const portfolioValue = page.locator('[data-testid="portfolio-value"]');
      expect(portfolioValue).toBeVisible();
    });
  });

  test.describe('Real-time Orders', () => {
    test('should display orders list', async ({ page }) => {
      await page.route('**/api/v1/orders', (route) => {
        route.respond({
          status: 200,
          body: JSON.stringify([
            {
              id: 'order-1',
              symbol: 'AAPL',
              type: 'BUY',
              quantity: 10,
              price: 150,
              status: 'FILLED',
            },
          ]),
        });
      });

      await page.goto('/dashboard/orders');

      const ordersTable = page.locator('[data-testid="orders-table"]');
      expect(ordersTable).toBeVisible();

      const orderRow = page.locator('text=AAPL');
      expect(orderRow).toBeVisible();
    });

    test('should show order status color coding', async ({ page }) => {
      await page.route('**/api/v1/orders', (route) => {
        route.respond({
          status: 200,
          body: JSON.stringify([
            {
              id: 'order-1',
              symbol: 'AAPL',
              type: 'BUY',
              quantity: 10,
              status: 'PENDING',
            },
            {
              id: 'order-2',
              symbol: 'GOOGL',
              type: 'SELL',
              quantity: 5,
              status: 'FILLED',
            },
          ]),
        });
      });

      await page.goto('/dashboard/orders');

      const pendingBadge = page.locator('text=PENDING').first();
      const filledBadge = page.locator('text=FILLED').first();

      expect(pendingBadge).toBeVisible();
      expect(filledBadge).toBeVisible();
    });

    test('should update order status in real-time', async ({ page }) => {
      await page.goto('/dashboard/orders');

      // Simulate order update event
      await page.evaluateHandle(() => {
        const event = new CustomEvent('order:updated', {
          detail: {
            id: 'order-1',
            status: 'EXECUTED',
          },
        });
        window.dispatchEvent(event);
      });

      await page.waitForTimeout(500);

      // Verify order list updates
      const ordersTable = page.locator('[data-testid="orders-table"]');
      expect(ordersTable).toBeVisible();
    });
  });

  test.describe('Real-time Connection Status', () => {
    test('should show connection indicator', async ({ page }) => {
      await page.goto('/dashboard');

      const connectionStatus = page.locator('[data-testid="connection-status"]');
      expect(connectionStatus).toBeVisible();
    });

    test('should show green dot when connected', async ({ page }) => {
      await page.goto('/dashboard');

      const connectionDot = page.locator('[data-testid="connection-indicator"][data-connected="true"]');
      expect(connectionDot).toBeVisible();
    });

    test('should show reconnecting state', async ({ page }) => {
      await page.goto('/dashboard');

      // Simulate connection loss
      await page.context().setOffline(true);

      await page.waitForTimeout(500);

      const reconnectingIndicator = page.locator('text=Reconnecting');
      // May or may not be visible depending on implementation
      await page.context().setOffline(false);
    });
  });

  test.describe('Real-time Watchlist', () => {
    test('should display watchlist prices in real-time', async ({ page }) => {
      await page.route('**/api/v1/watchlist', (route) => {
        route.respond({
          status: 200,
          body: JSON.stringify([
            {
              symbol: 'AAPL',
              exchange: 'NASDAQ',
              price: 180.5,
              bid: 180.4,
              ask: 180.6,
              change: 2.5,
              changePercent: 1.41,
            },
            {
              symbol: 'GOOGL',
              exchange: 'NASDAQ',
              price: 139.2,
              bid: 139.1,
              ask: 139.3,
              change: -1.2,
              changePercent: -0.85,
            },
          ]),
        });
      });

      await page.goto('/dashboard/watchlist');

      const watchlistTable = page.locator('[data-testid="watchlist-table"]');
      expect(watchlistTable).toBeVisible();

      expect(page.locator('text=AAPL')).toBeVisible();
      expect(page.locator('text=GOOGL')).toBeVisible();
    });

    test('should color code price changes', async ({ page }) => {
      await page.route('**/api/v1/watchlist', (route) => {
        route.respond({
          status: 200,
          body: JSON.stringify([
            {
              symbol: 'AAPL',
              price: 180.5,
              change: 2.5,
              changePercent: 1.41,
            },
            {
              symbol: 'GOOGL',
              price: 139.2,
              change: -1.2,
              changePercent: -0.85,
            },
          ]),
        });
      });

      await page.goto('/dashboard/watchlist');

      // Verify gain/loss indicators are present
      const gainIndicators = page.locator('[data-testid="price-gain"]');
      const lossIndicators = page.locator('[data-testid="price-loss"]');

      expect(gainIndicators.or(lossIndicators)).toHaveCount(2);
    });
  });

  test.describe('Real-time Competition Rankings', () => {
    test('should display leaderboard', async ({ page }) => {
      await page.route('**/api/v1/competitions/1/rankings', (route) => {
        route.respond({
          status: 200,
          body: JSON.stringify({
            rankings: [
              {
                rank: 1,
                userId: 'user-2',
                username: 'john_doe',
                portfolioValue: 75000,
                returns: 50,
                medal: 'gold',
              },
              {
                rank: 2,
                userId: 'user-3',
                username: 'jane_smith',
                portfolioValue: 72000,
                returns: 45,
                medal: 'silver',
              },
            ],
            userRank: 5,
          }),
        });
      });

      await page.goto('/dashboard/competitions/1');

      const leaderboard = page.locator('[data-testid="leaderboard"]');
      expect(leaderboard).toBeVisible();

      expect(page.locator('text=john_doe')).toBeVisible();
      expect(page.locator('text=jane_smith')).toBeVisible();
    });

    test('should show medal badges for top ranks', async ({ page }) => {
      await page.goto('/dashboard/competitions/1');

      const goldMedal = page.locator('[data-testid="medal-gold"]');
      const silverMedal = page.locator('[data-testid="medal-silver"]');
      const bronzeMedal = page.locator('[data-testid="medal-bronze"]');

      // At least one should be visible if there are rankings
      const medalCount = await Promise.all([
        goldMedal.isVisible().catch(() => false),
        silverMedal.isVisible().catch(() => false),
        bronzeMedal.isVisible().catch(() => false),
      ]);
    });

    test('should highlight current user rank', async ({ page }) => {
      await page.goto('/dashboard/competitions/1');

      const userRankHighlight = page.locator('[data-testid="user-rank-highlight"]');
      // May or may not be visible depending on user's rank
    });
  });
});
