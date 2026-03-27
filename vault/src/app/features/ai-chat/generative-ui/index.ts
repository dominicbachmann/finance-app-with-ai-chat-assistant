import { exposeComponent } from '@hashbrownai/angular';
import { s } from '@hashbrownai/core';

import { ChatAccountCardComponent } from './chat-account-card.component';
import { ChatAccountSummaryComponent } from './chat-account-summary.component';
import { ChatTransactionTableComponent } from './chat-transaction-table.component';
import { ChatBudgetProgressComponent } from './chat-budget-progress.component';
import { ChatSpendingChartComponent } from './chat-spending-chart.component';
import { ChatBillListComponent } from './chat-bill-list.component';
import { ChatQuickActionsComponent } from './chat-quick-actions.component';
import { ChatTextMessageComponent } from './chat-text-message.component';

export { ChatAccountCardComponent } from './chat-account-card.component';
export { ChatAccountSummaryComponent } from './chat-account-summary.component';
export { ChatTransactionTableComponent } from './chat-transaction-table.component';
export { ChatBudgetProgressComponent } from './chat-budget-progress.component';
export { ChatSpendingChartComponent } from './chat-spending-chart.component';
export { ChatBillListComponent } from './chat-bill-list.component';
export { ChatQuickActionsComponent } from './chat-quick-actions.component';
export { ChatTextMessageComponent } from './chat-text-message.component';

const accountSchema = s.object('an account entry', {
  name: s.string('account name'),
  type: s.string('account type like checking, savings, credit_card'),
  balance: s.number('current account balance in USD'),
  color: s.string('hex color for the account'),
  icon: s.string('material icon name'),
});

const transactionSchema = s.object('a transaction row', {
  description: s.string('transaction description'),
  amount: s.number('transaction amount in USD (always positive)'),
  type: s.string('transaction type: income or expense'),
  date: s.string('transaction date as ISO string'),
  accountName: s.string('name of the account'),
  categoryName: s.string('optional category name'),
});

const budgetSchema = s.object('a budget progress item', {
  categoryName: s.string('budget category name'),
  categoryIcon: s.string('optional material icon name for the category'),
  categoryColor: s.string('optional hex color for the category'),
  spent: s.number('amount spent so far in USD'),
  limit: s.number('budget limit in USD'),
  remaining: s.number('remaining amount in USD (negative if over budget)'),
  percentage: s.number('percentage of budget used (0-100+)'),
});

const billSchema = s.object('a bill item', {
  description: s.string('bill name or description'),
  amount: s.number('bill amount in USD'),
  nextDueDate: s.string('next due date as ISO string'),
  frequency: s.string('billing frequency like monthly, weekly, annually'),
});

const quickActionSchema = s.object('a quick action button', {
  label: s.string('button label text'),
  icon: s.string('optional material icon name'),
});

const chartTypeSchema = s.enumeration('chart type', ['bar', 'doughnut']);

export type AppChartType = s.Infer<typeof chartTypeSchema>;

export function getExposedComponents() {
  return [
    exposeComponent(ChatTextMessageComponent, {
      description: 'A plain text message. Use this for all conversational responses, greetings, explanations, and any reply that does not need a data visualization. Supports markdown formatting (bold, italic, lists, links).',
      input: {
        text: s.streaming.string('The message text, supports markdown formatting'),
      },
    }),

    exposeComponent(ChatAccountCardComponent, {
      description: 'Shows a single account with its name, type, balance, and icon. Only render when the user explicitly asks about a specific account.',
      input: {
        name: s.string('account name'),
        type: s.string('account type like checking, savings, credit_card'),
        balance: s.number('current account balance in USD'),
        color: s.string('hex color for the account'),
        icon: s.string('material icon name'),
      },
    }),

    exposeComponent(ChatAccountSummaryComponent, {
      description: 'Shows a net worth summary header followed by a compact list of multiple accounts. Only render when the user explicitly asks about their accounts or net worth.',
      input: {
        netWorth: s.number('total net worth in USD'),
        accounts: s.array('list of accounts', accountSchema),
      },
    }),

    exposeComponent(ChatTransactionTableComponent, {
      description: 'Shows a compact table of recent transactions. Only render when the user explicitly asks about transactions.',
      input: {
        transactions: s.array('list of transactions', transactionSchema),
      },
    }),

    exposeComponent(ChatBudgetProgressComponent, {
      description: 'Shows budget progress bars for one or more categories. Only render when the user explicitly asks about budgets.',
      input: {
        budgets: s.array('list of budget items', budgetSchema),
      },
    }),

    exposeComponent(ChatSpendingChartComponent, {
      description: 'Shows a doughnut or bar chart for spending data. Only render when the user explicitly asks about spending breakdowns or trends.',
      input: {
        chartType: chartTypeSchema,
        labels: s.array('chart labels', s.string('a chart label')),
        data: s.array('chart data values', s.number('a data value')),
        colors: s.array('hex colors for data points', s.string('a hex color string')),
        title: s.string('optional chart title'),
      },
    }),

    exposeComponent(ChatBillListComponent, {
      description: 'Shows a list of upcoming or recurring bills. Only render when the user explicitly asks about bills or recurring payments.',
      input: {
        bills: s.array('list of bills', billSchema),
      },
    }),

    exposeComponent(ChatQuickActionsComponent, {
      description: 'Shows a row of small clickable action buttons. Only render after a data response to offer follow-up options. Never render for casual messages.',
      input: {
        actions: s.array('list of quick actions', quickActionSchema),
      },
    }),
  ];
}
