import { Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AiChatService } from '../ai-chat.service';

export interface QuickAction {
  label: string;
  icon: string;
}

@Component({
  selector: 'app-chat-quick-actions',
  standalone: true,
  imports: [MatButtonModule, MatIconModule],
  template: `
    <div class="chat-quick-actions">
      @for (action of actions(); track action.label) {
        <button
          mat-stroked-button
          class="action-btn"
          (click)="onAction(action.label)"
        >
          @if (action.icon) {
            <mat-icon>{{ action.icon }}</mat-icon>
          }
          {{ action.label }}
        </button>
      }
    </div>
  `,
  styles: [`
    .chat-quick-actions { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0; }
    .action-btn { font-size: 12px; height: 30px; line-height: 30px; padding: 0 10px; }
    .action-btn mat-icon { font-size: 16px; width: 16px; height: 16px; margin-right: 4px; vertical-align: middle; }
  `],
})
export class ChatQuickActionsComponent {
  private chatService = inject(AiChatService);
  actions = input.required<QuickAction[]>();

  onAction(label: string) {
    this.chatService.sendMessage(label);
  }
}
