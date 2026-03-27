import { Component, input, computed } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

export interface BillItem {
  description: string;
  amount: number;
  nextDueDate: string;
  frequency: string;
}

@Component({
  selector: 'app-chat-bill-list',
  standalone: true,
  imports: [MatCardModule, MatIconModule, CurrencyPipe, DatePipe],
  template: `
    <mat-card class="chat-bill-list">
      <mat-card-content>
        <div class="bills">
          @for (bill of bills(); track bill.description) {
            <div class="bill-row" [class.overdue]="isOverdue(bill.nextDueDate)">
              <mat-icon class="bill-icon" [class.overdue-icon]="isOverdue(bill.nextDueDate)">
                {{ isOverdue(bill.nextDueDate) ? 'warning' : 'schedule' }}
              </mat-icon>
              <div class="bill-info">
                <span class="bill-desc">{{ bill.description }}</span>
                <span class="bill-freq">{{ bill.frequency }}</span>
              </div>
              <div class="bill-right">
                <span class="bill-amount">{{ bill.amount | currency:'USD' }}</span>
                <span class="bill-date" [class.overdue-date]="isOverdue(bill.nextDueDate)">
                  {{ isOverdue(bill.nextDueDate) ? 'Overdue' : (bill.nextDueDate | date:'MMM d') }}
                </span>
              </div>
            </div>
          }
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chat-bill-list { margin: 4px 0; }
    .bills { display: flex; flex-direction: column; gap: 2px; }
    .bill-row { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid rgba(0,0,0,0.05); font-size: 13px; }
    .bill-row:last-child { border-bottom: none; }
    .bill-icon { font-size: 18px; width: 18px; height: 18px; opacity: 0.5; flex-shrink: 0; }
    .overdue-icon { color: var(--mat-sys-error); opacity: 1; }
    .bill-info { flex: 1; min-width: 0; }
    .bill-desc { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 500; }
    .bill-freq { display: block; font-size: 11px; opacity: 0.5; text-transform: capitalize; }
    .bill-right { text-align: right; flex-shrink: 0; }
    .bill-amount { display: block; font-weight: 500; }
    .bill-date { display: block; font-size: 11px; opacity: 0.6; }
    .overdue-date { color: var(--mat-sys-error); opacity: 1; font-weight: 500; }
  `],
})
export class ChatBillListComponent {
  bills = input.required<BillItem[]>();

  isOverdue(dateStr: string): boolean {
    return new Date(dateStr) < new Date();
  }
}
