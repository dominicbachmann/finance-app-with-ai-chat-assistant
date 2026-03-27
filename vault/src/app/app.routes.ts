import { Routes } from '@angular/router';
import { ShellComponent } from './layout/shell/shell.component';

export const routes: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard/dashboard.component').then(m => m.DashboardComponent),
      },
      {
        path: 'accounts',
        loadComponent: () => import('./features/accounts/account-list/account-list.component').then(m => m.AccountListComponent),
      },
      {
        path: 'accounts/:id',
        loadComponent: () => import('./features/accounts/account-detail/account-detail.component').then(m => m.AccountDetailComponent),
      },
      {
        path: 'transactions',
        loadComponent: () => import('./features/transactions/transaction-list/transaction-list.component').then(m => m.TransactionListComponent),
      },
      {
        path: 'budgets',
        loadComponent: () => import('./features/budgets/budget-list/budget-list.component').then(m => m.BudgetListComponent),
      },
      {
        path: 'budgets/:id',
        loadComponent: () => import('./features/budgets/budget-detail/budget-detail.component').then(m => m.BudgetDetailComponent),
      },
      {
        path: 'recurring',
        loadComponent: () => import('./features/recurring/recurring-list/recurring-list.component').then(m => m.RecurringListComponent),
      },
      {
        path: 'insights',
        loadComponent: () => import('./features/insights/insights/insights.component').then(m => m.InsightsComponent),
      },
    ],
  },
];
