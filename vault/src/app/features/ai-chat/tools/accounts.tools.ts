import { createTool } from '@hashbrownai/angular';
import { s } from '@hashbrownai/core';
import { AccountsService } from '../../accounts/accounts.service';

export function createAccountTools(accountsService: AccountsService) {
  const getAccounts = createTool({
    name: 'get_accounts',
    description: 'Get all active accounts with their balances. Only call when the user explicitly asks about their accounts or balances.',
    schema: s.object('GetAccountsInput', {
      confirm: s.literal('yes' as const),
    }),
    handler: async (_args: { confirm: 'yes' }, _abortSignal: AbortSignal) => {
      const accounts = await accountsService.ensureAccounts();
      return accounts.filter(a => !a.is_archived).map((a) => ({
        name: a.name,
        type: a.type,
        balance: a.balance,
        currency: a.currency,
      }));
    },
  });

  const getNetWorth = createTool({
    name: 'get_net_worth',
    description: 'Get the total net worth and number of active accounts. Only call when the user explicitly asks about their net worth.',
    schema: s.object('GetNetWorthInput', {
      confirm: s.literal('yes' as const),
    }),
    handler: async (_args: { confirm: 'yes' }, _abortSignal: AbortSignal) => {
      const accounts = await accountsService.ensureAccounts();
      const active = accounts.filter(a => !a.is_archived);
      return {
        netWorth: active.reduce((sum, a) => sum + a.balance, 0),
        accountCount: active.length,
      };
    },
  });

  const getAccountByName = createTool({
    name: 'get_account_by_name',
    description: 'Find an account by name (partial, case-insensitive match). Only call when the user explicitly asks about a specific account.',
    schema: s.object('Input for get_account_by_name', {
      name: s.string('Account name or partial match to search for'),
    }),
    handler: async (input: { name: string }, _abortSignal: AbortSignal) => {
      const accounts = await accountsService.ensureAccounts();
      const lower = input.name.toLowerCase();
      return accounts
        .filter((a) => !a.is_archived && a.name.toLowerCase().includes(lower))
        .map((a) => ({
          name: a.name,
          type: a.type,
          balance: a.balance,
          currency: a.currency,
        }));
    },
  });

  return [getAccounts, getNetWorth, getAccountByName];
}
