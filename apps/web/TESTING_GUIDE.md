# Testing Implementation Guide

**Project**: TradeSphere Web Client  
**Date**: 2026-06-02  
**Target Coverage**: 80%+

---

## Overview

Comprehensive testing setup with **Vitest**, **React Testing Library**, and **Playwright** targeting 80%+ code coverage.

---

## Testing Stack

### 1. **Vitest** - Unit & Integration Testing
- **File**: `vitest.config.ts`
- Fast unit test runner with TypeScript support
- Coverage reporting (v8 provider)
- UI dashboard for test results
- Target: 80%+ line/function/statement coverage

### 2. **React Testing Library** - Component Testing  
- User-behavior focused testing
- DOM query best practices
- Accessibility testing built-in
- Reusable test utilities

### 3. **Playwright** - End-to-End Testing
- **File**: `playwright.config.ts`
- Multi-browser testing (Chrome, Firefox, Safari)
- Mobile testing (iOS, Android)
- Visual regression testing
- Video/screenshot recording

---

## Quick Start

### Install Dependencies
```bash
npm install
```

### Run Unit Tests
```bash
npm run test                 # Run tests once
npm run test:watch         # Watch mode
npm run test:ui            # UI dashboard
npm run test:coverage      # Generate coverage report
```

### Run E2E Tests
```bash
npm run e2e                 # Run Playwright tests
npm run e2e:ui             # Playwright UI mode
npm run e2e:debug          # Debug mode (step through)
```

---

## Test File Organization

```
src/test/
├── setup.ts              # Test environment setup
├── utils.tsx             # Test utilities & mocks
└── e2e/
    └── *.spec.ts         # E2E tests

src/lib/
├── xss.test.ts           # XSS utilities tests
├── csrf.test.ts          # CSRF protection tests
└── validation.test.ts    # Input validation tests

src/hooks/api/
├── useAuth.test.ts       # Auth hook tests
├── usePortfolio.test.ts  # Portfolio hook tests
└── *.test.ts             # All hook tests

src/components/
├── UI/
│   ├── Button.test.tsx   # Button component tests
│   ├── Input.test.tsx    # Input component tests
│   └── *.test.tsx        # All UI component tests
├── Layout/
│   ├── Sidebar.test.tsx  # Layout tests
│   └── Header.test.tsx
└── Realtime/
    ├── RealtimeNotificationBell.test.tsx
    └── *.test.tsx        # Real-time component tests
```

---

## Coverage Targets

| Category | Target | Current |
|----------|--------|---------|
| Statements | 80% | - |
| Branches | 75% | - |
| Functions | 80% | - |
| Lines | 80% | - |

---

## Unit Testing Patterns

### Testing Utilities

```typescript
import { renderWithProviders, mockAuthService } from '@/test/utils';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Test function
it('should render button', () => {
  renderWithProviders(<Button>Click me</Button>);
  expect(screen.getByRole('button')).toBeInTheDocument();
});

// Test async operations
it('should handle login', async () => {
  const { result } = renderHook(() => useLogin());
  
  result.current.mutate({
    email: 'test@example.com',
    password: 'password123'
  });

  await waitFor(() => {
    expect(result.current.isSuccess).toBe(true);
  });
});

// Test user interactions
it('should handle click', async () => {
  const user = userEvent.setup();
  const handleClick = vi.fn();
  
  renderWithProviders(<Button onClick={handleClick}>Click</Button>);
  
  await user.click(screen.getByRole('button'));
  
  expect(handleClick).toHaveBeenCalled();
});
```

### Testing with Mocks

```typescript
// Mock services
vi.mock('@/services/auth');

// Use mock in test
vi.mocked(authService.login).mockResolvedValueOnce({
  accessToken: 'token',
  user: { id: '123', email: 'test@example.com' }
});

// Verify mock called
expect(authService.login).toHaveBeenCalledWith('test@example.com', 'password');
```

---

## Component Testing Examples

