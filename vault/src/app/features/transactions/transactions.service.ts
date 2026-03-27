import { Injectable, inject, signal, computed, effect } from '@angular/core';
import { injectQuery, injectMutation, injectQueryClient } from '@ngneat/query';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SupabaseService } from '../../core/services/supabase.service';
import {
  TransactionWithRelations,
  TransactionInsert,
  TransactionUpdate,
  TransactionFilters,
} from '../../core/models';
import { queryKeys } from '../../core/query-keys';

const TRANSACTION_SELECT =
  '*, account:accounts!account_id(name, color), category:categories(name, icon, color), transfer_to_account:accounts!transfer_to_account_id(name, color)';

@Injectable({ providedIn: 'root' })
export class TransactionsService {
  private supabase = inject(SupabaseService);
  private snackBar = inject(MatSnackBar);
  private query = injectQuery();
  private mutation = injectMutation();
  private queryClient = injectQueryClient();

  private currentFilters = signal<TransactionFilters>({});

  private transactionsQuery = this.query({
    queryKey: queryKeys.transactions(),
    staleTime: 30 * 1000,
    queryFn: () => this.fetchTransactions(this.currentFilters()),
  });

  readonly transactions = this.transactionsQuery.result;

  constructor() {
    effect(() => {
      const filters = this.currentFilters();
      this.transactionsQuery.updateOptions({
        queryKey: queryKeys.transactions(filters),
        queryFn: () => this.fetchTransactions(filters),
      });
    });

    this.supabase.client
      .channel('transactions-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => {
        this.queryClient.invalidateQueries({ queryKey: ['transactions'] });
        this.queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
      })
      .subscribe();
  }

  private async fetchTransactions(filters: TransactionFilters): Promise<TransactionWithRelations[]> {
    let query = this.supabase.client
      .from('transactions')
      .select(TRANSACTION_SELECT)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });

    if (filters.accountId) query = query.eq('account_id', filters.accountId);
    if (filters.categoryId) query = query.eq('category_id', filters.categoryId);
    if (filters.type) query = query.eq('type', filters.type);
    if (filters.dateFrom) query = query.gte('date', filters.dateFrom);
    if (filters.dateTo) query = query.lte('date', filters.dateTo);
    if (filters.search) query = query.ilike('description', `%${filters.search}%`);

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as TransactionWithRelations[];
  }

  async loadTransactions(filters?: TransactionFilters): Promise<void> {
    this.currentFilters.set(filters ?? {});
    await this.queryClient.refetchQueries({ queryKey: queryKeys.transactions(filters ?? {}) });
  }

  async getRecent(limit = 10): Promise<TransactionWithRelations[]> {
    return this.queryClient.fetchQuery({
      queryKey: queryKeys.recentTransactions(limit),
      queryFn: async () => {
        const { data, error } = await this.supabase.client
          .from('transactions')
          .select(TRANSACTION_SELECT)
          .order('date', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(limit);
        if (error) throw error;
        return (data ?? []) as TransactionWithRelations[];
      },
    });
  }

  private invalidateAll() {
    this.queryClient.invalidateQueries({ queryKey: ['transactions'] });
    this.queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
    this.queryClient.invalidateQueries({ queryKey: queryKeys.budgets });
    this.queryClient.invalidateQueries({ queryKey: ['insights'] });
    this.queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  }

  private createMutation = this.mutation({
    mutationFn: async (transaction: TransactionInsert) => {
      const { data, error } = await this.supabase.client
        .from('transactions')
        .insert(transaction)
        .select(TRANSACTION_SELECT)
        .single();
      if (error) throw error;
      return data as TransactionWithRelations;
    },
    onSuccess: () => this.invalidateAll(),
    onError: () => {
      this.snackBar.open('Failed to create transaction', 'Dismiss', { duration: 3000 });
    },
  });

  private updateMutation = this.mutation({
    mutationFn: async ({ id, updates }: { id: string; updates: TransactionUpdate }) => {
      const { data, error } = await this.supabase.client
        .from('transactions')
        .update(updates)
        .eq('id', id)
        .select(TRANSACTION_SELECT)
        .single();
      if (error) throw error;
      return data as TransactionWithRelations;
    },
    onSuccess: () => this.invalidateAll(),
    onError: () => {
      this.snackBar.open('Failed to update transaction', 'Dismiss', { duration: 3000 });
    },
  });

  private deleteMutation = this.mutation({
    mutationFn: async (id: string) => {
      const { error } = await this.supabase.client
        .from('transactions')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => this.invalidateAll(),
    onError: () => {
      this.snackBar.open('Failed to delete transaction', 'Dismiss', { duration: 3000 });
    },
  });

  private bulkDeleteMutation = this.mutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await this.supabase.client
        .from('transactions')
        .delete()
        .in('id', ids);
      if (error) throw error;
    },
    onSuccess: () => this.invalidateAll(),
    onError: () => {
      this.snackBar.open('Failed to delete transactions', 'Dismiss', { duration: 3000 });
    },
  });

  private bulkUpdateCategoryMutation = this.mutation({
    mutationFn: async ({ ids, categoryId }: { ids: string[]; categoryId: string }) => {
      const { error } = await this.supabase.client
        .from('transactions')
        .update({ category_id: categoryId })
        .in('id', ids);
      if (error) throw error;
    },
    onSuccess: () => this.invalidateAll(),
    onError: () => {
      this.snackBar.open('Failed to update categories', 'Dismiss', { duration: 3000 });
    },
  });

  async create(transaction: TransactionInsert): Promise<TransactionWithRelations | null> {
    try {
      return await this.createMutation.mutateAsync(transaction);
    } catch {
      return null;
    }
  }

  async update(id: string, updates: TransactionUpdate): Promise<TransactionWithRelations | null> {
    try {
      return await this.updateMutation.mutateAsync({ id, updates });
    } catch {
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.deleteMutation.mutateAsync(id);
      return true;
    } catch {
      return false;
    }
  }

  async bulkDelete(ids: string[]): Promise<boolean> {
    try {
      await this.bulkDeleteMutation.mutateAsync(ids);
      return true;
    } catch {
      return false;
    }
  }

  async bulkUpdateCategory(ids: string[], categoryId: string): Promise<boolean> {
    try {
      await this.bulkUpdateCategoryMutation.mutateAsync({ ids, categoryId });
      return true;
    } catch {
      return false;
    }
  }
}
