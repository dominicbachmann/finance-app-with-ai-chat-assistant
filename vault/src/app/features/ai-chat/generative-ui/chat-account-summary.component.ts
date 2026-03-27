import { Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

export interface AccountSummaryItem {
  name: string;
  type: string;
  balance: number;
  color: string;
  icon: string;
}

@Component({
  selector: 'app-chat-account-summary',
  standalone: true,
  imports: [MatCardModule, CurrencyPipe],
  template: `
    <mat-card class="chat-account-summary">
      <mat-card-content>
        <div class="net-worth-header">
          <div class="net-worth-label">Net Worth</div>
          <div class="net-worth-amount" [class.negative]="netWorth() < 0">
            {{ netWorth() | currency:'USD' }}
          </div>
        </div>
        <div class="accounts-list">
          @for (account of accounts(); track account.name) {
            <div class="account-row">
              <span class="dot" [style.background-color]="account.color || '#7C4DFF'"></span>
              <span class="account-name">{{ account.name }}</span>
              <span class="account-type">{{ account.type }}</span>
              <span class="account-balance" [class.negative]="account.balance < 0">
                {{ account.balance | currency:'USD' }}
              </span>
            </div>
          }
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chat-account-summary { margin: 4px 0; }
    .net-worth-header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 12px; border-bottom: 1px solid rgba(0,0,0,0.08); padding-bottom: 8px; }
    .net-worth-label { font-size: 13px; opacity: 0.6; }
    .net-worth-amount { font-size: 22px; font-weight: 600; }
    .net-worth-amount.negative { color: var(--mat-sys-error); }
    .accounts-list { display: flex; flex-direction: column; gap: 6px; }
    .account-row { display: flex; align-items: center; gap: 8px; font-size: 13px; }
    .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .account-name { flex: 1; font-weight: 500; }
    .account-type { font-size: 11px; opacity: 0.5; text-transform: capitalize; }
    .account-balance { font-weight: 500; }
    .account-balance.negative { color: var(--mat-sys-error); }
  `],
})
export class ChatAccountSummaryComponent {
  netWorth = input.required<number>();
  accounts = input.required<AccountSummaryItem[]>();
}
