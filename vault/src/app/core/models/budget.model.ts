export type BudgetPeriod = 'monthly' | 'weekly' | 'yearly';

export interface Budget {
  id: string;
  category_id: string;
  amount: number;
  period: BudgetPeriod;
  start_date: string;
  is_active: boolean;
  created_at: string;
}

export interface BudgetWithProgress extends Budget {
  category?: { name: string; icon: string; color: string };
  spent: number;
  remaining: number;
  percentage: number;
}

export type BudgetInsert = Pick<Budget, 'category_id' | 'amount'> &
  Partial<Pick<Budget, 'period' | 'start_date'>>;

export type BudgetUpdate = Partial<Pick<Budget, 'amount' | 'period' | 'is_active'>>;
