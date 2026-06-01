# TradeSphere Web Client - Security Implementation Guide

## Overview

This document outlines the security measures implemented in the TradeSphere web client. All security implementations follow OWASP Top 10 guidelines and industry best practices.

---

## 1. CSRF (Cross-Site Request Forgery) Protection

### Implementation

**Location**: `src/lib/csrf.ts`

- **CSRF Token Manager**: Manages token lifecycle with automatic expiry (1 hour)
- **Token Storage**: Stored in memory and SameSite cookie
- **Automatic Injection**: CSRF token automatically added to all POST/PUT/PATCH/DELETE requests
- **Request Headers**: `X-CSRF-Token` header included in all state-changing requests

### How It Works

```typescript
// Automatic process - no manual intervention needed
1. Token fetched from backend on app load
2. Token cached in memory with 1-hour expiry
3. Token added to X-CSRF-Token header automatically
4. Backend validates token before processing mutations
5. Token rotated on each successful request
```

### Backend Requirements

Backend must:
- Implement GET `/auth/csrf-token` endpoint
- Return JSON: `{ token: string }`
- Set `Set-Cookie: csrf-token=...` with `SameSite=Strict; Secure`
- Validate CSRF token in `X-CSRF-Token` header for mutations
- Rotate token on each request

### Cookie Configuration

```
Set-Cookie: csrf-token=...; 
  Path=/; 
  SameSite=Strict; 
  Secure;
  HttpOnly
```

**Security Properties**:
- `SameSite=Strict`: Prevents cross-site cookie submission
- `Secure`: Only sent over HTTPS
- `HttpOnly`: Not accessible via JavaScript (best practice)

---

## 2. XSS (Cross-Site Scripting) Protection

### Implementation

**Location**: `src/lib/xss.ts`

#### HTML Escaping

```typescript
escapeHtml(userContent)
// Converts: < > " ' & /
// To:      &lt; &gt; &quot; &#39; &amp; &#x2F;
```

**Used in**:
- Error message display
- User-provided content rendering
- Any dynamic text content

#### URL Sanitization

```typescript
sanitizeUrl(userUrl)
// Prevents: javascript:, data:, vbscript: protocols
// Allows: http://, https://, relative URLs (/)
```

**Used in**:
- Link href attributes
- Redirect URLs
- API redirects

#### Object Sanitization

```typescript
sanitizeObject(userData)
// Prevents prototype pollution
// Sanitizes all nested string values
// Rejects: __proto__, constructor, prototype keys
```

**Used in**:
- API response data
- Form submissions
- State updates

#### Input Sanitization

```typescript
sanitizeInput(userInput, maxLength)
// Removes: null bytes, control characters
// Truncates: to maxLength
// Trims: whitespace
```

**Used in**:
- All form inputs via `<Input />` component
- Before API submission
- Before data storage

### Content Security Policy (CSP)

**Location**: `next.config.js` - `headers()` function

```
default-src 'self'
script-src 'self' 'unsafe-inline' 'unsafe-eval'
style-src 'self' 'unsafe-inline'
img-src 'self' data: https: blob:
font-src 'self' data:
connect-src 'self' https:
frame-ancestors 'none'
form-action 'self'
base-uri 'self'
upgrade-insecure-requests
```

**CSP Enforcement**:
- `default-src 'self'`: Only resources from same origin
- `frame-ancestors 'none'`: Prevents clickjacking (X-Frame-Options)
- `upgrade-insecure-requests`: Force HTTPS
- `form-action 'self'`: Forms only submit to same origin

### Usage in Components

```typescript
// Import security functions
import { escapeHtml, sanitizeUrl } from '@/lib/xss';
import { Input } from '@/components/UI';

// Display user content safely
<p>{escapeHtml(userMessage)}</p>

// Handle user links safely
<a href={sanitizeUrl(userLink)}>Link</a>

// Use sanitizing input component
<Input sanitize={true} maxLength={1000} />
```

---

## 3. HTTP Security Headers

### Implementation

**Location**: `next.config.js`

#### Headers Configured

