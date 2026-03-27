import { Injectable, computed, inject } from '@angular/core';
import { injectQuery, injectMutation, injectQueryClient } from '@ngneat/query';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SupabaseService } from '../../core/services/supabase.service';
import { RecurringWithRelations, RecurringInsert, RecurringUpdate } from '../../core/models';
import { queryKeys } from '../../core/query-keys';

const RECURRING_SELECT = '*, account:accounts!account_id(name, color), category:categories(name, icon, color)';

@Injectable({ providedIn: 'root' })
export class RecurringService {
  private supabase = inject(SupabaseService);
  private snackBar = inject(MatSnackBar);
  private query = injectQuery();
  private mutation = injectMutation();
  private queryClient = injectQueryClient();

  private fetchRecurring = async (): Promise<RecurringWithRelations[]> => {
    const { data, error } = await this.supabase.client
      .from('recurring_transactions')
      .select(RECURRING_SELECT)
      .eq('is_active', true)
      .order('next_due_date', { ascending: true });
    if (error) throw error;
    return (data ?? []) as RecurringWithRelations[];
  };

  private recurringQuery = this.query({
    queryKey: queryKeys.recurring,
    queryFn: this.fetchRecurring,
    meta: { errorMessage: 'Failed to load recurring transactions' },
  });

  readonly recurringTransactions = this.recurringQuery.result;

  async ensureRecurring(): Promise<RecurringWithRelations[]> {
    return this.queryClient.ensureQueryData({
      queryKey: queryKeys.recurring,
      queryFn: this.fetchRecurring,
    });
  }

  readonly upcomingBills = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const in30Days = new Date(today);
    in30Days.setDate(in30Days.getDate() + 30);

    return (this.recurringTransactions().data ?? [])
      .filter(r => {
        if (!r.is_active) return false;
        if (r.type !== 'expense') return false;
        const due = new Date(r.next_due_date);
        return due <= in30Days;
      })
      .sort((a, b) => a.next_due_date.localeCompare(b.next_due_date));
  });

  readonly overdueItems = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().split('T')[0];

    return (this.recurringTransactions().data ?? []).filter(r => r.is_active && r.next_due_date < todayStr);
  });

  private createMutation = this.mutation({
    mutationFn: async (recurring: RecurringInsert) => {
      const { data, error } = await this.supabase.client
        .from('recurring_transactions')
        .insert(recurring)
        .select(RECURRING_SELECT)
        .single();
      if (error) throw error;
      return data as RecurringWithRelations;
    },
    onSuccess: () => {
      this.queryClient.invalidateQueries({ queryKey: queryKeys.recurring });
    },
    onError: () => {
      this.snackBar.open('Failed to create recurring transaction', 'Dismiss', { duration: 3000 });
    },
  });

  private updateMutation = this.mutation({
    mutationFn: async ({ id, updates }: { id: string; updates: RecurringUpdate }) => {
      const { data, error } = await this.supabase.client
        .from('recurring_transactions')
        .update(updates)
        .eq('id', id)
        .select(RECURRING_SELECT)
        .single();
      if (error) throw error;
      return data as RecurringWithRelations;
    },
    onSuccess: () => {
      this.queryClient.invalidateQueries({ queryKey: queryKeys.recurring });
    },
    onError: () => {
      this.snackBar.open('Failed to update recurring transaction', 'Dismiss', { duration: 3000 });
    },
  });

  private deactivateMutation = this.mutation({
    mutationFn: async (id: string) => {
      const { error } = await this.supabase.client
        .from('recurring_transactions')
        .update({ is_active: false })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      this.queryClient.invalidateQueries({ queryKey: queryKeys.recurring });
    },
    onError: () => {
      this.snackBar.open('Failed to deactivate recurring transaction', 'Dismiss', { duration: 3000 });
    },
  });

  private generateMutation = this.mutation({
    mutationFn: async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString().split('T')[0];

      const dueItems = (this.recurringTransactions().data ?? []).filter(
        r => r.is_active && r.auto_create && r.next_due_date <= todayStr
      );

      let count = 0;

      for (const item of dueItems) {
        const { error: txError } = await this.supabase.client
          .from('transactions')
          .insert({
            account_id: item.account_id,
            category_id: item.category_id ?? null,
            type: item.type,
            amount: item.amount,
            description: item.description,
            date: item.next_due_date,
            is_recurring: true,
            recurring_id: item.id,
          });

        if (txError) continue;

        const nextDue = this.calculateNextDueDate(item.next_due_date, item.frequency);

        await this.supabase.client
          .from('recurring_transactions')
          .update({ next_due_date: nextDue })
          .eq('id', item.id);

        count++;
      }

      return count;
    },
    onSuccess: (count) => {
      if (count > 0) {
        this.snackBar.open(
          `Generated ${count} transaction${count !== 1 ? 's' : ''} from recurring rules`,
          'Dismiss',
          { duration: 4000 }
        );
      }
      this.queryClient.invalidateQueries({ queryKey: queryKeys.recurring });
      this.queryClient.invalidateQueries({ queryKey: ['transactions'] });
      this.queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
      this.queryClient.invalidateQueries({ queryKey: queryKeys.budgets });
      this.queryClient.invalidateQueries({ queryKey: ['insights'] });
      this.queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  async create(recurring: RecurringInsert): Promise<RecurringWithRelations | null> {
    try {
      return await this.createMutation.mutateAsync(recurring);
    } catch {
      return null;
    }
  }

  async update(id: string, updates: RecurringUpdate): Promise<RecurringWithRelations | null> {
    try {
      return await this.updateMutation.mutateAsync({ id, updates });
    } catch {
      return null;
    }
  }

  async deactivate(id: string): Promise<void> {
    try {
      await this.deactivateMutation.mutateAsync(id);
    } catch {
      // error handled in onError
    }
  }

  async generateDueTransactions(): Promise<number> {
    try {
      return await this.generateMutation.mutateAsync(undefined);
    } catch {
      return 0;
    }
  }

  async loadRecurring(): Promise<void> {
    await this.queryClient.invalidateQueries({ queryKey: queryKeys.recurring });
  }

  private calculateNextDueDate(currentDate: string, frequency: string): string {
    const date = new Date(currentDate + 'T00:00:00');

    switch (frequency) {
      case 'daily':
        date.setDate(date.getDate() + 1);
        break;
      case 'weekly':
        date.setDate(date.getDate() + 7);
        break;
      case 'biweekly':
        date.setDate(date.getDate() + 14);
        break;
      case 'monthly':
        date.setMonth(date.getMonth() + 1);
        break;
      case 'yearly':
        date.setFullYear(date.getFullYear() + 1);
        break;
    }

    return date.toISOString().split('T')[0];
  }
}
