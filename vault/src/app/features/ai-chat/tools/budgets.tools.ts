import { createTool } from '@hashbrownai/angular';
import { s } from '@hashbrownai/core';
import { BudgetsService } from '../../budgets/budgets.service';

export function createBudgetTools(budgetsService: BudgetsService) {
  const getBudgetStatus = createTool({
    name: 'get_budget_status',
    description: 'Get the current spending status of all active budgets.',
    schema: s.object('GetBudgetStatusInput', {
      confirm: s.literal('yes' as const),
    }),
    handler: async (_args) => {
      const budgets = await budgetsService.ensureBudgets();
      return budgets.map((b) => ({
        categoryName: b.category?.name ?? null,
        spent: b.spent,
        limit: b.amount,
        remaining: b.remaining,
        percentage: b.percentage,
      }));
    },
  });

  return [getBudgetStatus];
}
