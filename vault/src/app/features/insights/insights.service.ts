import { Injectable, inject, computed } from '@angular/core';
import { injectQuery, injectQueryClient } from '@ngneat/query';
import { SupabaseService } from '../../core/services/supabase.service';
import { queryKeys } from '../../core/query-keys';

export interface CategorySpending {
  category_id: string;
  category_name: string;
  category_icon: string;
  category_color: string;
  total: number;
}

export interface MonthlyComparison {
  month: string;
  income: number;
  expenses: number;
}

export interface TopMerchant {
  description: string;
  count: number;
  total: number;
}

@Injectable({ providedIn: 'root' })
export class InsightsService {
  private supabase = inject(SupabaseService);
  private query = injectQuery();
  private queryClient = injectQueryClient();

  private spendingByCategoryQuery = this.query({
    queryKey: queryKeys.insights.spendingByCategory,
    staleTime: 5 * 60 * 1000,
    queryFn: () => this.fetchSpendingByCategory(),
  });

  private monthlyComparisonQuery = this.query({
    queryKey: queryKeys.insights.monthlyComparison,
    staleTime: 5 * 60 * 1000,
    queryFn: () => this.fetchMonthlyComparison(),
  });

  private topMerchantsQuery = this.query({
    queryKey: queryKeys.insights.topMerchants,
    staleTime: 5 * 60 * 1000,
    queryFn: () => this.fetchTopMerchants(),
  });

  readonly spendingByCategory = this.spendingByCategoryQuery.result;
  readonly monthlyComparison = this.monthlyComparisonQuery.result;
  readonly topMerchants = this.topMerchantsQuery.result;

  async ensureSpendingByCategory(): Promise<CategorySpending[]> {
    return this.queryClient.ensureQueryData({
      queryKey: queryKeys.insights.spendingByCategory,
      queryFn: () => this.fetchSpendingByCategory(),
    });
  }

  async ensureMonthlyComparison(): Promise<MonthlyComparison[]> {
    return this.queryClient.ensureQueryData({
      queryKey: queryKeys.insights.monthlyComparison,
      queryFn: () => this.fetchMonthlyComparison(),
    });
  }

  async ensureTopMerchants(): Promise<TopMerchant[]> {
    return this.queryClient.ensureQueryData({
      queryKey: queryKeys.insights.topMerchants,
      queryFn: () => this.fetchTopMerchants(),
    });
  }

  private async fetchSpendingByCategory(): Promise<CategorySpending[]> {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split('T')[0];
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split('T')[0];

    const { data, error } = await this.supabase.client.rpc(
      'get_spending_by_category',
      { start_date: startDate, end_date: endDate }
    );

    if (error) throw error;
    return (data ?? []) as CategorySpending[];
  }

  private async fetchMonthlyComparison(): Promise<MonthlyComparison[]> {
    const months: MonthlyComparison[] = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const startDate = new Date(date.getFullYear(), date.getMonth(), 1)
        .toISOString()
        .split('T')[0];
      const endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0)
        .toISOString()
        .split('T')[0];
      const monthLabel = date.toLocaleString('default', { month: 'short', year: '2-digit' });

      const [incomeResult, expenseResult] = await Promise.all([
        this.supabase.client
          .from('transactions')
          .select('amount')
          .eq('type', 'income')
          .gte('date', startDate)
          .lte('date', endDate),
        this.supabase.client
          .from('transactions')
          .select('amount')
          .eq('type', 'expense')
          .gte('date', startDate)
          .lte('date', endDate),
      ]);

      const income = (incomeResult.data ?? []).reduce(
        (sum: number, t: { amount: number }) => sum + t.amount,
        0
      );
      const expenses = (expenseResult.data ?? []).reduce(
        (sum: number, t: { amount: number }) => sum + t.amount,
        0
      );

      months.push({ month: monthLabel, income, expenses });
    }

    return months;
  }

  private async fetchTopMerchants(): Promise<TopMerchant[]> {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - 2, 1)
      .toISOString()
      .split('T')[0];

    const { data, error } = await this.supabase.client
      .from('transactions')
      .select('description, amount')
      .eq('type', 'expense')
      .gte('date', startDate);

    if (error) throw error;

    const merchantMap = new Map<string, { count: number; total: number }>();

    for (const tx of (data ?? []) as { description: string; amount: number }[]) {
      const key = tx.description;
      const existing = merchantMap.get(key) ?? { count: 0, total: 0 };
      merchantMap.set(key, {
        count: existing.count + 1,
        total: existing.total + tx.amount,
      });
    }

    return Array.from(merchantMap.entries())
      .map(([description, { count, total }]) => ({ description, count, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }
}