| Header | Purpose | Value |
|--------|---------|-------|
| Content-Security-Policy | Prevents XSS, data injection | See CSP section above |
| X-Frame-Options | Prevents clickjacking | DENY |
| X-Content-Type-Options | Prevents MIME sniffing | nosniff |
| Strict-Transport-Security | Forces HTTPS | max-age=31536000; includeSubDomains; preload |
| Referrer-Policy | Controls referrer information | strict-origin-when-cross-origin |
| Permissions-Policy | Restricts browser features | Disables: geo, mic, camera, usb, etc. |
| X-XSS-Protection | Legacy XSS protection | 1; mode=block |
| X-DNS-Prefetch-Control | Disables DNS prefetch | off |

---

## 4. Token Refresh & Session Management

### Implementation

**Location**: `src/lib/session.ts`

#### Automatic Token Refresh

```
Token Expiry Flow:
  - Token expires in: 60 minutes
  - Refresh triggered: 5 minutes before expiry
  - Check frequency: Every 1 minute
  - On refresh failure: User redirected to login
```

#### Session Storage

```typescript
sessionStorage: {
  'token-metadata': {
    expiresAt: timestamp,
    refreshToken: string,
    expiresIn: seconds
  }
}
```

**Stored in**: `sessionStorage` (cleared on browser close)

#### Implementation in App

```typescript
// In root layout.tsx
<TokenRefreshManager />  // Starts auto-refresh

// In hooks
const { mutate: refreshToken } = useRefreshToken();
const { token, isRefreshing, error } = useAutoTokenRefresh();
```

#### Refresh Process

```
1. Every minute, check if token needs refresh
2. If expiry < 5 minutes AND not already refreshing:
   a. Send POST /auth/refresh request
   b. Get new token from response
   c. Update store with new token
   d. Retry any failed requests
   e. Update expiry metadata
3. If refresh fails:
   a. Clear session
   b. Redirect to /login
   c. Show error message
```

#### Token Metadata

```typescript
// JWT Decoding (client-side only for validation)
const payload = decodeJWT(token);  // Does NOT verify signature
const expiresAt = getJWTExpiration(token);  // milliseconds

// Backend signature verification is required
```

---

## 5. Input Validation & Sanitization

### Implementation

**Location**: `src/lib/validation.ts` and `src/lib/xss.ts`

#### Validation Functions

```typescript
// Email validation
validateEmailField(email)

// Password strength
validatePasswordField(password)
validatePasswordStrength(password)

// Length validation
validateLength(value, min, max, fieldName)

// Number ranges
validateNumberRange(value, min, max, fieldName)

// URL validation
validateUrl(url, fieldName)

// Phone number validation
validatePhoneNumber(phone, fieldName)

// Date validation
validateDateFormat(date, fieldName)
validateFutureDate(date, fieldName)
validatePastDate(date, fieldName)
```

#### Password Requirements

```
Minimum 8 characters
Must contain:
  - Uppercase letter (A-Z)
  - Lowercase letter (a-z)
  - Number (0-9)
  - Optional special characters
```

#### Form Input Component

```typescript
<Input
  label="Email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  sanitize={true}        // Auto-sanitize input
  maxLength={255}        // Truncate to max
  error={emailError}
  type="email"
/>
```

#### Secure Form Component

```typescript
<SecureForm
  onSecureSubmit={async (e) => {
    // CSRF token auto-validated
    // Make API call here
  }}
>
  {/* Form fields */}
</SecureForm>
```

---

## 6. API Security

### Implementation

**Location**: `src/lib/api.ts`

#### Request Interceptor

```typescript
// Adds to every request:
1. Authorization: Bearer {token}
2. X-CSRF-Token: {token}
3. X-Requested-With: XMLHttpRequest
4. withCredentials: true (for cookie handling)
```

#### Response Interceptor

```typescript
// 401 Unauthorized:
1. Attempt token refresh
2. Queue failed request
3. Retry original request on refresh success
4. Redirect to login if refresh fails

// 429 Too Many Requests:
1. Parse Retry-After header
2. Wait specified duration
3. Automatically retry request

// Other errors:
1. Log to console (development only)
2. Send to error tracking service (production)
```

#### Request Cancellation

```typescript
// Configure AbortController
const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), 30000);
```

#### Error Transformation

```typescript
// Raw Axios error → AppError
{
  code: string,
  message: string,
  statusCode: number,
  details?: object
}
```

---

## 7. Content Security Policy Compliance

### Script Sources

```
'self': Same-origin scripts
'unsafe-inline': Inline scripts (required by Next.js)
'unsafe-eval': Eval functions (required by dynamic code)
```

