import { Component, input, computed } from '@angular/core';

@Component({
  selector: 'app-currency-display',
  standalone: true,
  template: `<span [class]="cssClass()">{{ formatted() }}</span>`,
  styles: [`
    .positive { color: var(--mat-sys-primary); }
    .negative { color: var(--mat-sys-error); }
    .neutral { color: var(--mat-sys-on-surface); }
  `],
})
export class CurrencyDisplayComponent {
  amount = input.required<number>();
  currency = input<string>('USD');
  colorize = input<boolean>(true);

  formatted = computed(() => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: this.currency(),
    }).format(this.amount());
  });

  cssClass = computed(() => {
    if (!this.colorize()) return 'neutral';
    const val = this.amount();
    if (val > 0) return 'positive';
    if (val < 0) return 'negative';
    return 'neutral';
  });
}
