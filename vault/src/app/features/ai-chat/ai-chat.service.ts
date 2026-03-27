import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { uiChatResource } from '@hashbrownai/angular';
import { AccountsService } from '../accounts/accounts.service';
import { TransactionsService } from '../transactions/transactions.service';
import { BudgetsService } from '../budgets/budgets.service';
import { CategoriesService } from '../budgets/categories.service';
import { RecurringService } from '../recurring/recurring.service';
import { InsightsService } from '../insights/insights.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { createAllTools } from './tools';
import { getExposedComponents } from './generative-ui';
import { buildSystemPrompt } from './system-prompt/build-system-prompt';

@Injectable({ providedIn: 'root' })
export class AiChatService {
  private accountsService = inject(AccountsService);
  private transactionsService = inject(TransactionsService);
  private budgetsService = inject(BudgetsService);
  private categoriesService = inject(CategoriesService);
  private recurringService = inject(RecurringService);
  private insightsService = inject(InsightsService);
  private router = inject(Router);
  private supabaseService = inject(SupabaseService);

  private tools = createAllTools(
    this.accountsService,
    this.transactionsService,
    this.budgetsService,
    this.categoriesService,
    this.recurringService,
    this.insightsService,
    this.router,
    this.supabaseService,
  );

  private components = getExposedComponents();

  readonly chatResource = uiChatResource({
    model: 'claude-sonnet-4-6',
    system: buildSystemPrompt(),
    tools: this.tools,
    components: this.components,
  });

  readonly isOpen = signal(false);

  toggle() {
    this.isOpen.update(v => !v);
  }

  open() {
    this.isOpen.set(true);
  }

  close() {
    this.isOpen.set(false);
  }

  sendMessage(text: string) {
    this.chatResource.sendMessage({ role: 'user', content: text });
  }

  stop() {
    this.chatResource.stop(false);
  }
}
