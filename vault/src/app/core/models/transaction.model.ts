export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Transaction {
  id: string;
  account_id: string;
  category_id: string | null;
  type: TransactionType;
  amount: number;
  description: string;
  date: string;
  notes: string | null;
  transfer_to_account_id: string | null;
  is_recurring: boolean;
  recurring_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface TransactionWithRelations extends Transaction {
  account?: { name: string; color: string };
  category?: { name: string; icon: string; color: string } | null;
  transfer_to_account?: { name: string; color: string } | null;
}

export type TransactionInsert = Pick<Transaction, 'account_id' | 'type' | 'amount' | 'description' | 'date'> &
  Partial<Pick<Transaction, 'category_id' | 'notes' | 'transfer_to_account_id'>>;

export type TransactionUpdate = Partial<TransactionInsert>;

export interface TransactionFilters {
  accountId?: string;
  categoryId?: string;
  type?: TransactionType;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}
