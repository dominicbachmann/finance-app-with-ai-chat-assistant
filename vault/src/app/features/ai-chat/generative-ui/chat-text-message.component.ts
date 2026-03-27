import { Component, computed, inject, input, SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { marked } from 'marked';

@Component({
  selector: 'app-chat-text-message',
  standalone: true,
  template: `<span class="chat-text" [innerHTML]="html()"></span>`,
  styles: [`
    .chat-text {
      line-height: 1.5;

      ::ng-deep {
        p { margin: 0 0 0.5em; }
        p:last-child { margin-bottom: 0; }
        strong { font-weight: 600; }
        em { font-style: italic; }
        code {
          background: var(--mat-sys-surface-container-highest);
          padding: 0.15em 0.35em;
          border-radius: 4px;
          font-size: 0.9em;
        }
        ul, ol { margin: 0.25em 0; padding-left: 1.5em; }
        a { color: inherit; text-decoration: underline; }
      }
    }
  `],
})
export class ChatTextMessageComponent {
  readonly text = input.required<string>();

  private readonly sanitizer = inject(DomSanitizer);

  readonly html = computed(() => {
    const raw = marked.parse(this.text(), { async: false }) as string;
    return this.sanitizer.sanitize(SecurityContext.HTML, raw) ?? '';
  });
}