### Style Sources

```
'self': Same-origin styles
'unsafe-inline': Inline styles (Tailwind CSS)
```

### Image/Font Sources

```
'self': Same-origin
data: Data URIs
https: HTTPS URLs
blob: Blob URLs (for downloads)
```

### Form Submission

```
form-action 'self': Forms only submit to same origin
```

---

## Security Checklist for New Features

When adding new features, ensure:

### For Forms
- [ ] Use `<Input />` component with `sanitize={true}`
- [ ] Use `<SecureForm>` wrapper for mutations
- [ ] Validate inputs with validation utilities
- [ ] Display escaped error messages
- [ ] Never show raw user input without escaping

### For API Integration
- [ ] Use service classes (no direct axios calls)
- [ ] CSRF token automatically included
- [ ] Authorization header automatically added
- [ ] Errors caught and handled
- [ ] Sensitive data not logged

### For Display
- [ ] Use `escapeHtml()` for user content
- [ ] Use `sanitizeUrl()` for links
- [ ] Validate URLs before rendering
- [ ] Never use `innerHTML` with user data
- [ ] Use React's built-in escaping for JSX

### For Authentication
- [ ] Use `useLogin()` hook
- [ ] Session metadata automatically stored
- [ ] Token refresh automatic
- [ ] Logout clears all data
- [ ] Redirect to login on 401

---

## Testing Security

### Unit Tests

```typescript
// Test XSS escaping
test('escapeHtml prevents XSS', () => {
  const result = escapeHtml('<img src=x onerror=alert(1)>');
  expect(result).toBe('&lt;img src=x onerror=alert(1)&gt;');
});

// Test CSRF token fetching
test('CSRF token is fetched before submission', async () => {
  await getCSRFToken();
  expect(csrfTokenManager.getToken()).toBeTruthy();
});

// Test validation
test('validateEmailField rejects invalid emails', () => {
  const error = validateEmailField('invalid');
  expect(error?.type).toBe('format');
});
```

### Manual Testing

```
1. Test CSRF protection:
   - Intercept form submission
   - Verify X-CSRF-Token header present
   - Test token rotation

2. Test XSS prevention:
   - Try <img src=x onerror=alert(1)> in inputs
   - Verify it's escaped/sanitized
   - Check browser console (no XSS alerts)

3. Test token refresh:
   - Login
   - Wait 55 minutes (or mock time)
   - Verify token refreshed automatically
   - Make API call after refresh

4. Test CSP headers:
   - Open DevTools Network tab
   - Check response headers
   - Verify all headers present
```

---

## Security in Production

### Configuration

```env
# .env.production
NEXT_PUBLIC_API_URL=https://api.tradesphere.com
NODE_ENV=production
```

### Deployment Checklist

- [ ] HTTPS enabled on all endpoints
- [ ] HSTS header enforced (max-age ≥ 31536000)
- [ ] CSP headers configured
- [ ] CSRF token validation working
- [ ] Error logging configured (Sentry/LogRocket)
- [ ] Rate limiting enabled
- [ ] WAF rules configured
- [ ] CORS properly restricted
- [ ] Secrets not in code/logs
- [ ] Security headers verified

### Monitoring

```
Monitor for:
1. Failed CSRF validations
2. XSS filter triggers
3. API 401 errors (indicates compromised token)
4. Unusual token refresh patterns
5. Rate limit hits
6. CSP violations
```

---

## Common Vulnerabilities & Mitigations

| Vulnerability | Mitigation |
|---------------|-----------|
| XSS | CSP + HTML escaping + input sanitization |
| CSRF | CSRF token + SameSite cookies |
| Session Hijacking | HttpOnly cookies + automatic refresh |
| SQL Injection | Service layer validation (backend) |
| Clickjacking | X-Frame-Options: DENY |
| MIME Sniffing | X-Content-Type-Options: nosniff |
| Man-in-the-Middle | HTTPS + HSTS |
| Password Weakness | Strength validation + complexity requirements |

---

## Support & Reporting

For security vulnerabilities, please email: security@tradesphere.com

Do not publish vulnerabilities publicly. Follow responsible disclosure.

---

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security](https://owasp.org/www-project-api-security/)
- [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- [RFC 6265 - Cookies](https://tools.ietf.org/html/rfc6265)
- [CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
