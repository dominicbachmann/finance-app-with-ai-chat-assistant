import { createTool } from '@hashbrownai/angular';
import { s } from '@hashbrownai/core';
import { InsightsService } from '../../insights/insights.service';

export function createInsightTools(insightsService: InsightsService) {
  const getSpendingByCategory = createTool({
    name: 'get_spending_by_category',
    description:
      'Get spending totals grouped by category for the current month. Only call when the user explicitly asks about spending or categories.',
    schema: s.object('GetSpendingByCategoryInput', {
      confirm: s.literal('yes' as const),
    }),
    handler: async (_args: { confirm: 'yes' }, _abortSignal: AbortSignal) => {
      return insightsService.ensureSpendingByCategory();
    },
  });

  const getMonthlyComparison = createTool({
    name: 'get_monthly_comparison',
    description:
      'Get a comparison of income vs expenses for the last 6 months. Only call when the user explicitly asks to compare months or see income vs expenses.',
    schema: s.object('GetMonthlyComparisonInput', {
      confirm: s.literal('yes' as const),
    }),
    handler: async (_args: { confirm: 'yes' }, _abortSignal: AbortSignal) => {
      return insightsService.ensureMonthlyComparison();
    },
  });

  const getTopMerchants = createTool({
    name: 'get_top_merchants',
    description: 'Get the top merchants by spending over the last 3 months. Only call when the user explicitly asks about top merchants or where they spend most.',
    schema: s.object('GetTopMerchantsInput', {
      confirm: s.literal('yes' as const),
    }),
    handler: async (_args: { confirm: 'yes' }, _abortSignal: AbortSignal) => {
      return insightsService.ensureTopMerchants();
    },
  });

  return [getSpendingByCategory, getMonthlyComparison, getTopMerchants];
}
