import { TitleCasePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CurrencyDisplayComponent } from '../../../shared/components/currency-display/currency-display.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { AccountFormDialogComponent } from '../account-form-dialog/account-form-dialog.component';
import { AccountsService } from '../accounts.service';

@Component({
  selector: 'app-account-list',
  standalone: true,
  imports: [
    TitleCasePipe,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    CurrencyDisplayComponent,
    EmptyStateComponent,
    SkeletonLoaderComponent,
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Accounts</h1>
        <button mat-fab extended color="primary" (click)="openNewAccountDialog()">
          <mat-icon>add</mat-icon>
          New Account
        </button>
      </div>

      @if (service.accounts().isLoading) {
        <div class="skeleton-grid">
          @for (i of [1, 2, 3]; track i) {
            <mat-card class="skeleton-card">
              <app-skeleton-loader height="24px" width="60%" />
              <app-skeleton-loader height="16px" width="40%" />
              <app-skeleton-loader height="32px" width="50%" />
            </mat-card>
          }
        </div>
      } @else if (service.activeAccounts().length === 0) {
        <app-empty-state
          icon="account_balance_wallet"
          title="No accounts yet"
          message="Add your first account to start tracking your finances."
        >
          <button mat-flat-button color="primary" style="margin-top: 16px;" (click)="openNewAccountDialog()">
            Add Account
          </button>
        </app-empty-state>
      } @else {
        <div class="net-worth-banner">
          <span class="net-worth-label">Net Worth</span>
          <app-currency-display [amount]="service.totalBalance()" />
        </div>

        <div class="account-grid">
          @for (account of service.activeAccounts(); track account.id) {
            <mat-card
              class="account-card"
              [style.border-left-color]="account.color"
              (click)="navigateToAccount(account.id)"
            >
              <mat-card-header>
                <mat-icon mat-card-avatar [style.color]="account.color">{{ account.icon }}</mat-icon>
                <mat-card-title>{{ account.name }}</mat-card-title>
                <mat-card-subtitle>
                  <mat-chip-set>
                    <mat-chip>{{ account.type | titlecase }}</mat-chip>
                  </mat-chip-set>
                </mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <div class="balance">
                  <app-currency-display [amount]="account.balance" [currency]="account.currency" />
                </div>
              </mat-card-content>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }
    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
    }
    .page-header h1 {
      margin: 0;
    }
    .skeleton-grid, .account-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 16px;
    }
    .skeleton-card {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .net-worth-banner {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      background: var(--mat-sys-surface-container);
      border-radius: 12px;
      margin-bottom: 24px;
    }
    .net-worth-label {
      font-size: 16px;
      font-weight: 500;
      color: var(--mat-sys-on-surface-variant);
    }
    .account-card {
      border-left: 4px solid;
      cursor: pointer;
      transition: box-shadow 0.2s;
    }
    .account-card:hover {
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    .balance {
      margin-top: 8px;
      font-size: 22px;
      font-weight: 600;
    }
  `],
})
export class AccountListComponent {
  service = inject(AccountsService);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  navigateToAccount(id: string): void {
    this.router.navigate(['/accounts', id]);
  }

  openNewAccountDialog(): void {
    const ref = this.dialog.open(AccountFormDialogComponent, {
      data: {},
      width: '480px',
    });

    ref.afterClosed().subscribe(async result => {
      if (result) {
        await this.service.create(result);
      }
    });
  }
}
