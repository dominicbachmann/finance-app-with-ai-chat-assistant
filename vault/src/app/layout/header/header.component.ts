import { Component, output, signal, inject } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { DOCUMENT } from '@angular/common';
import { AiChatService } from '../../features/ai-chat/ai-chat.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [MatToolbarModule, MatIconModule, MatButtonModule],
  template: `
    <mat-toolbar>
      <button mat-icon-button (click)="menuToggle.emit()">
        <mat-icon>menu</mat-icon>
      </button>
      <span class="spacer"></span>
      <span class="shortcuts-hint">N: New Transaction · /: Search · ⌘K: AI Chat</span>
      <button mat-icon-button (click)="chatService.toggle()" aria-label="Toggle AI Chat">
        <mat-icon>smart_toy</mat-icon>
      </button>
      <button mat-icon-button (click)="toggleTheme()" [attr.aria-label]="'Toggle theme'">
        <mat-icon>{{ isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
      </button>
    </mat-toolbar>
  `,
  styles: [`
    .spacer { flex: 1; }
    mat-toolbar { background: transparent; }
    .shortcuts-hint { font-size: 12px; opacity: 0.4; margin-right: 16px; }
  `],
})
export class HeaderComponent {
  menuToggle = output();
  isDark = signal(true);

  private document = inject(DOCUMENT);
  chatService = inject(AiChatService);

  toggleTheme() {
    this.isDark.update(v => !v);
    const html = this.document.documentElement;
    if (this.isDark()) {
      html.classList.remove('light-theme');
    } else {
      html.classList.add('light-theme');
    }
  }
}
