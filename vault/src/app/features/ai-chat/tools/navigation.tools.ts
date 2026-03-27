import { createTool } from '@hashbrownai/angular';
import { s } from '@hashbrownai/core';
import { Router } from '@angular/router';

const PAGE_ROUTES: Record<string, string[]> = {
  dashboard: ['/dashboard'],
  accounts: ['/accounts'],
  transactions: ['/transactions'],
  budgets: ['/budgets'],
  recurring: ['/recurring'],
  insights: ['/insights'],
};

export function createNavigationTools(router: Router) {
  const navigateToPage = createTool({
    name: 'navigate_to_page',
    description: 'Navigate to a page in the app. Only call when the user explicitly asks to go to or open a specific page.',
    schema: s.object('Input for navigate_to_page', {
      page: s.string(
        'Page name to navigate to: dashboard, accounts, transactions, budgets, recurring, insights'
      ),
    }),
    handler: async (input: { page: string }, _abortSignal: AbortSignal) => {
      const route = PAGE_ROUTES[input.page.toLowerCase()];
      if (route) {
        await router.navigate(route);
      }
      return { navigated: !!route, page: input.page };
    },
  });

  return [navigateToPage];
}
