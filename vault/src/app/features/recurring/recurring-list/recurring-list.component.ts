import { Component, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CurrencyDisplayComponent } from '../../../shared/components/currency-display/currency-display.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { RecurringService } from '../recurring.service';
import {
  RecurringFormDialogComponent,
  RecurringFormDialogData,
} from '../recurring-form-dialog/recurring-form-dialog.component';
import { UpcomingBillsComponent } from '../upcoming-bills/upcoming-bills.component';
import { RecurringWithRelations } from '../../../core/models';

@Component({
  selector: 'app-recurring-list',
  standalone: true,
  imports: [
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    CurrencyDisplayComponent,
    EmptyStateComponent,
    UpcomingBillsComponent,
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Recurring Transactions</h1>
        <div class="header-actions">
          @if (recurringService.overdueItems().length > 0) {
            <button mat-flat-button color="accent" (click)="generateDue()">
              <mat-icon>autorenew</mat-icon>
              Generate {{ recurringService.overdueItems().length }} Due
            </button>
          }
          <button mat-fab extended color="primary" (click)="openNewDialog()">
            <mat-icon>add</mat-icon>
            New Rule
          </button>
        </div>
      </div>

      <app-upcoming-bills />

      <h2>Active Rules</h2>

      @if (recurringService.recurringTransactions().isLoading) {
        <div class="loading-state">
          <p>Loading recurring transactions...</p>
        </div>
      } @else if ((recurringService.recurringTransactions().data ?? []).length === 0) {
        <app-empty-state
          icon="event_repeat"
          title="No recurring rules yet"
          message="Set up recurring rules to track bills, subscriptions, and income automatically."
        >
          <button mat-flat-button color="primary" (click)="openNewDialog()" style="margin-top: 16px">
            <mat-icon>add</mat-icon>
            New Rule
          </button>
        </app-empty-state>
      } @else {
        <div class="rules-grid">
          @for (item of recurringService.recurringTransactions().data ?? []; track item.id) {
            <mat-card [class.overdue]="isOverdue(item)">
              <mat-card-content>
                <div class="rule-header">
                  <div class="rule-info">
                    <div class="rule-title-row">
                      <mat-icon class="category-icon" [style.color]="item.category?.color">
                        {{ item.category?.icon ?? 'event_repeat' }}
                      </mat-icon>
                      <div>
                        <div class="rule-description">{{ item.description }}</div>
                        <div class="rule-meta">{{ item.account?.name }} &middot; {{ item.frequency }}</div>
                      </div>
                    </div>
                  </div>
                  <div class="rule-right">
                    <app-currency-display
                      [amount]="item.type === 'expense' ? -item.amount : item.amount"
                      [colorize]="true"
                    />
                    <button mat-icon-button color="warn" (click)="deactivate(item)" aria-label="Delete rule">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>
                </div>

                <div class="rule-chips">
                  <mat-chip-set>
                    <mat-chip>
                      <mat-icon matChipAvatar>calendar_today</mat-icon>
                      Next: {{ item.next_due_date | date:'mediumDate' }}
                    </mat-chip>
                    @if (item.auto_create) {
                      <mat-chip>
                        <mat-icon matChipAvatar>autorenew</mat-icon>
                        Auto
                      </mat-chip>
                    }
                    @if (isOverdue(item)) {
                      <mat-chip class="overdue-chip">
                        <mat-icon matChipAvatar>warning</mat-icon>
                        Overdue
                      </mat-chip>
                    }
                  </mat-chip-set>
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
    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    h2 {
      margin: 0 0 16px;
    }
    .rules-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
      gap: 16px;
    }
    mat-card.overdue {
      border-left: 4px solid var(--mat-sys-error, #ba1a1a);
    }
    .rule-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
    }
    .rule-info {
      flex: 1;
    }
    .rule-title-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .category-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
    }
    .rule-description {
      font-weight: 500;
      font-size: 16px;
    }
    .rule-meta {
      font-size: 13px;
      opacity: 0.65;
      margin-top: 2px;
      text-transform: capitalize;
    }
    .rule-right {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .rule-chips {
      margin-top: 8px;
    }
    .overdue-chip {
      --mdc-chip-label-text-color: var(--mat-sys-error, #ba1a1a);
      --mdc-chip-elevated-container-color: var(--mat-sys-error-container, rgba(186, 26, 26, 0.12));
    }
    .loading-state {
      text-align: center;
      padding: 48px;
      opacity: 0.6;
    }
  `],
})
export class RecurringListComponent implements OnInit {
  private dialog = inject(MatDialog);
  recurringService = inject(RecurringService);

  ngOnInit(): void {
    this.recurringService.generateDueTransactions();
  }

  isOverdue(item: RecurringWithRelations): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().split('T')[0];
    return item.next_due_date < todayStr;
  }

  openNewDialog(): void {
    const dialogRef = this.dialog.open<RecurringFormDialogComponent, RecurringFormDialogData>(
      RecurringFormDialogComponent,
      { data: {} }
    );

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.recurringService.create(result);
      }
    });
  }

  async generateDue(): Promise<void> {
    await this.recurringService.generateDueTransactions();
  }

  async deactivate(item: RecurringWithRelations): Promise<void> {
    const dialogRef = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        data: {
          title: 'Delete Recurring Rule',
          message: `Are you sure you want to delete the recurring rule for "${item.description}"? This will not delete existing transactions.`,
          confirmText: 'Delete',
          cancelText: 'Cancel',
        },
      }
    );

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.recurringService.deactivate(item.id);
      }
    });
  }
}
