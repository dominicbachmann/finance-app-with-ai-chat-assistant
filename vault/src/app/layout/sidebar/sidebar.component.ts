import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatListModule, MatIconModule],
  template: `
    <div class="sidebar-brand">
      <mat-icon>account_balance_wallet</mat-icon>
      <span>Vault</span>
    </div>
    <mat-nav-list>
      @for (item of navItems; track item.route) {
        <a mat-list-item [routerLink]="item.route" routerLinkActive="active">
          <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
          <span matListItemTitle>{{ item.label }}</span>
        </a>
      }
    </mat-nav-list>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: var(--mat-sys-surface-container);
    }
    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 24px 16px;
      font-size: 20px;
      font-weight: 500;
    }
    .active {
      background: var(--mat-sys-secondary-container) !important;
      color: var(--mat-sys-on-secondary-container) !important;
    }
  `],
})
export class SidebarComponent {
  navItems = [
    { route: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { route: '/accounts', icon: 'account_balance', label: 'Accounts' },
    { route: '/transactions', icon: 'receipt_long', label: 'Transactions' },
    { route: '/budgets', icon: 'pie_chart', label: 'Budgets' },
    { route: '/recurring', icon: 'autorenew', label: 'Recurring' },
    { route: '/insights', icon: 'insights', label: 'Insights' },
  ];
}
