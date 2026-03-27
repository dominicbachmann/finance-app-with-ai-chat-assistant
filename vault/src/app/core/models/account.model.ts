export type AccountType = 'checking' | 'savings' | 'credit_card' | 'cash' | 'investment';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  color: string;
  icon: string;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export type AccountInsert = Pick<Account, 'name' | 'type'> &
  Partial<Pick<Account, 'currency' | 'color' | 'icon'>>;

export type AccountUpdate = Partial<Pick<Account, 'name' | 'type' | 'currency' | 'color' | 'icon' | 'is_archived'>>;
