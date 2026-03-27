import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CurrencyDisplayComponent } from '../../../shared/components/currency-display/currency-display.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { RelativeDatePipe } from '../../../shared/pipes/relative-date.pipe';
import { BudgetsService } from '../budgets.service';
import { TransactionsService } from '../../transactions/transactions.service';
import { TransactionWithRelations } from '../../../core/models';

@Component({
  selector: 'app-budget-detail',
  standalone: true,
  imports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatListModule,
    MatProgressBarModule,
    CurrencyDisplayComponent,
    RelativeDatePipe,
  ],
  template: `
    <div class="page-container">
      <div class="back-row">
        <button mat-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
          Budgets
        </button>
      </div>

      @if (budget()) {
        <div class="budget-header">
          <mat-icon class="budget-icon" [style.color]="budget()!.category?.color">
            {{ budget()!.category?.icon ?? 'category' }}
          </mat-icon>
          <h1>{{ budget()!.category?.name ?? 'Budget' }} Budget</h1>
          <button mat-stroked-button color="warn" (click)="openRemoveDialog()">
            <mat-icon>delete</mat-icon>
            Remove
          </button>
        </div>

        <mat-card class="progress-card">
          <mat-card-content>
            <div class="progress-header">
              <span class="progress-label">Spending this {{ budget()!.period }}</span>
              <span class="progress-amounts">
                <app-currency-display [amount]="budget()!.spent" [colorize]="false" />
                &nbsp;/&nbsp;
                <app-currency-display [amount]="budget()!.amount" [colorize]="false" />
              </span>
            </div>
            <mat-progress-bar
              [value]="budget()!.percentage"
              [color]="progressColor()"
              class="progress-bar"
            />
            <div class="remaining-row">
              @if (budget()!.remaining < 0) {
                <span class="over-budget">
                  Over budget by <app-currency-display [amount]="-budget()!.remaining" [colorize]="false" />
                </span>
              } @else {
                <span>
                  <app-currency-display [amount]="budget()!.remaining" [colorize]="false" /> remaining
                </span>
              }
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="transactions-card">
          <mat-card-header>
            <mat-card-title>Transactions this period</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            @if (transactionsLoading()) {
              <div class="loading-message">Loading transactions...</div>
            } @else if (transactions().length === 0) {
              <div class="no-transactions">No transactions this period.</div>
            } @else {
              <mat-list>
                @for (tx of transactions(); track tx.id) {
                  <mat-list-item>
                    <span matListItemTitle>{{ tx.description }}</span>
                    <span matListItemLine>{{ tx.date | relativeDate }}</span>
                    <span matListItemMeta class="tx-amount">
                      <app-currency-display [amount]="-tx.amount" />
                    </span>
                  </mat-list-item>
                }
              </mat-list>
            }
          </mat-card-content>
        </mat-card>
      } @else if (service.budgets().isLoading) {
        <div class="loading-message">Loading budget...</div>
      } @else {
        <div class="loading-message">Budget not found.</div>
      }
    </div>
  `,
  styles: [`
    .page-container {
      padding: 24px;
      max-width: 800px;
      margin: 0 auto;
    }
    .back-row {
      margin-bottom: 16px;
    }
    .budget-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }
    .budget-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
    }
    .budget-header h1 {
      margin: 0;
      flex: 1;
    }
    .progress-card {
      margin-bottom: 24px;
    }
    .progress-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .progress-label {
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
      text-transform: capitalize;
    }
    .progress-amounts {
      font-size: 16px;
      font-weight: 500;
    }
    .progress-bar {
      border-radius: 4px;
      margin-bottom: 8px;
    }
    .remaining-row {
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
    }
    .over-budget {
      color: var(--mat-sys-error);
      font-weight: 500;
    }
    .transactions-card {
      margin-bottom: 24px;
    }
    .no-transactions {
      padding: 24px;
      text-align: center;
      color: var(--mat-sys-on-surface-variant);
    }
    .loading-message {
      padding: 48px;
      text-align: center;
      color: var(--mat-sys-on-surface-variant);
    }
    .tx-amount {
      font-weight: 500;
    }
  `],
})
export class BudgetDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private transactionsService = inject(TransactionsService);

  service = inject(BudgetsService);

  private budgetId = signal<string | null>(null);
  readonly budget = computed(() =>
    (this.service.budgets().data ?? []).find(b => b.id === this.budgetId()) ?? null
  );

  readonly transactions = signal<TransactionWithRelations[]>([]);
  readonly transactionsLoading = signal(false);

  readonly progressColor = computed((): 'warn' | 'accent' | 'primary' => {
    const b = this.budget();
    if (!b) return 'primary';
    if (b.percentage >= 100) return 'warn';
    if (b.percentage >= 75) return 'accent';
    return 'primary';
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.budgetId.set(id);
      this.loadTransactions();
    }
  }

  private async loadTransactions(): Promise<void> {
    const budget = this.budget();
    if (!budget) {
      // Wait for budgets to load then retry
      const id = this.budgetId();
      if (id) {
        await this.service.loadBudgets();
        const loaded = this.budget();
        if (loaded) {
          await this.fetchTransactions(loaded.category_id);
        }
      }
      return;
    }
    await this.fetchTransactions(budget.category_id);
  }

  private async fetchTransactions(categoryId: string): Promise<void> {
    this.transactionsLoading.set(true);

    const now = new Date();
    const dateFrom = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const dateTo = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

    await this.transactionsService.loadTransactions({
      categoryId,
      dateFrom,
      dateTo,
    });

    this.transactions.set(this.transactionsService.transactions().data ?? []);
    this.transactionsLoading.set(false);
  }

  goBack(): void {
    this.router.navigate(['/budgets']);
  }

  openRemoveDialog(): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Remove Budget',
        message: `Are you sure you want to remove the "${this.budget()?.category?.name ?? 'this'}" budget?`,
        confirmText: 'Remove',
        cancelText: 'Cancel',
      } satisfies ConfirmDialogData,
    });

    ref.afterClosed().subscribe(async confirmed => {
      if (confirmed && this.budget()) {
        await this.service.delete(this.budget()!.id);
        this.router.navigate(['/budgets']);
      }
    });
  }
}
