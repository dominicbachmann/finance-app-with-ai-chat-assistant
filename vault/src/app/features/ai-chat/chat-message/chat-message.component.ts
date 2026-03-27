import { Component, computed, input } from '@angular/core';
import { RenderMessageComponent, UiChatMessage } from '@hashbrownai/angular';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-chat-message',
  standalone: true,
  imports: [RenderMessageComponent, MatIconModule],
  template: `
    @if (message().role === 'user') {
      <div class="message user-message">
        <div class="bubble user-bubble">{{ userContent() }}</div>
      </div>
    } @else if (message().role === 'assistant') {
      <div class="message assistant-message">
        <mat-icon class="avatar">smart_toy</mat-icon>
        <div class="bubble assistant-bubble">
          <hb-render-message [message]="safeMessage()" />
        </div>
      </div>
    } @else {
      <div class="message assistant-message">
        <mat-icon class="avatar error-icon">error_outline</mat-icon>
        <div class="bubble error-bubble">Something went wrong. Please try again.</div>
      </div>
    }
  `,
  styles: [`
    .message { display: flex; gap: 8px; margin: 8px 0; }
    .user-message { justify-content: flex-end; }
    .assistant-message { align-items: flex-start; }
    .bubble { padding: 10px 14px; border-radius: 12px; max-width: 85%; font-size: 14px; line-height: 1.5; }
    .user-bubble { background: var(--mat-sys-primary); color: var(--mat-sys-on-primary); border-bottom-right-radius: 4px; }
    .assistant-bubble { background: var(--mat-sys-surface-container-high); color: var(--mat-sys-on-surface); border-bottom-left-radius: 4px; min-width: 60px; }
    .error-bubble { background: var(--mat-sys-error-container); color: var(--mat-sys-on-error-container); border-bottom-left-radius: 4px; }
    .avatar { font-size: 20px; width: 20px; height: 20px; opacity: 0.7; margin-top: 4px; color: var(--mat-sys-on-surface-variant); }
    .error-icon { color: var(--mat-sys-error); opacity: 1; }
  `],
})
export class ChatMessageComponent {
  message = input.required<UiChatMessage>();

  userContent(): string {
    const msg = this.message();
    return msg.role === 'user' ? String(msg.content ?? '') : '';
  }

  safeMessage = computed(() => {
    const msg = this.message() as any;
    if (msg?.content?.ui) {
      for (const node of msg.content.ui) {
        if (node && typeof node.$props !== 'object') {
          node.$props = {};
        }
      }
    }
    return msg;
  });
}
