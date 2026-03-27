import { createTool } from '@hashbrownai/angular';
import { s } from '@hashbrownai/core';
import { RecurringService } from '../../recurring/recurring.service';

export function createRecurringTools(recurringService: RecurringService) {
  const getUpcomingBills = createTool({
    name: 'get_upcoming_bills',
    description: 'Get recurring bills and expenses due in the next 30 days. Only call when the user explicitly asks about upcoming bills or recurring expenses.',
    schema: s.object('GetUpcomingBillsInput', {
      confirm: s.literal('yes' as const),
    }),
    handler: async (_args: { confirm: 'yes' }, _abortSignal: AbortSignal) => {
      const all = await recurringService.ensureRecurring();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const in30Days = new Date(today);
      in30Days.setDate(in30Days.getDate() + 30);

      return all
        .filter(r => r.is_active && r.type === 'expense' && new Date(r.next_due_date) <= in30Days)
        .sort((a, b) => a.next_due_date.localeCompare(b.next_due_date))
        .map((r) => ({
          id: r.id,
          description: r.description,
          amount: r.amount,
          frequency: r.frequency,
          nextDueDate: r.next_due_date,
          account: r.account?.name ?? null,
          category: r.category?.name ?? null,
        }));
    },
  });

  const getOverdueItems = createTool({
    name: 'get_overdue_items',
    description: 'Get recurring transactions that are past their due date. Only call when the user explicitly asks about overdue bills or payments.',
    schema: s.object('GetOverdueItemsInput', {
      confirm: s.literal('yes' as const),
    }),
    handler: async (_args: { confirm: 'yes' }, _abortSignal: AbortSignal) => {
      const all = await recurringService.ensureRecurring();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString().split('T')[0];

      return all
        .filter(r => r.is_active && r.next_due_date < todayStr)
        .map((r) => ({
          id: r.id,
          description: r.description,
          amount: r.amount,
          frequency: r.frequency,
          nextDueDate: r.next_due_date,
          account: r.account?.name ?? null,
          category: r.category?.name ?? null,
        }));
    },
  });

  return [getUpcomingBills, getOverdueItems];
}