### Button Component
```typescript
describe('Button Component', () => {
  it('should render button text', () => {
    renderWithProviders(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
  });

  it('should apply variant styles', () => {
    renderWithProviders(<Button variant="primary">Primary</Button>);
    expect(screen.getByRole('button')).toHaveClass('bg-primary-600');
  });

  it('should be disabled when loading', () => {
    renderWithProviders(<Button loading={true}>Loading</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('should handle click events', async () => {
    const handleClick = vi.fn();
    renderWithProviders(<Button onClick={handleClick}>Click</Button>);
    
    await userEvent.click(screen.getByRole('button'));
    
    expect(handleClick).toHaveBeenCalledOnce();
  });
});
```

### Hook Testing
```typescript
describe('usePortfolio Hook', () => {
  it('should fetch portfolios', async () => {
    const { result } = renderHook(() => usePortfolios(), {
      wrapper: createWrapper()
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toHaveLength(1);
  });

  it('should handle error', async () => {
    vi.mocked(portfolioService.getPortfolios).mockRejectedValueOnce(
      new Error('API Error')
    );

    const { result } = renderHook(() => usePortfolios(), {
      wrapper: createWrapper()
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});
```

---

## E2E Testing with Playwright

### Login Flow Test
```typescript
test('should login successfully', async ({ page }) => {
  await page.goto('/login');

  // Fill form
  await page.locator('input[type="email"]').fill('test@example.com');
  await page.locator('input[type="password"]').fill('TestPassword123');

  // Submit form
  await page.locator('button:has-text("Sign In")').click();

  // Verify navigation
  await page.waitForURL('/dashboard');
  expect(page.url()).toContain('/dashboard');
});
```

### Component Interaction Test
```typescript
test('should show notification', async ({ page }) => {
  await page.goto('/dashboard');

  // Trigger notification
  await page.locator('button:has-text("Send Notification")').click();

  // Verify notification appears
  const notification = page.locator('[role="alert"]');
  await expect(notification).toBeVisible();
  await expect(notification).toContainText('Success');
});
```

### Protected Route Test
```typescript
test('should redirect unauthenticated user', async ({ page, context }) => {
  // Clear auth
  await context.clearCookies();
  await page.evaluate(() => localStorage.clear());

  // Try to access protected route
  await page.goto('/dashboard');

  // Should redirect to login
  expect(page.url()).toContain('/login');
});
```

---

## Mocking Strategies

### API Mocking
```typescript
// Mock entire service
vi.mock('@/services/auth', () => ({
  authService: {
    login: vi.fn().mockResolvedValue({
      accessToken: 'token',
      user: { id: '1', email: 'test@example.com' }
    })
  }
}));

// Mock specific methods
vi.mocked(authService.login).mockRejectedValueOnce(
  new Error('Invalid credentials')
);

// Mock with implementation
vi.mocked(authService.login).mockImplementation((email, password) => {
  if (email === 'test@example.com') {
    return Promise.resolve({ accessToken: 'token', user: { id: '1' } });
  }
  return Promise.reject(new Error('Invalid email'));
});
```

### Store Mocking
```typescript
// Mock Zustand store
vi.mock('@/lib/store', () => ({
  useClientAuthStore: vi.fn(() => ({
    user: mockAuthStore.user,
    token: 'test-token',
    isAuthenticated: true,
    setUser: vi.fn(),
    setToken: vi.fn(),
    logout: vi.fn()
  }))
}));
```

### Socket Mocking
```typescript
// Mock Socket.IO
vi.mock('@/lib/socket', () => ({
  socketManager: mockSocketManager,
  useSocket: vi.fn(() => ({
    isConnected: true,
    isConnecting: false,
    error: null
  }))
}));
```

---

## Coverage Reports

### View Coverage
```bash
# Generate HTML report
npm run test:coverage

# View in browser
open coverage/index.html
```

### Coverage Structure
```
coverage/
├── index.html           # Summary report
├── [files]/             # Per-file coverage
└── lcov.info           # LCOV format for CI
```

### Coverage Thresholds
```javascript
thresholds: {
  lines: 80,        // 80% of lines executed
  functions: 80,    // 80% of functions called
  branches: 75,     // 75% of branches taken
  statements: 80    // 80% of statements executed
}
```

