import { Router } from '@angular/router';
import { SupabaseService } from '../../../core/services/supabase.service';
import { AccountsService } from '../../accounts/accounts.service';
import { BudgetsService } from '../../budgets/budgets.service';
import { CategoriesService } from '../../budgets/categories.service';
import { InsightsService } from '../../insights/insights.service';
import { RecurringService } from '../../recurring/recurring.service';
import { TransactionsService } from '../../transactions/transactions.service';
import { createAccountTools } from './accounts.tools';
import { createBudgetTools } from './budgets.tools';
import { createInsightTools } from './insights.tools';
import { createNavigationTools } from './navigation.tools';
import { createQueryTools } from './query.tools';
import { createRecurringTools } from './recurring.tools';
import { createTransactionTools } from './transactions.tools';

export { createAccountTools } from './accounts.tools';
export { createBudgetTools } from './budgets.tools';
export { createInsightTools } from './insights.tools';
export { createNavigationTools } from './navigation.tools';
export { createQueryTools } from './query.tools';
export { createRecurringTools } from './recurring.tools';
export { createTransactionTools } from './transactions.tools';

export function createAllTools(
  accountsService: AccountsService,
  transactionsService: TransactionsService,
  budgetsService: BudgetsService,
  categoriesService: CategoriesService,
  recurringService: RecurringService,
  insightsService: InsightsService,
  router: Router,
  supabaseService: SupabaseService
) {
  return [
    ...createAccountTools(accountsService),
    ...createTransactionTools(transactionsService, accountsService, categoriesService),
    ...createBudgetTools(budgetsService),
    ...createRecurringTools(recurringService),
    ...createInsightTools(insightsService),
    ...createNavigationTools(router),
    ...createQueryTools(supabaseService),
  ];
}
