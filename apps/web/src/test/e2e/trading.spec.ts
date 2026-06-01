import { test, expect } from '@playwright/test';

test.describe('Trading Order Management', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authentication
    await page.context().addCookies([
      {
        name: 'auth-token',
        value: 'test-token',
        url: 'http://localhost:3000',
      },
    ]);

    // Mock portfolio API
    await page.route('**/api/v1/portfolios/1', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify({
          id: '1',
          name: 'Main Portfolio',
          totalValue: 50000,
          cash: 10000,
        }),
      });
    });
  });

  test('should display create order form', async ({ page }) => {
    await page.goto('/dashboard/trading/new-order');

    // Verify form elements
    expect(page.locator('input[name="symbol"]')).toBeVisible();
    expect(page.locator('select[name="type"]')).toBeVisible();
    expect(page.locator('input[name="quantity"]')).toBeVisible();
    expect(page.locator('input[name="price"]')).toBeVisible();
    expect(page.locator('button:has-text("Place Order")')).toBeVisible();
  });

  test('should validate order form before submission', async ({ page }) => {
    await page.goto('/dashboard/trading/new-order');

    // Try to submit empty form
    await page.locator('button:has-text("Place Order")').click();

    // Verify error messages
    expect(page.locator('text=Symbol is required')).toBeVisible();
    expect(page.locator('text=Quantity is required')).toBeVisible();
    expect(page.locator('text=Price is required')).toBeVisible();
  });

  test('should validate quantity range', async ({ page }) => {
    await page.goto('/dashboard/trading/new-order');

    const quantityInput = page.locator('input[name="quantity"]');
    await quantityInput.fill('0');

    await page.locator('input[name="symbol"]').click(); // Blur to trigger validation

    const error = page.locator('text=Quantity must be greater than 0');
    expect(error).toBeVisible();
  });

  test('should validate price format', async ({ page }) => {
    await page.goto('/dashboard/trading/new-order');

    const priceInput = page.locator('input[name="price"]');
    await priceInput.fill('invalid');

    await page.locator('input[name="symbol"]').click(); // Blur to trigger validation

    const error = page.locator('text=Price must be a valid number');
    expect(error).toBeVisible();
  });

  test('should create buy order successfully', async ({ page }) => {
    await page.route('**/api/v1/orders', (route) => {
      if (route.request().method() === 'POST') {
        const data = route.request().postDataJSON();
        expect(data.symbol).toBe('AAPL');
        expect(data.type).toBe('BUY');
        expect(data.quantity).toBe(10);
        expect(data.price).toBe(150);

        route.respond({
          status: 201,
          body: JSON.stringify({
            id: 'order-1',
            symbol: 'AAPL',
            type: 'BUY',
            quantity: 10,
            price: 150,
            status: 'PENDING',
            createdAt: new Date().toISOString(),
          }),
        });
      } else {
        route.continue();
      }
    });

    await page.goto('/dashboard/trading/new-order');

    // Fill form
    await page.locator('input[name="symbol"]').fill('AAPL');
    await page.locator('select[name="type"]').selectOption('BUY');
    await page.locator('input[name="quantity"]').fill('10');
    await page.locator('input[name="price"]').fill('150');

    // Submit
    await page.locator('button:has-text("Place Order")').click();

    // Verify success message
    const successMessage = page.locator('text=Order placed successfully');
    await expect(successMessage).toBeVisible();
  });

  test('should create sell order successfully', async ({ page }) => {
    await page.route('**/api/v1/orders', (route) => {
      if (route.request().method() === 'POST') {
        route.respond({
          status: 201,
          body: JSON.stringify({
            id: 'order-2',
            symbol: 'GOOGL',
            type: 'SELL',
            quantity: 5,
            price: 2800,
            status: 'PENDING',
          }),
        });
      }
    });

    await page.goto('/dashboard/trading/new-order');

    await page.locator('input[name="symbol"]').fill('GOOGL');
    await page.locator('select[name="type"]').selectOption('SELL');
    await page.locator('input[name="quantity"]').fill('5');
    await page.locator('input[name="price"]').fill('2800');

    await page.locator('button:has-text("Place Order")').click();

    const successMessage = page.locator('text=Order placed successfully');
    await expect(successMessage).toBeVisible();
  });

  test('should display order list', async ({ page }) => {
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
            createdAt: new Date().toISOString(),
          },
          {
            id: 'order-2',
            symbol: 'GOOGL',
            type: 'SELL',
            quantity: 5,
            price: 2800,
            status: 'PENDING',
            createdAt: new Date().toISOString(),
          },
        ]),
      });
    });

    await page.goto('/dashboard/trading/orders');

    // Verify orders display
    expect(page.locator('text=AAPL')).toBeVisible();
    expect(page.locator('text=GOOGL')).toBeVisible();

    // Verify status badges
    expect(page.locator('text=FILLED')).toBeVisible();
    expect(page.locator('text=PENDING')).toBeVisible();
  });

  test('should cancel pending order', async ({ page }) => {
    await page.route('**/api/v1/orders/order-2', (route) => {
      if (route.request().method() === 'DELETE') {
        route.respond({ status: 204 });
      } else {
        route.continue();
      }
    });

    await page.route('**/api/v1/orders', (route) => {
      route.respond({
        status: 200,
        body: JSON.stringify([
          {
            id: 'order-2',
            symbol: 'GOOGL',
            type: 'SELL',
            quantity: 5,
            price: 2800,
            status: 'PENDING',
          },
        ]),
      });
    });

    await page.goto('/dashboard/trading/orders');

    // Find and click cancel button for GOOGL order
    const orderRow = page.locator('tr').filter({ hasText: 'GOOGL' });
    const cancelButton = orderRow.locator('button:has-text("Cancel")');

    await cancelButton.click();

    // Verify success message
    const successMessage = page.locator('text=Order cancelled successfully');
    await expect(successMessage).toBeVisible();
  });

  test('should handle order creation error', async ({ page }) => {
    await page.route('**/api/v1/orders', (route) => {
      route.respond({
        status: 400,
        body: JSON.stringify({
          error: 'Insufficient funds',
          message: 'Portfolio does not have enough cash to place this order',
        }),
      });
    });

    await page.goto('/dashboard/trading/new-order');

    await page.locator('input[name="symbol"]').fill('AAPL');
    await page.locator('select[name="type"]').selectOption('BUY');
    await page.locator('input[name="quantity"]').fill('100');
    await page.locator('input[name="price"]').fill('150');

    await page.locator('button:has-text("Place Order")').click();

    // Verify error message
    const errorMessage = page.locator('text=Insufficient funds');
    await expect(errorMessage).toBeVisible();
  });

  test('should disable form while submitting', async ({ page }) => {
    await page.route('**/api/v1/orders', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      route.respond({
        status: 201,
        body: JSON.stringify({ id: 'order-1', status: 'PENDING' }),
      });
    });

    await page.goto('/dashboard/trading/new-order');

    await page.locator('input[name="symbol"]').fill('AAPL');
    await page.locator('select[name="type"]').selectOption('BUY');
    await page.locator('input[name="quantity"]').fill('10');
    await page.locator('input[name="price"]').fill('150');

    const submitButton = page.locator('button:has-text("Place Order")');
    await submitButton.click();

    // Verify button is disabled while loading
    expect(submitButton).toBeDisabled();
  });
});
