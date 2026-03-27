import { Component, output, signal, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-chat-input',
  standalone: true,
  imports: [FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
    <div class="chat-input-container">
      <mat-form-field appearance="outline" class="chat-field">
        <input matInput
          [(ngModel)]="text"
          (keydown.enter)="send($event)"
          placeholder="Ask about your finances..."
          [disabled]="disabled()" />
      </mat-form-field>
      <button mat-icon-button (click)="send()" [disabled]="!text.trim() || disabled()">
        <mat-icon>send</mat-icon>
      </button>
    </div>
  `,
  styles: [`
    .chat-input-container { display: flex; align-items: center; gap: 4px; padding: 8px 12px; border-top: 1px solid var(--mat-sys-outline-variant); }
    .chat-field { flex: 1; }
    ::ng-deep .chat-field .mat-mdc-form-field-subscript-wrapper { display: none; }
  `],
})
export class ChatInputComponent {
  messageSent = output<string>();
  disabled = input(false);
  text = '';

  send(event?: Event) {
    event?.preventDefault();
    if (this.text.trim()) {
      this.messageSent.emit(this.text.trim());
      this.text = '';
    }
  }
}
