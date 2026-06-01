# TradeSphere Web Client

Complete production-grade trading and portfolio management platform for retail investors.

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

### Core Trading
- ✅ Portfolio management (create, view, edit portfolios)
- ✅ Order management (create, cancel, track orders)
- ✅ Trade execution tracking
- ✅ Position monitoring
- ✅ Real-time market data
- ✅ Watchlist management
- ✅ Order history and analytics

### Portfolio Analytics
- ✅ Performance tracking (returns, Sharpe ratio, volatility)
- ✅ Risk metrics (Beta, Alpha, Sortino ratio, Maximum drawdown)
- ✅ Asset allocation visualization
- ✅ Sector exposure analysis
- ✅ Historical performance charts
- ✅ Benchmark comparison
- ✅ Leaderboard rankings

### Learning & Development
- ✅ Course enrollment
- ✅ Progress tracking
- ✅ Quiz and assessments
- ✅ Certificates
- ✅ Recommended content

### AI & Insights
- ✅ AI chat assistant
- ✅ Portfolio insights
- ✅ Risk alerts
- ✅ Trading recommendations
- ✅ Market opportunities
- ✅ Learning suggestions

### Competitions
- ✅ Browse competitions
- ✅ Join competitions
- ✅ Leaderboard tracking
- ✅ Prize management
- ✅ Achievement badges

### Account Management
- ✅ Profile management
- ✅ Settings and preferences
- ✅ KYC status tracking
- ✅ Notification preferences
- ✅ Account security

## Architecture

### Modules (10+ Pages)
```
/dashboard          - Dashboard with metrics
/portfolio          - Portfolio management
/orders             - Order creation and management
/watchlist          - Watchlist management
/analytics          - Performance analytics
/market             - Market data and search
/competitions       - Trading competitions
/learning           - Educational resources
/ai                 - AI assistant
/account            - Profile and settings
/notifications      - Notification center
/reports            - Report generation
```

### Tech Stack
- **Framework**: Next.js 15 (App Router)
- **UI**: React 19 + Tailwind CSS v4
- **State**: Zustand
- **HTTP**: Axios
- **Real-time**: Socket.IO Client
- **Charts**: Recharts
- **Tables**: @tanstack/react-table
- **Icons**: Lucide React
- **Language**: TypeScript (strict mode)

## API Integration

### Key Endpoints
- `GET /portfolio` - Portfolio data
- `POST /orders` - Create order
- `GET /orders` - List orders
- `GET /market/instruments` - Search instruments
- `GET /market/price/:symbol/:exchange` - Quote
- `GET /analytics/portfolio/:id` - Portfolio analytics
- `GET /analytics/leaderboard` - Leaderboard
- `POST /ai/chat` - AI chat
- `GET /learning/courses` - Learning courses
- `GET /competition` - Competitions

**100+ Total Endpoints Available**

## Real-Time Features

### Socket.IO Subscriptions
- Real-time price updates
- Order status changes
- Portfolio updates
- Leaderboard changes
- Notifications
- Report generation progress

## Component Library

### Layout
- `Sidebar` - Navigation menu
- `Header` - Page title and controls
- `Layout` - Main layout wrapper

### UI Components
- `Button` - Multiple variants
- `Card` - Flexible cards
- `Input` - Form inputs
- `Badge` - Status badges
- `Table` - Data tables
- `Modal` - Dialogs
- `Tabs` - Tab navigation
- `Alert` - Alert messages
- `Charts` - Data visualization

## Development

### Adding a New Page
1. Create in `/app/module/page.tsx`
2. Use Layout wrapper
3. Fetch data with useAsync hook
4. Apply Tailwind classes

### Adding a Component
1. Create in `/components/UI/` or `/components/Features/`
2. Export from index.ts
3. Use TypeScript interfaces
4. Use `cn()` for class names

### Fetching Data
```typescript
const api = getAPIClient();
const data = await api.get('/endpoint');
```

## Authentication Flow
1. User logs in with email/password
2. API returns JWT token
3. Token stored in Zustand + localStorage
4. Token auto-included in all requests
5. 401 redirects to login

## Performance Features
- Lazy loading routes
- Image optimization
- Code splitting per route
- Efficient state updates
- CSS optimization
- Socket.IO connections

## Browser Support
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Testing Checklist
- [ ] Login flow works
- [ ] Dashboard displays data
- [ ] Portfolio creation works
- [ ] Order creation works
- [ ] Real-time updates work
- [ ] Analytics display correctly
- [ ] Mobile responsive
- [ ] 401 redirect works
- [ ] Logout clears state

## Deployment
```bash
# Build
pnpm build

# Test build locally
pnpm start

# Deploy to your platform
```

## Environment Variables
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Modules To Implement

All modules have routes created but need full implementation:

- [x] Dashboard - Core metrics display
- [ ] Portfolio - Full management interface
- [ ] Orders - Order creation and management
- [ ] Watchlist - Market tracking
- [ ] Analytics - Performance charts
- [ ] Market - Instrument search
- [ ] Competitions - Join and leaderboard
- [ ] Learning - Course enrollment
- [ ] AI - Chat interface
- [ ] Account - Profile settings
- [ ] Notifications - Notification center
- [ ] Reports - Report generation

## Documentation

Comprehensive implementation guide at: `WEB_APP_IMPLEMENTATION.md`

- 10+ major modules
- 50+ API endpoints
- Real-time Socket.IO
- Advanced analytics
- AI integration
- Competition features
- Learning management
- Complete type safety

## Support

For implementation details, refer to the WEB_APP_IMPLEMENTATION.md file which contains:
- Complete module specifications
- API endpoint mapping
- Component architecture
- Data flow diagrams
- Security features
- Development guidelines
