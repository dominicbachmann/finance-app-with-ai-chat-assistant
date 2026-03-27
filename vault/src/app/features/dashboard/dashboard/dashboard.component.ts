import { Component, inject, signal, effect } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatRippleModule } from '@angular/material/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { DashboardService } from '../dashboard.service';
import { CurrencyDisplayComponent } from '../../../shared/components/currency-display/currency-display.component';
import { RelativeDatePipe } from '../../../shared/pipes/relative-date.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatProgressBarModule,
    MatRippleModule,
    BaseChartDirective,
    CurrencyDisplayComponent,
    RelativeDatePipe,
  ],
  template: `
    <div class="dashboard-container">
      <h1>Dashboard</h1>

      <!-- Net Worth Card -->
      <mat-card class="net-worth-card">
        <mat-card-content>
          <p class="net-worth-label">Net Worth</p>
          <p class="net-worth-amount">
            <app-currency-display [amount]="dashboardService.netWorth()" [colorize]="false" />
          </p>
        </mat-card-content>
      </mat-card>

      <!-- Accounts Section -->
      <div class="section-header">
        <h2>Accounts</h2>
        <a mat-button routerLink="/accounts">View All</a>
      </div>
      <div class="accounts-scroll">
        @for (account of dashboardService.accountsService.activeAccounts(); track account.id) {
          <mat-card class="account-mini-card" [style.border-left-color]="account.color">
            <mat-card-content>
              <mat-icon [style.color]="account.color">{{ account.icon }}</mat-icon>
              <p class="account-name">{{ account.name }}</p>
              <p class="account-balance">
                <app-currency-display [amount]="account.balance" />
              </p>
            </mat-card-content>
          </mat-card>
        }
        @if (dashboardService.accountsService.activeAccounts().length === 0) {
          <p class="no-data">No accounts yet.</p>
        }
      </div>

      <!-- Two-column layout -->
      <div class="two-col-layout">
        <!-- Recent Transactions -->
        <mat-card class="transactions-card">
          <mat-card-header>
            <mat-card-title>Recent Transactions</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <mat-list>
              @for (tx of dashboardService.recentTransactions().data ?? []; track tx.id) {
                <mat-list-item>
                  <mat-icon matListItemIcon [style.color]="tx.category?.color ?? '#9e9e9e'">
                    {{ tx.category?.icon ?? 'receipt' }}
                  </mat-icon>
                  <span matListItemTitle>{{ tx.description }}</span>
                  <span matListItemLine class="tx-meta">
                    {{ tx.date | relativeDate }} &middot; {{ tx.account?.name ?? 'Unknown' }}
                  </span>
                  <span matListItemMeta>
                    <app-currency-display [amount]="tx.type === 'expense' ? -tx.amount : tx.amount" />
                  </span>
                </mat-list-item>
              }
              @if ((dashboardService.recentTransactions().data ?? []).length === 0) {
                <p class="no-data">No transactions yet.</p>
              }
            </mat-list>
          </mat-card-content>
        </mat-card>

        <!-- Right column -->
        <div class="right-col">
          <!-- Budget Health -->
          <mat-card class="budgets-card">
            <mat-card-header>
              <mat-card-title>Budget Health</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              @for (budget of dashboardService.topBudgets(); track budget.id) {
                <div class="budget-item">
                  <div class="budget-header">
                    <div class="budget-name">
                      <mat-icon [style.color]="budget.category?.color ?? '#9e9e9e'">
                        {{ budget.category?.icon ?? 'category' }}
                      </mat-icon>
                      <span>{{ budget.category?.name ?? 'Budget' }}</span>
                    </div>
                    <span class="budget-amounts">
                      {{ '$' + (+budget.spent).toFixed(0) }} / {{ '$' + (+budget.amount).toFixed(0) }}
                    </span>
                  </div>
                  <mat-progress-bar
                    [value]="budget.percentage"
                    [color]="budget.percentage >= 90 ? 'warn' : budget.percentage >= 70 ? 'accent' : 'primary'"
                  />
                </div>
              }
              @if (dashboardService.topBudgets().length === 0) {
                <p class="no-data">No budgets yet.</p>
              }
            </mat-card-content>
          </mat-card>

          <!-- Upcoming Bills -->
          <mat-card class="bills-card">
            <mat-card-header>
              <mat-card-title>Upcoming Bills</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <mat-list>
                @for (bill of dashboardService.upcomingBills(); track bill.id) {
                  <mat-list-item>
                    <mat-icon matListItemIcon>event</mat-icon>
                    <span matListItemTitle>{{ bill.description }}</span>
                    <span matListItemLine>{{ bill.next_due_date | relativeDate }}</span>
                    <span matListItemMeta>
                      <app-currency-display [amount]="-bill.amount" />
                    </span>
                  </mat-list-item>
                }
                @if (dashboardService.upcomingBills().length === 0) {
                  <p class="no-data">No upcoming bills.</p>
                }
              </mat-list>
            </mat-card-content>
          </mat-card>
        </div>
      </div>

      <!-- Spending Trend Chart -->
      <mat-card class="chart-card">
        <mat-card-header>
          <mat-card-title>Spending Trend</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="chart-wrapper">
            <canvas
              baseChart
              [type]="'line'"
              [data]="chartData()"
              [options]="chartOptions"
            ></canvas>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    h1 {
      font-size: 2rem;
      font-weight: 600;
      margin-bottom: 24px;
      color: var(--mat-sys-on-surface);
    }

    h2 {
      font-size: 1.25rem;
      font-weight: 500;
      margin: 0;
      color: var(--mat-sys-on-surface);
    }

    /* Net Worth Card */
    .net-worth-card {
      text-align: center;
      margin-bottom: 32px;
    }

    .net-worth-label {
      font-size: 0.875rem;
      color: var(--mat-sys-on-surface-variant);
      margin: 0 0 8px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .net-worth-amount {
      font-size: 2.5rem;
      font-weight: 700;
      margin: 0;
      color: var(--mat-sys-on-surface);
    }

    /* Accounts Section */
    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }

    .accounts-scroll {
      display: flex;
      gap: 12px;
      overflow-x: auto;
      padding-bottom: 8px;
      margin-bottom: 32px;
    }

    .account-mini-card {
      min-width: 160px;
      flex-shrink: 0;
      border-left: 4px solid;
      cursor: pointer;
    }

    .account-mini-card mat-card-content {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      padding: 16px;
    }

    .account-name {
      margin: 0;
      font-weight: 500;
      font-size: 0.875rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 120px;
    }

    .account-balance {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
    }

    /* Two-column layout */
    .two-col-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 32px;
    }

    @media (max-width: 768px) {
      .two-col-layout {
        grid-template-columns: 1fr;
      }
    }

    .transactions-card, .budgets-card, .bills-card {
      height: fit-content;
    }

    .right-col {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .tx-meta {
      font-size: 0.75rem;
      color: var(--mat-sys-on-surface-variant);
    }

    /* Budget items */
    .budget-item {
      margin-bottom: 16px;
    }

    .budget-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    .budget-name {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 500;
    }

    .budget-amounts {
      font-size: 0.8rem;
      color: var(--mat-sys-on-surface-variant);
    }

    .budget-item mat-progress-bar {
      border-radius: 4px;
    }

    /* Chart */
    .chart-card {
      margin-bottom: 32px;
    }

    .chart-wrapper {
      position: relative;
      height: 280px;
    }

    /* No data */
    .no-data {
      color: var(--mat-sys-on-surface-variant);
      font-style: italic;
      padding: 16px 0;
      margin: 0;
    }
  `],
})
export class DashboardComponent {
  readonly dashboardService = inject(DashboardService);

  chartData = signal<ChartConfiguration<'line'>['data']>({
    labels: [],
    datasets: [],
  });

  readonly chartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          callback: (value) => `$${value}`,
        },
      },
      x: {
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
      },
    },
    elements: {
      line: {
        tension: 0.3,
      },
    },
  };

  constructor() {
    effect(() => {
      const spending = this.dashboardService.monthlySpending().data ?? [];
      if (spending.length === 0) return;

      this.chartData.set({
        labels: spending.map(s => s.month),
        datasets: [
          {
            data: spending.map(s => s.total),
            label: 'Spending',
            borderColor: '#7c3aed',
            backgroundColor: 'rgba(124, 58, 237, 0.1)',
            fill: true,
            pointBackgroundColor: '#7c3aed',
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: '#7c3aed',
          },
        ],
      });
    });
  }
}
