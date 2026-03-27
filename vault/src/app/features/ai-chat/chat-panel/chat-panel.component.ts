import { Component, inject, ElementRef, viewChild, effect, computed } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AiChatService } from '../ai-chat.service';
import { ChatMessageComponent } from '../chat-message/chat-message.component';
import { ChatInputComponent } from '../chat-input/chat-input.component';

@Component({
  selector: 'app-chat-panel',
  standalone: true,
  imports: [ChatMessageComponent, ChatInputComponent, MatIconModule, MatButtonModule],
  template: `
    <div class="messages-container" #messagesContainer>
      @for (msg of messages(); track $index) {
        <app-chat-message [message]="msg" />
      }
      @if (isLoading()) {
        <div class="message assistant-message">
          <mat-icon class="avatar">smart_toy</mat-icon>
          <div class="typing-indicator">
            <span></span><span></span><span></span>
          </div>
        </div>
      }
      @if (messages().length === 0 && !isLoading()) {
        <div class="welcome">
          <div class="welcome-icon">💰</div>
          <h3>Vault AI</h3>
          <p>Ask about your accounts, spending, budgets, or create transactions.</p>
        </div>
      }
    </div>
    @if (hasError()) {
      <div class="error-banner">
        <mat-icon>error_outline</mat-icon>
        <span>Something went wrong. Please try again.</span>
        <button mat-button (click)="retry()">Retry</button>
      </div>
    }
    <app-chat-input (messageSent)="onSend($event)" />
  `,
  styles: [`
    :host { display: flex; flex-direction: column; height: 100%; }
    .messages-container { flex: 1; overflow-y: auto; padding: 12px; }
    .welcome { text-align: center; padding: 40px 20px; opacity: 0.6; }
    .welcome-icon { font-size: 48px; }
    .welcome h3 { margin: 8px 0 4px; }
    .welcome p { font-size: 13px; }
    .message { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 12px; }
    .assistant-message { flex-direction: row; }
    .avatar { font-size: 20px; margin-top: 4px; opacity: 0.7; color: var(--mat-sys-on-surface-variant); }
    .error-banner {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      margin: 8px;
      background: var(--mat-sys-error-container);
      color: var(--mat-sys-on-error-container);
      border-radius: 8px;
      font-size: 13px;
    }
  `],
})
export class ChatPanelComponent {
  private chatService = inject(AiChatService);
  private messagesContainer = viewChild<ElementRef>('messagesContainer');

  messages = computed(() => {
    const msgs = this.chatService.chatResource.value() ?? [];
    return msgs.filter(msg => msg.role !== 'assistant' || msg.content);
  });
  isLoading = this.chatService.chatResource.isLoading;
  hasError = computed(() => !!this.chatService.chatResource.error());

  constructor() {
    effect(() => {
      const msgs = this.messages();
      const container = this.messagesContainer()?.nativeElement;
      if (msgs && container) {
        setTimeout(() => container.scrollTop = container.scrollHeight, 50);
      }
    });
  }

  onSend(text: string) {
    this.chatService.sendMessage(text);
  }

  retry() {
    this.chatService.chatResource.resendMessages();
  }
}
