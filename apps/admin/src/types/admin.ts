export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'SUPPORT';

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatar?: string;
  lastLogin?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalProviders: number;
  totalClients: number;
  activeSubscriptions: number;
  totalTrades: number;
  totalVolume: number;
  activePortfolios: number;
  avgPortfolioReturn: number;
  systemUptime: number;
  avgResponseTime: number;
  errorRate: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface TableColumn<T> {
  id: keyof T;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}

export interface FilterOption {
  value: string;
  label: string;
}

export interface SortConfig {
  field: string;
  direction: 'asc' | 'desc';
}
