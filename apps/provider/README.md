# TradeSphere Provider Platform

Production-grade service provider platform for managing clients, trading activity, and commissions.

## Quick Start

```bash
# Development
pnpm dev

# Build
pnpm build

# Production
pnpm start
```

## Features

### Authentication
- Secure JWT-based authentication
- Provider profile auto-load on login
- Persistent auth storage
- Automatic logout on 401

### Dashboard
- Real-time provider metrics
- Client capacity management
- Commission tracking
- Performance analytics
- KYC and verification status

### Client Management
- View assigned clients
- Track client performance
- Monitor trades and executions
- Commission earned per client
- Client capacity utilization

### Provider Profile
- Business information display
- Subscription plan details
- Specializations and certifications
- Rating and reviews
- Account verification status
- KYC approval status

### Core Modules
- **Dashboard** - Overview and key metrics
- **Profile** - Provider information
- **Clients** - Assigned clients management
- **Trading** - Order and execution monitoring
- **Commission** - Earnings tracking
- **Settings** - Configuration management

### Responsive Design
- Mobile-first layout
- Responsive navigation
- Adaptive components
- Touch-friendly interface

## Architecture

### Layered Structure
```
UI Components (Button, Card, Table, Badge)
    ↓
Layout Components (Sidebar, Header, Layout)
    ↓
Pages (Dashboard, Clients, Profile, etc.)
    ↓
Services (useAsync hook)
    ↓
API Client (axios with interceptors)
    ↓
Zustand Stores (Auth, UI state)
```

### Data Flow
```
Page Component
    ↓
useAsync Hook
    ↓
API Client (getAPIClient)
    ↓
Backend API (/api/v1)
    ↓
Zustand Store (setProvider, setToken)
    ↓
Component Re-render
```

### State Management
- **useProviderAuthStore** - Provider authentication & profile
- **useUIStore** - UI state (sidebar toggle)
- **Local component state** - Page-specific data

## Types

### Provider
```typescript
interface Provider {
  id: string;
  userId: string;
  providerCode: string;
  businessName: string;
  displayName: string;
  bio?: string;
  experienceYears: number;
  specializations: string[];
  rating: number;
  clientLimit: number;
  activeClientCount: number;
  subscriptionPlan: 'BASIC' | 'PREMIUM' | 'ENTERPRISE';
  commissionType: 'PERCENTAGE' | 'FIXED' | 'HYBRID';
  commissionValue: number;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  kycStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'RESUBMIT';
  settings?: {...};
}
```

### ProviderDashboard
```typescript
interface ProviderDashboard {
  provider: Provider;
  capacity: {
    limit: number;
    active: number;
    available: number;
    utilizationPercent: number;
  };
  commission: {
    totalEarned: number;
    pendingPayment: number;
    lastPaymentDate?: string;
  };
  clientMetrics: {
    totalClients: number;
    activeClients: number;
    avgClientReturn: number;
    topPerformer?: {...};
  };
  performance: {
    avgRating: number;
    totalReviews: number;
    successRate: number;
  };
}
```

### ProviderClientMapping
```typescript
interface ProviderClientMapping {
  id: string;
  providerId: string;
  clientId: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'CLOSED';
  commissionType: 'PERCENTAGE' | 'FIXED' | 'HYBRID';
  commissionPercentage?: number;
  commissionFixed?: number;
  statistics: {
    totalTrades: number;
    totalCommission: number;
    clientProfitLoss: number;
    averageTradeSize: number;
    lastTradeAt?: string;
  };
}
```

## API Endpoints

### Authentication
- `POST /auth/login` - Provider login

### Provider Operations
- `GET /providers/user/:userId` - Get provider by user
- `GET /providers/:id` - Get provider details
- `GET /providers/:id/dashboard` - Get dashboard data
- `PATCH /providers/:id/settings` - Update trading settings

### Client Management
- `GET /mappings/provider/:providerId/clients` - Get assigned clients
- `POST /mappings` - Assign new client
- `DELETE /mappings/:providerId/:clientId` - Unassign client
- `GET /mappings/:providerId/statistics` - Get mapping statistics

## Component Hierarchy

