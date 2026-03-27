import { Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';

export interface BudgetProgressItem {
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  spent: number;
  limit: number;
  remaining: number;
  percentage: number;
}

@Component({
  selector: 'app-chat-budget-progress',
  standalone: true,
  imports: [MatCardModule, MatProgressBarModule, MatIconModule, CurrencyPipe],
  template: `
    <mat-card class="chat-budget-progress">
      <mat-card-content>
        @for (budget of budgets(); track budget.categoryName) {
          <div class="budget-row">
            <div class="budget-header">
              <div class="category">
                @if (budget.categoryIcon) {
                  <mat-icon class="cat-icon" [style.color]="budget.categoryColor || '#7C4DFF'">{{ budget.categoryIcon }}</mat-icon>
                }
                <span class="cat-name">{{ budget.categoryName }}</span>
              </div>
              <span class="amounts">
                {{ budget.spent | currency:'USD':'symbol':'1.0-0' }} / {{ budget.limit | currency:'USD':'symbol':'1.0-0' }}
              </span>
            </div>
            <mat-progress-bar
              mode="determinate"
              [value]="clampedPercent(budget.percentage)"
              [color]="progressColor(budget.percentage)"
            ></mat-progress-bar>
            <div class="remaining" [class.over]="budget.remaining < 0">
              @if (budget.remaining >= 0) {
                {{ budget.remaining | currency:'USD':'symbol':'1.0-0' }} remaining
              } @else {
                {{ (-budget.remaining) | currency:'USD':'symbol':'1.0-0' }} over budget
              }
            </div>
          </div>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chat-budget-progress { margin: 4px 0; }
    .budget-row { margin-bottom: 12px; }
    .budget-row:last-child { margin-bottom: 0; }
    .budget-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
    .category { display: flex; align-items: center; gap: 4px; }
    .cat-icon { font-size: 16px; width: 16px; height: 16px; }
    .cat-name { font-size: 13px; font-weight: 500; }
    .amounts { font-size: 12px; opacity: 0.7; }
    mat-progress-bar { border-radius: 2px; }
    .remaining { font-size: 11px; opacity: 0.6; margin-top: 2px; }
    .remaining.over { color: var(--mat-sys-error); opacity: 1; }
  `],
})
export class ChatBudgetProgressComponent {
  budgets = input.required<BudgetProgressItem[]>();

  clampedPercent(pct: number): number {
    return Math.min(100, Math.max(0, pct));
  }

  progressColor(pct: number): 'primary' | 'accent' | 'warn' {
    if (pct >= 90) return 'warn';
    if (pct >= 70) return 'accent';
    return 'primary';
  }
}
