import { createTool } from '@hashbrownai/angular';
import { s } from '@hashbrownai/core';
import { AccountsService } from '../../accounts/accounts.service';
import { CategoriesService } from '../../budgets/categories.service';
import { TransactionsService } from '../../transactions/transactions.service';

function resolveAccountId(
  name: string | null | undefined,
  accountsService: AccountsService
): string | undefined {
  if (!name) return undefined;
  const lower = name.toLowerCase();
  return accountsService
    .activeAccounts()
    .find((a) => a.name.toLowerCase().includes(lower))?.id;
}

function resolveCategoryId(
  name: string | null | undefined,
  categoriesService: CategoriesService
): string | undefined {
  if (!name) return undefined;
  const lower = name.toLowerCase();
  return categoriesService
    .subcategories()
    .find((c) => c.name.toLowerCase().includes(lower))?.id;
}

function mapTransaction(t: {
  id: string;
  type: string;
  amount: number;
  description: string;
  date: string;
  account?: { name: string; color: string };
  category?: { name: string; icon: string; color: string } | null;
  transfer_to_account?: { name: string; color: string } | null;
}) {
  return {
    id: t.id,
    type: t.type,
    amount: t.amount,
    description: t.description,
    date: t.date,
    account: t.account?.name ?? null,
    category: t.category?.name ?? null,
    transferToAccount: t.transfer_to_account?.name ?? null,
  };
}

export function createTransactionTools(
  transactionsService: TransactionsService,
  accountsService: AccountsService,
  categoriesService: CategoriesService
) {
  const searchTransactions = createTool({
    name: 'search_transactions',
    description:
      'Search and filter transactions by account, category, type, keyword, or date range. Only call when the user explicitly asks to search or filter transactions.',
    schema: s.object('Filters for searching transactions', {
      accountName: s.anyOf([
        s.string('Account name to filter by (partial match)'),
        s.nullish(),
      ]),
      categoryName: s.anyOf([
        s.string('Category name to filter by (partial match)'),
        s.nullish(),
      ]),
      type: s.anyOf([
        s.enumeration('Transaction type', ['income', 'expense', 'transfer']),
        s.nullish(),
      ]),
      search: s.anyOf([
        s.string('Keyword to search in transaction description'),
        s.nullish(),
      ]),
      dateFrom: s.anyOf([
        s.string('Start date filter (YYYY-MM-DD)'),
        s.nullish(),
      ]),
      dateTo: s.anyOf([s.string('End date filter (YYYY-MM-DD)'), s.nullish()]),
      limit: s.anyOf([
        s.number('Maximum number of results to return (default 20)'),
        s.nullish(),
      ]),
    }),
    handler: async (
      input: {
        accountName?: string | null;
        categoryName?: string | null;
        type?: 'income' | 'expense' | 'transfer' | null;
        search?: string | null;
        dateFrom?: string | null;
        dateTo?: string | null;
        limit?: number | null;
      },
      _abortSignal: AbortSignal
    ) => {
      const accountId = resolveAccountId(input.accountName, accountsService);
      const categoryId = resolveCategoryId(
        input.categoryName,
        categoriesService
      );

      await transactionsService.loadTransactions({
        accountId,
        categoryId,
        type: input.type ?? undefined,
        search: input.search ?? undefined,
        dateFrom: input.dateFrom ?? undefined,
        dateTo: input.dateTo ?? undefined,
      });

      const limit = input.limit ?? 20;
      return (transactionsService.transactions().data ?? []).slice(0, limit).map(mapTransaction);
    },
  });

  const getRecentTransactions = createTool({
    name: 'get_recent_transactions',
    description: 'Get the most recent transactions. Only call when the user explicitly asks to see recent transactions.',
    schema: s.object('Options for getting recent transactions', {
      limit: s.anyOf([
        s.number('Number of recent transactions to return (default 10)'),
        s.nullish(),
      ]),
    }),
    handler: async (
      input: { limit?: number | null },
      _abortSignal: AbortSignal
    ) => {
      const transactions = await transactionsService.getRecent(
        input.limit ?? 10
      );
      return transactions.map(mapTransaction);
    },
  });

  const createTransaction = createTool({
    name: 'create_transaction',
    description: 'Create a new transaction. Only call when the user explicitly asks to add or create a transaction.',
    schema: s.object('Data for creating a new transaction', {
      type: s.enumeration('Transaction type', ['income', 'expense', 'transfer']),
      amount: s.number('Transaction amount (positive number)'),
      description: s.string('Transaction description or merchant name'),
      date: s.string('Transaction date (YYYY-MM-DD)'),
      accountName: s.string('Name of the account to use (partial match)'),
      categoryName: s.anyOf([
        s.string('Category name to assign (partial match)'),
        s.nullish(),
      ]),
      transferToAccountName: s.anyOf([
        s.string('Name of destination account for transfers (partial match)'),
        s.nullish(),
      ]),
    }),
    handler: async (
      input: {
        type: 'income' | 'expense' | 'transfer';
        amount: number;
        description: string;
        date: string;
        accountName: string;
        categoryName?: string | null;
        transferToAccountName?: string | null;
      },
      _abortSignal: AbortSignal
    ) => {
      const accountId = resolveAccountId(input.accountName, accountsService);
      if (!accountId) {
        throw new Error(`Account not found: ${input.accountName}`);
      }

      const categoryId = resolveCategoryId(
        input.categoryName,
        categoriesService
      );
      const transferToAccountId = resolveAccountId(
        input.transferToAccountName,
        accountsService
      );

      const created = await transactionsService.create({
        type: input.type,
        amount: input.amount,
        description: input.description,
        date: input.date,
        account_id: accountId,
        category_id: categoryId ?? null,
        transfer_to_account_id: transferToAccountId ?? null,
      });

      if (!created) {
        throw new Error('Failed to create transaction');
      }

      return mapTransaction(created);
    },
  });

  return [searchTransactions, getRecentTransactions, createTransaction];
}
