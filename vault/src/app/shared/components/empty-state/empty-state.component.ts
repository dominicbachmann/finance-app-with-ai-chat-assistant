import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="empty-state">
      <mat-icon class="empty-icon">{{ icon() }}</mat-icon>
      <h3>{{ title() }}</h3>
      <p>{{ message() }}</p>
      <ng-content />
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px 24px;
      text-align: center;
      opacity: 0.7;
    }
    .empty-icon { font-size: 64px; width: 64px; height: 64px; margin-bottom: 16px; }
    h3 { margin: 0 0 8px; }
    p { margin: 0; max-width: 300px; }
  `],
})
export class EmptyStateComponent {
  icon = input<string>('inbox');
  title = input<string>('Nothing here yet');
  message = input<string>('');
}
