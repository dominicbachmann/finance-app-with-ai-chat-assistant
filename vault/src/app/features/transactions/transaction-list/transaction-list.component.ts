import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectionModel } from '@angular/cdk/collections';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { CurrencyDisplayComponent } from '../../../shared/components/currency-display/currency-display.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { RelativeDatePipe } from '../../../shared/pipes/relative-date.pipe';
import { TransactionsService } from '../transactions.service';
import { TransactionFormDialogComponent, TransactionFormDialogData } from '../transaction-form-dialog/transaction-form-dialog.component';
import { AccountsService } from '../../accounts/accounts.service';
import { TransactionWithRelations, TransactionType } from '../../../core/models';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatSelectModule,
    MatTableModule,
    CurrencyDisplayComponent,
    EmptyStateComponent,
    RelativeDatePipe,
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Transactions</h1>
        <button mat-fab extended color="primary" (click)="openNewTransactionDialog()">
          <mat-icon>add</mat-icon>
          New Transaction
        </button>
      </div>

      <!-- Filters row -->
      <div class="filters-row">
        <mat-form-field appearance="outline" class="search-field">
          <mat-icon matPrefix>search</mat-icon>
          <mat-label>Search</mat-label>
          <input matInput [(ngModel)]="searchQuery" (ngModelChange)="applyFilters()" placeholder="Search transactions..." />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Account</mat-label>
          <mat-select [(ngModel)]="selectedAccountId" (ngModelChange)="applyFilters()">
            <mat-option value="">All Accounts</mat-option>
            @for (account of accountsService.activeAccounts(); track account.id) {
              <mat-option [value]="account.id">{{ account.name }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Type</mat-label>
          <mat-select [(ngModel)]="selectedType" (ngModelChange)="applyFilters()">
            <mat-option value="">All</mat-option>
            <mat-option value="income">Income</mat-option>
            <mat-option value="expense">Expense</mat-option>
            <mat-option value="transfer">Transfer</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <!-- Bulk actions bar -->
      @if (selection.hasValue()) {
        <div class="bulk-actions-bar">
          <span>{{ selection.selected.length }} selected</span>
          <button mat-flat-button color="warn" (click)="bulkDelete()">
            <mat-icon>delete</mat-icon>
            Delete
          </button>
        </div>
      }

      <!-- Content -->
      @if (transactionsService.transactions().isLoading) {
        <div class="loading-state">Loading transactions...</div>
      } @else if ((transactionsService.transactions().data ?? []).length === 0) {
        <app-empty-state
          icon="receipt_long"
          title="No transactions found"
          message="Add your first transaction or adjust your filters."
        >
          <button mat-flat-button color="primary" style="margin-top: 16px;" (click)="openNewTransactionDialog()">
            Add Transaction
          </button>
        </app-empty-state>
      } @else {
        <div class="table-container">
          <table mat-table [dataSource]="transactionsService.transactions().data ?? []">

            <!-- Select Column -->
            <ng-container matColumnDef="select">
              <th mat-header-cell *matHeaderCellDef>
                <mat-checkbox
                  (change)="toggleAllRows()"
                  [checked]="isAllSelected()"
                  [indeterminate]="selection.hasValue() && !isAllSelected()"
                />
              </th>
              <td mat-cell *matCellDef="let row">
                <mat-checkbox
                  (click)="$event.stopPropagation()"
                  (change)="selection.toggle(row)"
                  [checked]="selection.isSelected(row)"
                />
              </td>
            </ng-container>

            <!-- Date Column -->
            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef>Date</th>
              <td mat-cell *matCellDef="let tx">{{ tx.date | relativeDate }}</td>
            </ng-container>

            <!-- Description Column -->
            <ng-container matColumnDef="description">
              <th mat-header-cell *matHeaderCellDef>Description</th>
              <td mat-cell *matCellDef="let tx">
                <div class="description-cell">
                  <span class="description-text">{{ tx.description }}</span>
                  @if (tx.category) {
                    <mat-chip-set>
                      <mat-chip class="category-chip" [style.background-color]="tx.category.color + '33'">
                        <mat-icon class="chip-icon" [style.color]="tx.category.color">{{ tx.category.icon }}</mat-icon>
                        {{ tx.category.name }}
                      </mat-chip>
                    </mat-chip-set>
                  }
                </div>
              </td>
            </ng-container>

            <!-- Account Column -->
            <ng-container matColumnDef="account">
              <th mat-header-cell *matHeaderCellDef>Account</th>
              <td mat-cell *matCellDef="let tx">
                <div class="account-cell">
                  @if (tx.account) {
                    <span class="account-dot" [style.background-color]="tx.account.color"></span>
                    <span>{{ tx.account.name }}</span>
                  }
                  @if (tx.type === 'transfer' && tx.transfer_to_account) {
                    <mat-icon class="transfer-arrow">arrow_forward</mat-icon>
                    <span class="account-dot" [style.background-color]="tx.transfer_to_account.color"></span>
                    <span>{{ tx.transfer_to_account.name }}</span>
                  }
                </div>
              </td>
            </ng-container>

            <!-- Amount Column -->
            <ng-container matColumnDef="amount">
              <th mat-header-cell *matHeaderCellDef class="amount-header">Amount</th>
              <td mat-cell *matCellDef="let tx" class="amount-cell">
                <app-currency-display [amount]="displayAmount(tx)" />
              </td>
            </ng-container>

            <!-- Actions Column -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let tx">
                <button mat-icon-button [matMenuTriggerFor]="actionsMenu" (click)="$event.stopPropagation()">
                  <mat-icon>more_vert</mat-icon>
                </button>
                <mat-menu #actionsMenu="matMenu">
                  <button mat-menu-item (click)="editTransaction(tx)">
                    <mat-icon>edit</mat-icon>
                    <span>Edit</span>
                  </button>
                  <button mat-menu-item (click)="deleteTransaction(tx)">
                    <mat-icon>delete</mat-icon>
                    <span>Delete</span>
                  </button>
                </mat-menu>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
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
    .filters-row {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
      flex-wrap: wrap;
      align-items: flex-start;
    }
    .search-field {
      flex: 1;
      min-width: 200px;
    }
    .bulk-actions-bar {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 8px 16px;
      background: var(--mat-sys-secondary-container);
      border-radius: 8px;
      margin-bottom: 16px;
    }
    .table-container {
      overflow-x: auto;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    table {
      width: 100%;
    }
    .description-cell {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .description-text {
      font-weight: 500;
    }
    .category-chip {
      font-size: 12px;
      height: 24px;
    }
    .chip-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
      margin-right: 4px;
    }
    .account-cell {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .account-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: inline-block;
    }
    .transfer-arrow {
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: var(--mat-sys-on-surface-variant);
    }
    .amount-header {
      text-align: right;
    }
    .amount-cell {
      text-align: right;
    }
    .loading-state {
      padding: 48px;
      text-align: center;
      color: var(--mat-sys-on-surface-variant);
    }
  `],
})
export class TransactionListComponent implements OnInit {
  transactionsService = inject(TransactionsService);
  accountsService = inject(AccountsService);
  private dialog = inject(MatDialog);

  displayedColumns = ['select', 'date', 'description', 'account', 'amount', 'actions'];
  selection = new SelectionModel<TransactionWithRelations>(true, []);

  searchQuery = '';
  selectedAccountId = '';
  selectedType = '';

  ngOnInit(): void {
    this.transactionsService.loadTransactions();
  }

  applyFilters(): void {
    this.selection.clear();
    this.transactionsService.loadTransactions({
      search: this.searchQuery || undefined,
      accountId: this.selectedAccountId || undefined,
      type: (this.selectedType as TransactionType) || undefined,
    });
  }

  displayAmount(tx: TransactionWithRelations): number {
    if (tx.type === 'expense') return -tx.amount;
    return tx.amount;
  }

  isAllSelected(): boolean {
    return this.selection.selected.length === (this.transactionsService.transactions().data ?? []).length;
  }

  toggleAllRows(): void {
    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      this.selection.select(...(this.transactionsService.transactions().data ?? []));
    }
  }

  openNewTransactionDialog(): void {
    const ref = this.dialog.open(TransactionFormDialogComponent, {
      data: {} as TransactionFormDialogData,
      width: '520px',
    });

    ref.afterClosed().subscribe(async result => {
      if (result) {
        await this.transactionsService.create(result);
        this.applyFilters();
      }
    });
  }

  editTransaction(tx: TransactionWithRelations): void {
    const ref = this.dialog.open(TransactionFormDialogComponent, {
      data: { transaction: tx } as TransactionFormDialogData,
      width: '520px',
    });

    ref.afterClosed().subscribe(async result => {
      if (result) {
        await this.transactionsService.update(tx.id, result);
        this.applyFilters();
      }
    });
  }

  deleteTransaction(tx: TransactionWithRelations): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Transaction',
        message: `Are you sure you want to delete "${tx.description}"?`,
        confirmText: 'Delete',
      } as ConfirmDialogData,
    });

    ref.afterClosed().subscribe(async confirmed => {
      if (confirmed) {
        await this.transactionsService.delete(tx.id);
        this.selection.deselect(tx);
        this.applyFilters();
      }
    });
  }

  bulkDelete(): void {
    const count = this.selection.selected.length;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Transactions',
        message: `Are you sure you want to delete ${count} transaction${count !== 1 ? 's' : ''}?`,
        confirmText: 'Delete',
      } as ConfirmDialogData,
    });

    ref.afterClosed().subscribe(async confirmed => {
      if (confirmed) {
        const ids = this.selection.selected.map(tx => tx.id);
        await this.transactionsService.bulkDelete(ids);
        this.selection.clear();
        this.applyFilters();
      }
    });
  }
}
