export type RecurringFrequency = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'yearly';

export interface RecurringTransaction {
  id: string;
  account_id: string;
  category_id: string | null;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  frequency: RecurringFrequency;
  next_due_date: string;
  end_date: string | null;
  is_active: boolean;
  auto_create: boolean;
  reminder_days: number;
  created_at: string;
  updated_at: string;
}

export interface RecurringWithRelations extends RecurringTransaction {
  account?: { name: string; color: string };
  category?: { name: string; icon: string; color: string } | null;
}

export type RecurringInsert = Pick<RecurringTransaction, 'account_id' | 'type' | 'amount' | 'description' | 'frequency' | 'next_due_date'> &
  Partial<Pick<RecurringTransaction, 'category_id' | 'end_date' | 'auto_create' | 'reminder_days'>>;

export type RecurringUpdate = Partial<RecurringInsert & Pick<RecurringTransaction, 'is_active'>>;
