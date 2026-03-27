import { Component, input, computed } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

export interface TransactionRow {
  description: string;
  amount: number;
  type: string;
  date: string;
  accountName: string;
  categoryName: string;
}

@Component({
  selector: 'app-chat-transaction-table',
  standalone: true,
  imports: [MatCardModule, CurrencyPipe, DatePipe],
  template: `
    <mat-card class="chat-transaction-table">
      <mat-card-content>
        <div class="table-rows">
          @for (tx of limitedTransactions(); track tx.description + tx.date) {
            <div class="tx-row">
              <span class="tx-date">{{ tx.date | date:'MM/dd' }}</span>
              <div class="tx-info">
                <span class="tx-desc">{{ tx.description }}</span>
                @if (tx.categoryName) {
                  <span class="tx-cat">{{ tx.categoryName }}</span>
                }
              </div>
              <span class="tx-amount" [class.income]="tx.type === 'income'" [class.expense]="tx.type === 'expense'">
                {{ tx.type === 'expense' ? '-' : '+' }}{{ tx.amount | currency:'USD' }}
              </span>
            </div>
          }
        </div>
        @if (transactions().length > 10) {
          <div class="more-hint">Showing 10 of {{ transactions().length }} transactions</div>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chat-transaction-table { margin: 4px 0; }
    .table-rows { display: flex; flex-direction: column; gap: 2px; }
    .tx-row { display: flex; align-items: center; gap: 8px; padding: 5px 0; border-bottom: 1px solid rgba(0,0,0,0.05); font-size: 13px; }
    .tx-row:last-child { border-bottom: none; }
    .tx-date { font-size: 11px; opacity: 0.5; flex-shrink: 0; width: 36px; }
    .tx-info { flex: 1; min-width: 0; }
    .tx-desc { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tx-cat { display: block; font-size: 11px; opacity: 0.5; }
    .tx-amount { font-weight: 500; flex-shrink: 0; }
    .tx-amount.income { color: #4CAF50; }
    .tx-amount.expense { color: var(--mat-sys-error); }
    .more-hint { font-size: 11px; opacity: 0.5; text-align: center; margin-top: 6px; }
  `],
})
export class ChatTransactionTableComponent {
  transactions = input.required<TransactionRow[]>();

  limitedTransactions = computed(() => this.transactions().slice(0, 10));
}
