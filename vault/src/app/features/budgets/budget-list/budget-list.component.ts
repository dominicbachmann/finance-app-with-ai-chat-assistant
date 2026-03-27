import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CurrencyDisplayComponent } from '../../../shared/components/currency-display/currency-display.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { BudgetFormDialogComponent, BudgetFormDialogData } from '../budget-form-dialog/budget-form-dialog.component';
import { BudgetsService } from '../budgets.service';
import { BudgetWithProgress } from '../../../core/models';

@Component({
  selector: 'app-budget-list',
  standalone: true,
  imports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    CurrencyDisplayComponent,
    EmptyStateComponent,
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Budgets</h1>
        <button mat-fab extended color="primary" (click)="openNewBudgetDialog()">
          <mat-icon>add</mat-icon>
          New Budget
        </button>
      </div>

      @if (service.budgets().isLoading) {
        <div class="loading-message">Loading budgets...</div>
      } @else if ((service.budgets().data ?? []).length === 0) {
        <app-empty-state
          icon="savings"
          title="No budgets yet"
          message="Create a budget to track your spending by category."
        >
          <button mat-flat-button color="primary" style="margin-top: 16px;" (click)="openNewBudgetDialog()">
            Create Budget
          </button>
        </app-empty-state>
      } @else {
        <div class="budget-grid">
          @for (budget of service.budgets().data ?? []; track budget.id) {
            <mat-card class="budget-card" (click)="navigateToBudget(budget.id)">
              <mat-card-header>
                <mat-icon mat-card-avatar [style.color]="budget.category?.color">
                  {{ budget.category?.icon ?? 'category' }}
                </mat-icon>
                <mat-card-title>{{ budget.category?.name ?? 'Unknown' }}</mat-card-title>
                <mat-card-subtitle>{{ periodLabel(budget) }}</mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <div class="amounts-row">
                  <span class="spent-label">
                    <app-currency-display [amount]="budget.spent" [colorize]="false" />
                    <span class="separator"> / </span>
                    <app-currency-display [amount]="budget.amount" [colorize]="false" />
                  </span>
                </div>
                <mat-progress-bar
                  [value]="budget.percentage"
                  [color]="progressColor(budget)"
                  class="progress-bar"
                />
                <div class="remaining-row">
                  @if (budget.remaining < 0) {
                    <span class="over-budget">{{ overBudgetLabel(budget) }}</span>
                  } @else {
                    <span class="remaining">
                      <app-currency-display [amount]="budget.remaining" [colorize]="false" /> remaining
                    </span>
                  }
                </div>
              </mat-card-content>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }
    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
    }
    .page-header h1 {
      margin: 0;
    }
    .loading-message {
      padding: 48px;
      text-align: center;
      color: var(--mat-sys-on-surface-variant);
    }
    .budget-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 16px;
    }
    .budget-card {
      cursor: pointer;
      transition: box-shadow 0.2s;
    }
    .budget-card:hover {
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    .amounts-row {
      margin-bottom: 8px;
      font-size: 15px;
    }
    .separator {
      color: var(--mat-sys-on-surface-variant);
    }
    .progress-bar {
      border-radius: 4px;
      margin-bottom: 8px;
    }
    .remaining-row {
      font-size: 13px;
      color: var(--mat-sys-on-surface-variant);
    }
    .over-budget {
      color: var(--mat-sys-error);
      font-weight: 500;
    }
  `],
})
export class BudgetListComponent {
  service = inject(BudgetsService);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  navigateToBudget(id: string): void {
    this.router.navigate(['/budgets', id]);
  }

  periodLabel(budget: BudgetWithProgress): string {
    const labels: Record<string, string> = {
      weekly: 'Weekly',
      monthly: 'Monthly',
      yearly: 'Yearly',
    };
    return labels[budget.period] ?? budget.period;
  }

  overBudgetLabel(budget: BudgetWithProgress): string {
    return '$' + (-budget.remaining).toFixed(2) + ' over budget';
  }

  progressColor(budget: BudgetWithProgress): 'warn' | 'accent' | 'primary' {
    if (budget.percentage >= 100) return 'warn';
    if (budget.percentage >= 75) return 'accent';
    return 'primary';
  }

  openNewBudgetDialog(): void {
    const ref = this.dialog.open(BudgetFormDialogComponent, {
      data: {} satisfies BudgetFormDialogData,
      width: '480px',
    });

    ref.afterClosed().subscribe(async result => {
      if (result) {
        await this.service.create(result);
      }
    });
  }
}
