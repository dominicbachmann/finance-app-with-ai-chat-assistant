import { Injectable, computed, inject } from '@angular/core';
import { injectQuery, injectMutation, injectQueryClient } from '@ngneat/query';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Account, AccountInsert, AccountUpdate } from '../../core/models';
import { SupabaseService } from '../../core/services/supabase.service';
import { queryKeys } from '../../core/query-keys';

@Injectable({ providedIn: 'root' })
export class AccountsService {
  private supabase = inject(SupabaseService);
  private snackBar = inject(MatSnackBar);
  private query = injectQuery();
  private mutation = injectMutation();
  private queryClient = injectQueryClient();

  private fetchAccounts = async () => {
    const { data, error } = await this.supabase.client
      .from('accounts')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data as Account[];
  };

  private accountsQuery = this.query({
    queryKey: queryKeys.accounts,
    queryFn: this.fetchAccounts,
    meta: { errorMessage: 'Failed to load accounts' },
  });

  readonly accounts = this.accountsQuery.result;
  readonly activeAccounts = computed(() => (this.accounts().data ?? []).filter(a => !a.is_archived));
  readonly totalBalance = computed(() => this.activeAccounts().reduce((sum, a) => sum + a.balance, 0));

  async ensureAccounts(): Promise<Account[]> {
    return this.queryClient.ensureQueryData({
      queryKey: queryKeys.accounts,
      queryFn: this.fetchAccounts,
    });
  }

  constructor() {
    this.supabase.client
      .channel('accounts-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'accounts' }, () => {
        this.queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
      })
      .subscribe();
  }

  async getById(id: string): Promise<Account | null> {
    try {
      return await this.queryClient.fetchQuery({
        queryKey: queryKeys.account(id),
        queryFn: async () => {
          const { data, error } = await this.supabase.client
            .from('accounts')
            .select('*')
            .eq('id', id)
            .single();
          if (error) throw error;
          return data as Account;
        },
      });
    } catch {
      this.snackBar.open('Failed to load account', 'Dismiss', { duration: 3000 });
      return null;
    }
  }

  private createMutation = this.mutation({
    mutationFn: async (account: AccountInsert) => {
      const { data, error } = await this.supabase.client
        .from('accounts')
        .insert(account)
        .select()
        .single();
      if (error) throw error;
      return data as Account;
    },
    onSuccess: () => {
      this.queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
    },
    onError: () => {
      this.snackBar.open('Failed to create account', 'Dismiss', { duration: 3000 });
    },
  });

  private updateMutation = this.mutation({
    mutationFn: async ({ id, updates }: { id: string; updates: AccountUpdate }) => {
      const { data, error } = await this.supabase.client
        .from('accounts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Account;
    },
    onSuccess: () => {
      this.queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
    },
    onError: () => {
      this.snackBar.open('Failed to update account', 'Dismiss', { duration: 3000 });
    },
  });

  private archiveMutation = this.mutation({
    mutationFn: async (id: string) => {
      const { error } = await this.supabase.client
        .from('accounts')
        .update({ is_archived: true })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      this.queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
    },
    onError: () => {
      this.snackBar.open('Failed to archive account', 'Dismiss', { duration: 3000 });
    },
  });

  async create(account: AccountInsert): Promise<Account | null> {
    try {
      return await this.createMutation.mutateAsync(account);
    } catch {
      return null;
    }
  }

  async update(id: string, updates: AccountUpdate): Promise<Account | null> {
    try {
      return await this.updateMutation.mutateAsync({ id, updates });
    } catch {
      return null;
    }
  }

  async archive(id: string): Promise<void> {
    try {
      await this.archiveMutation.mutateAsync(id);
    } catch {
      // error handled in onError
    }
  }
}
