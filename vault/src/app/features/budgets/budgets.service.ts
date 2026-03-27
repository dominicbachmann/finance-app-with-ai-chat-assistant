import { Injectable, inject, computed } from '@angular/core';
import { injectQuery, injectMutation, injectQueryClient } from '@ngneat/query';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SupabaseService } from '../../core/services/supabase.service';
import { BudgetWithProgress, BudgetInsert, BudgetUpdate } from '../../core/models';
import { queryKeys } from '../../core/query-keys';

@Injectable({ providedIn: 'root' })
export class BudgetsService {
  private supabase = inject(SupabaseService);
  private snackBar = inject(MatSnackBar);
  private query = injectQuery();
  private mutation = injectMutation();
  private queryClient = injectQueryClient();

  private fetchBudgets = async (): Promise<BudgetWithProgress[]> => {
    const { data, error } = await this.supabase.client
      .from('budgets')
      .select('*, category:categories(name, icon, color)')
      .eq('is_active', true);
    if (error) throw error;

    return Promise.all(
      (data ?? []).map(async (budget) => {
        const { data: progressData } = await this.supabase.client.rpc('get_budget_progress', {
          target_budget_id: budget.id,
        });

        const progress = Array.isArray(progressData) ? progressData[0] : null;
        const spent = Number(progress?.spent ?? 0);
        const budgetAmount = Number(budget.amount);
        const remaining = budgetAmount - spent;
        const percentage = budgetAmount > 0 ? Math.min((spent / budgetAmount) * 100, 100) : 0;

        return { ...budget, spent, remaining, percentage } as BudgetWithProgress;
      })
    );
  };

  private budgetsQuery = this.query({
    queryKey: queryKeys.budgets,
    queryFn: this.fetchBudgets,
    meta: { errorMessage: 'Failed to load budgets' },
  });

  readonly budgets = this.budgetsQuery.result;

  async ensureBudgets(): Promise<BudgetWithProgress[]> {
    return this.queryClient.ensureQueryData({
      queryKey: queryKeys.budgets,
      queryFn: this.fetchBudgets,
    });
  }

  private createMutation = this.mutation({
    mutationFn: async (budget: BudgetInsert) => {
      const { error } = await this.supabase.client.from('budgets').insert(budget);
      if (error) throw error;
    },
    onSuccess: () => {
      this.snackBar.open('Budget created', 'Dismiss', { duration: 2000 });
      this.queryClient.invalidateQueries({ queryKey: queryKeys.budgets });
    },
    onError: () => {
      this.snackBar.open('Failed to create budget', 'Dismiss', { duration: 3000 });
    },
  });

  private updateMutation = this.mutation({
    mutationFn: async ({ id, updates }: { id: string; updates: BudgetUpdate }) => {
      const { error } = await this.supabase.client
        .from('budgets')
        .update(updates)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      this.snackBar.open('Budget updated', 'Dismiss', { duration: 2000 });
      this.queryClient.invalidateQueries({ queryKey: queryKeys.budgets });
    },
    onError: () => {
      this.snackBar.open('Failed to update budget', 'Dismiss', { duration: 3000 });
    },
  });

  private deleteMutation = this.mutation({
    mutationFn: async (id: string) => {
      const { error } = await this.supabase.client
        .from('budgets')
        .update({ is_active: false })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      this.snackBar.open('Budget removed', 'Dismiss', { duration: 2000 });
      this.queryClient.invalidateQueries({ queryKey: queryKeys.budgets });
    },
    onError: () => {
      this.snackBar.open('Failed to remove budget', 'Dismiss', { duration: 3000 });
    },
  });

  async create(budget: BudgetInsert): Promise<void> {
    try {
      await this.createMutation.mutateAsync(budget);
    } catch {
      // error handled in onError
    }
  }

  async update(id: string, updates: BudgetUpdate): Promise<void> {
    try {
      await this.updateMutation.mutateAsync({ id, updates });
    } catch {
      // error handled in onError
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.deleteMutation.mutateAsync(id);
    } catch {
      // error handled in onError
    }
  }

  async loadBudgets(): Promise<void> {
    await this.queryClient.invalidateQueries({ queryKey: queryKeys.budgets });
  }
}
