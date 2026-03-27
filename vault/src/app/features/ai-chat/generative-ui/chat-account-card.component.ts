import { Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-chat-account-card',
  standalone: true,
  imports: [MatCardModule, MatIconModule, CurrencyPipe],
  template: `
    <mat-card class="chat-account-card" [style.border-left-color]="color()">
      <mat-card-content>
        <div class="row">
          <mat-icon [style.color]="color()">{{ icon() }}</mat-icon>
          <div class="info">
            <div class="name">{{ name() }}</div>
            <div class="type">{{ type() }}</div>
          </div>
          <div class="balance" [class.negative]="balance() < 0">
            {{ balance() | currency:'USD' }}
          </div>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chat-account-card { border-left: 3px solid; margin: 4px 0; }
    .row { display: flex; align-items: center; gap: 8px; }
    .info { flex: 1; }
    .name { font-weight: 500; font-size: 14px; }
    .type { font-size: 12px; opacity: 0.6; text-transform: capitalize; }
    .balance { font-weight: 500; font-size: 16px; }
    .negative { color: var(--mat-sys-error); }
  `],
})
export class ChatAccountCardComponent {
  name = input.required<string>();
  type = input.required<string>();
  balance = input.required<number>();
  color = input<string>('#7C4DFF');
  icon = input<string>('account_balance');
}
