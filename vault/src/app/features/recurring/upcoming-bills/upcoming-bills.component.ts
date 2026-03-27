import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { CurrencyDisplayComponent } from '../../../shared/components/currency-display/currency-display.component';
import { RecurringService } from '../recurring.service';

@Component({
  selector: 'app-upcoming-bills',
  standalone: true,
  imports: [
    DatePipe,
    MatCardModule,
    MatListModule,
    MatIconModule,
    CurrencyDisplayComponent,
  ],
  template: `
    @if (recurringService.upcomingBills().length > 0) {
      <mat-card class="upcoming-card">
        <mat-card-header>
          <mat-card-title>Upcoming Bills (Next 30 Days)</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <mat-list>
            @for (bill of recurringService.upcomingBills(); track bill.id) {
              <mat-list-item [class.overdue]="isOverdue(bill.next_due_date)">
                <mat-icon matListItemIcon>
                  {{ bill.category?.icon ?? 'event_repeat' }}
                </mat-icon>
                <span matListItemTitle>{{ bill.description }}</span>
                <span matListItemLine [class.overdue-text]="isOverdue(bill.next_due_date)">
                  {{ bill.next_due_date | date:'mediumDate' }} &middot; {{ bill.frequency }}
                </span>
                <span matListItemMeta>
                  <app-currency-display [amount]="-bill.amount" />
                </span>
              </mat-list-item>
            }
          </mat-list>
        </mat-card-content>
      </mat-card>
    }
  `,
  styles: [`
    .upcoming-card {
      margin-bottom: 24px;
    }
    mat-list-item.overdue {
      background-color: var(--mat-sys-error-container, rgba(186, 26, 26, 0.08));
      border-radius: 4px;
    }
    .overdue-text {
      color: var(--mat-sys-error);
    }
  `],
})
export class UpcomingBillsComponent {
  recurringService = inject(RecurringService);

  isOverdue(nextDueDate: string): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().split('T')[0];
    return nextDueDate < todayStr;
  }
}