```
Layout
├── Sidebar
│   ├── Navigation Items
│   └── Provider Profile
├── Header
│   ├── Page Title
│   ├── Search Bar
│   └── Notifications
└── Main Content
    ├── Dashboard
    │   ├── Metrics
    │   ├── Capacity
    │   └── Performance
    ├── Clients
    │   ├── Search
    │   └── Table
    ├── Profile
    │   ├── Information
    │   ├── Subscription
    │   └── Status
    └── Other Pages
```

## File Structure

```
apps/provider/
├── src/
│   ├── app/
│   │   ├── dashboard/          # Dashboard page
│   │   ├── profile/            # Provider profile
│   │   ├── clients/            # Client management
│   │   ├── trading/            # Trading monitoring
│   │   ├── commission/         # Commission tracking
│   │   ├── settings/           # Settings
│   │   ├── login/              # Login page
│   │   ├── layout.tsx          # Root layout
│   │   ├── globals.css         # Global styles
│   │   ├── page.tsx            # Root redirect
│   │   └── not-found.tsx       # 404 page
│   ├── components/
│   │   ├── Layout/             # Layout components
│   │   └── UI/                 # UI components
│   ├── hooks/                  # Custom hooks
│   ├── lib/                    # Utilities and API
│   ├── types/                  # Type definitions
│   └── middleware.ts           # Auth middleware
├── public/                     # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
├── postcss.config.js
├── .eslintrc.json
├── README.md
└── PROVIDER_APP_IMPLEMENTATION.md
```

## Usage Guide

### Login
1. Navigate to `/login`
2. Enter SERVICE_PROVIDER email and password
3. Auto-loads provider profile
4. Redirects to dashboard

### Dashboard
- View key metrics (clients, commission, ratings)
- Monitor capacity utilization
- Track performance indicators
- Check KYC status

### Manage Clients
- View all assigned clients
- Search clients
- Monitor client performance
- Track trades and commissions
- View profit/loss

### Provider Profile
- View business information
- Check subscription plan
- Monitor ratings and reviews
- Track specializations
- Verify account status

## Styling

### Color Palette
- Primary (0ea5e9) - Main brand color
- Success (22c55e) - Green actions
- Warning (f59e0b) - Yellow alerts
- Danger (ef4444) - Red errors
- Dark (various) - Gray scale

### Responsive Breakpoints
- Mobile (default)
- Tablet (md: 768px)
- Desktop (lg: 1024px)

### CSS Classes
- `.input` - Input fields
- `.label` - Form labels
- `.form-group` - Form spacing
- `.prose` - Text content

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Development Guidelines

### Adding a Page
1. Create in `/app/module/page.tsx`
2. Use Layout wrapper
3. Fetch data with useAsync
4. Apply Tailwind classes

### Creating a Component
1. Create in `/components/UI/` or `/components/Layout/`
2. Export from index.ts
3. Define TypeScript interface
4. Use `cn()` for class names

### Fetching Data
1. Get API client: `getAPIClient()`
2. Call endpoint: `api.get/post()`
3. Handle errors: try/catch
4. Update store: `setProvider()`

## Authentication Flow

1. User submits login form
2. API returns accessToken + user
3. Token stored in Zustand
4. Provider profile fetched
5. Redirected to dashboard
6. Token included in all requests

## Error Handling

- 401 redirects to login
- Network errors shown to user
- Form validation on inputs
- API error messages displayed

## Performance Tips

- Lazy load routes
- Memoize expensive components
- Cache API responses
- Optimize images
- Minimize re-renders

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Production Checklist

- [ ] Configure API endpoint
- [ ] Setup authentication
- [ ] Test all pages
- [ ] Verify responsive design
- [ ] Configure logging
- [ ] Setup error tracking
- [ ] Add security headers
- [ ] Performance testing
- [ ] Load testing
- [ ] Security audit

## Troubleshooting

### Login Fails
- Verify credentials
- Check API connectivity
- Verify role (SERVICE_PROVIDER)

### Dashboard Not Loading
- Check network tab
- Verify API endpoint
- Ensure token is valid

### Sidebar Not Toggling
- Check UI store
- Verify event handlers
- Check mobile view

## Support

For issues or questions, refer to TradeSphere documentation.
