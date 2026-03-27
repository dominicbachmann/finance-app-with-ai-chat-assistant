import { Component, inject, signal, HostListener, effect } from '@angular/core';
import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AiChatService } from '../ai-chat.service';
import { ChatPanelComponent } from '../chat-panel/chat-panel.component';

type WidgetState = 'collapsed' | 'floating' | 'fullscreen';

@Component({
  selector: 'app-chat-widget',
  standalone: true,
  imports: [CdkDrag, CdkDragHandle, MatButtonModule, MatIconModule, ChatPanelComponent],
  template: `
    @if (state() === 'collapsed') {
      <button mat-fab class="chat-fab" (click)="expand()" aria-label="Open AI Chat">
        <mat-icon>smart_toy</mat-icon>
      </button>
    } @else {
      <div class="chat-widget"
           [class.fullscreen]="state() === 'fullscreen'"
           [class.floating]="state() === 'floating'"
           cdkDrag
           [cdkDragDisabled]="state() === 'fullscreen'"
           cdkDragBoundary="body">
        <div class="widget-header" cdkDragHandle>
          <mat-icon class="header-icon">smart_toy</mat-icon>
          <span class="header-title">Vault AI</span>
          <span class="header-spacer"></span>
          <button mat-icon-button (click)="toggleFullscreen()" [attr.aria-label]="state() === 'fullscreen' ? 'Minimize' : 'Maximize'">
            <mat-icon>{{ state() === 'fullscreen' ? 'close_fullscreen' : 'open_in_full' }}</mat-icon>
          </button>
          <button mat-icon-button (click)="collapse()" aria-label="Close chat">
            <mat-icon>close</mat-icon>
          </button>
        </div>
        <div class="widget-body">
          <app-chat-panel />
        </div>
      </div>
    }
  `,
  styles: [`
    :host { position: fixed; z-index: 1000; }
    .chat-fab {
      position: fixed;
      bottom: 24px;
      right: 24px;
    }
    .chat-widget {
      display: flex;
      flex-direction: column;
      background: var(--mat-sys-surface);
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 8px 32px rgba(0,0,0,0.3);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .floating {
      position: fixed;
      bottom: 24px;
      right: 24px;
      width: 400px;
      height: 520px;
    }
    .fullscreen {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      width: 100vw;
      height: 100vh;
      border-radius: 0;
    }
    .widget-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 8px 8px 16px;
      background: var(--mat-sys-surface-container);
      cursor: grab;
      user-select: none;
    }
    .header-icon { font-size: 20px; width: 20px; height: 20px; color: var(--mat-sys-on-surface); }
    .header-title { font-weight: 500; font-size: 14px; color: var(--mat-sys-on-surface); }
    .header-spacer { flex: 1; }
    .widget-body { flex: 1; overflow: hidden; }
  `],
})
export class ChatWidgetComponent {
  private chatService = inject(AiChatService);
  state = signal<WidgetState>('collapsed');

  constructor() {
    // Sync widget open state with service isOpen signal
    effect(() => {
      const open = this.chatService.isOpen();
      if (open && this.state() === 'collapsed') {
        this.state.set('floating');
      } else if (!open && this.state() !== 'collapsed') {
        this.state.set('collapsed');
      }
    });
  }

  expand() {
    this.state.set('floating');
    this.chatService.open();
  }

  collapse() {
    this.state.set('collapsed');
    this.chatService.close();
  }

  toggleFullscreen() {
    if (this.state() === 'fullscreen') {
      this.state.set('floating');
    } else {
      this.state.set('fullscreen');
    }
  }

  @HostListener('document:keydown', ['$event'])
  handleKeydown(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
      event.preventDefault();
      if (this.state() === 'collapsed') {
        this.expand();
      } else {
        this.collapse();
      }
    }
    if (event.key === 'Escape' && this.state() !== 'collapsed') {
      this.collapse();
    }
  }
}
