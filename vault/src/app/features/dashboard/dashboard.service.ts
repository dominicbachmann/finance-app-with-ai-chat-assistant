import { Injectable, computed, inject } from '@angular/core';
import { injectQuery } from '@ngneat/query';
import { SupabaseService } from '../../core/services/supabase.service';
import { AccountsService } from '../accounts/accounts.service';
import { BudgetsService } from '../budgets/budgets.service';
import { RecurringService } from '../recurring/recurring.service';
import { TransactionWithRelations } from '../../core/models';
import { queryKeys } from '../../core/query-keys';

const TRANSACTION_SELECT =
  '*, account:accounts!account_id(name, color), category:categories(name, icon, color), transfer_to_account:accounts!transfer_to_account_id(name, color)';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private supabase = inject(SupabaseService);
  private query = injectQuery();
  readonly accountsService = inject(AccountsService);
  readonly budgetsService = inject(BudgetsService);
  readonly recurringService = inject(RecurringService);

  private recentTxQuery = this.query({
    queryKey: queryKeys.recentTransactions(10),
    queryFn: async () => {
      const { data, error } = await this.supabase.client
        .from('transactions')
        .select(TRANSACTION_SELECT)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(10);
      if (error) throw error;
      return (data ?? []) as TransactionWithRelations[];
    },
  });

  private monthlySpendingQuery = this.query({
    queryKey: queryKeys.dashboard.monthlySpending,
    queryFn: async () => {
      const months: { month: string; total: number }[] = [];
      const now = new Date();

      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const year = date.getFullYear();
        const month = date.getMonth();

        const from = new Date(year, month, 1).toISOString().split('T')[0];
        const to = new Date(year, month + 1, 0).toISOString().split('T')[0];

        const { data } = await this.supabase.client
          .from('transactions')
          .select('amount')
          .eq('type', 'expense')
          .gte('date', from)
          .lte('date', to);

        const total = (data ?? []).reduce((sum, t) => sum + (t.amount as number), 0);
        const monthLabel = date.toLocaleString('en-US', { month: 'short' });

        months.push({ month: monthLabel, total });
      }

      return months;
    },
  });

  readonly recentTransactions = this.recentTxQuery.result;
  readonly monthlySpending = this.monthlySpendingQuery.result;

  netWorth = computed(() => this.accountsService.totalBalance());
  topBudgets = computed(() => (this.budgetsService.budgets().data ?? []).slice(0, 4));
  upcomingBills = computed(() => this.recurringService.upcomingBills().slice(0, 5));
}
