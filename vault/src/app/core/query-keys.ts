import { TransactionFilters } from './models';

export const queryKeys = {
  accounts: ['accounts'] as const,
  account: (id: string) => ['accounts', id] as const,
  transactions: (filters?: TransactionFilters) => ['transactions', filters ?? {}] as const,
  recentTransactions: (limit: number) => ['transactions', 'recent', limit] as const,
  budgets: ['budgets'] as const,
  categories: ['categories'] as const,
  recurring: ['recurring'] as const,
  insights: {
    spendingByCategory: ['insights', 'spending-by-category'] as const,
    monthlyComparison: ['insights', 'monthly-comparison'] as const,
    topMerchants: ['insights', 'top-merchants'] as const,
  },
  dashboard: {
    monthlySpending: ['dashboard', 'monthly-spending'] as const,
  },
};
