# TradeSphere Admin Dashboard

Production-grade admin dashboard for TradeSphere platform administration and management.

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
- Role-based access control (SUPER_ADMIN, ADMIN, SUPPORT)
- Persistent auth token storage
- Automatic logout on 401

### Dashboard
- Real-time platform statistics
- System performance metrics
- Trading volume and activity
- User and portfolio analytics

### User Management
- View all platform users
- Search and filter users
- User role and status management
- Last login tracking

### Modules
- **Providers** - Service provider management
- **Clients** - Client management and monitoring
- **Subscriptions** - Subscription plan management
- **Trading** - Order and execution monitoring
- **Learning** - Course and LMS management
- **Competitions** - Competition management
- **AI** - AI assistant and recommendations
- **Settings** - System configuration

### UI Components
- Responsive layout with sidebar navigation
- Card-based UI components
- Data tables with sorting
- Status badges
- Progress indicators
- Form inputs and buttons

### Architecture
- Next.js 15 with React 19
- TypeScript strict mode
- Tailwind CSS v4 styling
- Zustand for state management
- React Query for data fetching
- Modular component structure

## File Structure

```
apps/admin/
├── src/
│   ├── app/
│   │   ├── dashboard/       # Dashboard page
│   │   ├── users/           # Users management
│   │   ├── providers/       # Providers management
│   │   ├── clients/         # Clients management
│   │   ├── subscriptions/   # Subscriptions management
│   │   ├── trading/         # Trading management
│   │   ├── learning/        # Learning management
│   │   ├── competitions/    # Competitions management
│   │   ├── ai/              # AI management
│   │   ├── settings/        # Settings
│   │   ├── login/           # Login page
│   │   ├── layout.tsx       # Root layout
│   │   ├── globals.css      # Global styles
│   │   └── page.tsx         # Root redirect
│   ├── components/
│   │   ├── Layout/          # Layout components
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   └── Layout.tsx
│   │   └── UI/              # UI components
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Table.tsx
│   │       ├── Badge.tsx
│   │       └── index.ts
│   ├── hooks/
│   │   ├── useAsync.ts      # Async hook
│   │   └── ...
│   ├── lib/
│   │   ├── api.ts           # API client initialization
│   │   ├── store.ts         # Zustand stores
│   │   └── utils.ts         # Utility functions
│   ├── types/
│   │   └── admin.ts         # Admin types
│   ├── middleware.ts        # Auth middleware
│   └── ...
├── public/                  # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── README.md
```

## Environment Variables

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## API Integration

The admin dashboard connects to the TradeSphere API at `/api/v1`:

### Authentication Endpoints
- `POST /auth/login` - Admin login
- `POST /auth/logout` - Logout
- `GET /auth/profile` - Get current user

### Admin Endpoints
- `GET /admin/stats` - Dashboard statistics
- `GET /admin/users` - User list
- `GET /admin/providers` - Provider list
- `GET /admin/clients` - Client list
- `GET /admin/subscriptions` - Subscription list

## Authentication Flow

1. User navigates to `/login`
2. Submits email and password
3. API returns `accessToken` and `user` data
4. Token stored in Zustand store with persistence
5. Token injected in all API requests via axios interceptor
6. On 401, user redirected to login
7. Dashboard accessible only when authenticated

## Key Components

### Layout
- **Sidebar** - Navigation with responsive mobile menu
- **Header** - Page title and search bar
- **Layout** - Main layout wrapper

### UI Components
- **Button** - Primary, secondary, danger, ghost variants
- **Card** - Container with header, title, body, footer
- **Table** - Data table with sorting support
- **Badge** - Status badges with variants

### Hooks
- **useAsync** - Async operation management
- **useAuthStore** - Authentication state
- **useUIStore** - UI state (sidebar toggle)

## Styling

Uses Tailwind CSS v4 with custom configuration:
- Custom color palette (primary, success, warning, danger)
- Dark mode support
- Responsive breakpoints
- Custom animations

## Production Checklist

- [ ] Configure API endpoint
- [ ] Setup authentication tokens
- [ ] Configure role-based access
- [ ] Add environment variables
- [ ] Test all pages and modules
- [ ] Add comprehensive error handling
- [ ] Setup logging and monitoring
- [ ] Configure CORS headers
- [ ] Add security headers
- [ ] Performance optimization

## Contributing

Follow the established patterns:
1. Create pages in `/src/app`
2. Use existing UI components
3. Fetch data via API client
4. Store state with Zustand
5. Style with Tailwind CSS

## Support

For issues or questions, refer to the TradeSphere documentation.
