import { Component, HostListener, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatDialog } from '@angular/material/dialog';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';
import { TransactionsService } from '../../features/transactions/transactions.service';
import { TransactionFormDialogComponent } from '../../features/transactions/transaction-form-dialog/transaction-form-dialog.component';
import { ChatWidgetComponent } from '../../features/ai-chat/chat-widget/chat-widget.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, MatSidenavModule, SidebarComponent, HeaderComponent, ChatWidgetComponent],
  template: `
    <mat-sidenav-container class="shell">
      <mat-sidenav #sidenav mode="side" [opened]="true" class="sidenav">
        <app-sidebar />
      </mat-sidenav>
      <mat-sidenav-content class="content">
        <app-header (menuToggle)="sidenav.toggle()" />
        <main class="page">
          <router-outlet />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
    <app-chat-widget />
  `,
  styles: [`
    .shell { height: 100vh; }
    .sidenav { width: 240px; }
    .content { display: flex; flex-direction: column; }
    .page { flex: 1; padding: 24px; overflow-y: auto; }
  `],
})
export class ShellComponent {
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private transactionsService = inject(TransactionsService);

  @HostListener('document:keydown', ['$event'])
  handleKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable
    ) {
      return;
    }

    if (event.key === 'n' || event.key === 'N') {
      event.preventDefault();
      const ref = this.dialog.open(TransactionFormDialogComponent, {
        data: {},
      });
      ref.afterClosed().subscribe(result => {
        if (result) {
          this.transactionsService.create(result);
        }
      });
    }

    if (event.key === '/') {
      event.preventDefault();
      this.router.navigate(['/transactions']);
    }
  }
}