---

## CI/CD Integration

### GitHub Actions Example
```yaml
name: Tests
on: [push, pull_request]

jobs:
  unit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm run test -- --coverage
      - uses: codecov/codecov-action@v3

  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npx playwright install
      - run: npm run e2e
```

---

## Testing Checklist

### Security Tests
- [ ] XSS escaping functions
- [ ] CSRF token generation
- [ ] Input sanitization
- [ ] Password strength validation
- [ ] Email validation

### Component Tests
- [ ] Button variants and states
- [ ] Input sanitization
- [ ] Form error display
- [ ] Loading states
- [ ] Disabled states
- [ ] Accessibility attributes

### Hook Tests
- [ ] useAuth (login, logout, refresh)
- [ ] usePortfolio (fetch, error handling)
- [ ] useOrders (real-time updates)
- [ ] useWatchlist (price updates)
- [ ] useNotifications (unread count)

### E2E Tests
- [ ] Login flow
- [ ] Protected routes
- [ ] Navigation
- [ ] Form submission
- [ ] Error handling
- [ ] Responsive design

### Performance Tests
- [ ] Component render time
- [ ] Hook execution time
- [ ] API call duration
- [ ] Bundle size

---

## Best Practices

### ✅ Do

- Test user behavior, not implementation details
- Use semantic queries (getByRole, getByLabelText)
- Mock at the module level, not the implementation
- Test error cases explicitly
- Use meaningful test descriptions
- Keep tests focused and independent
- Test accessibility (ARIA attributes, keyboard nav)

### ❌ Don't

- Test internal state directly
- Use container.querySelector for queries
- Mock everything (use real implementations where possible)
- Write brittle tests that depend on exact DOM structure
- Test library code (test your usage, not the library)
- Skip error scenario testing

---

## Debugging Tests

### Debug Mode
```bash
# Run with debug output
DEBUG=* npm run test

# Run specific test file
npm run test -- src/components/Button.test.tsx

# Run matching pattern
npm run test -- --grep "should render"

# Debug in browser (Vitest UI)
npm run test:ui
```

### Playwright Debug
```bash
# Debug mode (step through)
npm run e2e:debug

# UI inspector
npm run e2e:ui

# View test report
npx playwright show-report
```

---

## Coverage Gaps

### Areas Needing Tests (Priority Order)

1. **API Hooks** (useAuth, usePortfolio, useTrading, etc.)
   - Success paths
   - Error handling
   - Loading states
   - Cache invalidation

2. **Real-Time Components** (Notification, Orders, Portfolio)
   - Socket connection
   - Event handling
   - Disconnection recovery
   - Data updates

3. **Security Utilities** (XSS, CSRF, Validation)
   - All escape functions
   - Sanitization edge cases
   - Input validation rules

4. **Layout Components** (Sidebar, Header)
   - Navigation
   - Mobile responsiveness
   - Accessibility
   - User interactions

5. **Forms** (Login, Create Order, Settings)
   - Validation
   - Error display
   - Success feedback
   - Form submission

---

## Test Metrics

| Category | Target | Status |
|----------|--------|--------|
| Unit Coverage | 80%+ | ⏳ In Progress |
| Integration Tests | 15+ | ⏳ In Progress |
| E2E Tests | 10+ | ⏳ In Progress |
| Security Tests | 20+ | ⏳ In Progress |
| Performance Tests | 5+ | ⏳ In Progress |

---

## Resources

- [Vitest Documentation](https://vitest.dev)
- [React Testing Library](https://testing-library.com/react)
- [Playwright Documentation](https://playwright.dev)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

## Summary

✅ **Testing Infrastructure Complete**

- Vitest configured with 80% coverage targets
- React Testing Library setup with reusable utilities
- Playwright E2E testing for Chrome/Firefox/Safari
- Mobile testing support
- Mock services for all API layers
- CI/CD integration ready

Ready to write tests targeting 80%+ coverage!
