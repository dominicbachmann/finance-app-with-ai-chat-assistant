import { TitleCasePipe } from '@angular/common';
import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Account } from '../../../core/models';
import { CurrencyDisplayComponent } from '../../../shared/components/currency-display/currency-display.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { AccountFormDialogComponent } from '../account-form-dialog/account-form-dialog.component';
import { AccountsService } from '../accounts.service';

@Component({
  selector: 'app-account-detail',
  standalone: true,
  imports: [
    TitleCasePipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    CurrencyDisplayComponent,
  ],
  template: `
    <div class="page-container">
      <div class="back-row">
        <button mat-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
          Accounts
        </button>
      </div>

      @if (account()) {
        <div class="account-header">
          <mat-icon class="account-icon" [style.color]="account()!.color">
            {{ account()!.icon }}
          </mat-icon>
          <h1>{{ account()!.name }}</h1>
          <span class="account-type">{{ account()!.type | titlecase }}</span>
        </div>

        <div class="action-row">
          <button mat-stroked-button (click)="openEditDialog()">
            <mat-icon>edit</mat-icon>
            Edit
          </button>
          <button mat-stroked-button color="warn" (click)="openArchiveDialog()">
            <mat-icon>archive</mat-icon>
            Archive
          </button>
        </div>

        <mat-card class="balance-card">
          <mat-card-content>
            <div class="balance-label">Current Balance</div>
            <div class="balance-amount">
              <app-currency-display [amount]="account()!.balance" [currency]="account()!.currency" />
            </div>
          </mat-card-content>
        </mat-card>
      } @else if (loading()) {
        <div class="loading-message">Loading account...</div>
      } @else {
        <div class="loading-message">Account not found.</div>
      }
    </div>
  `,
  styles: [`
    .page-container {
      padding: 24px;
      max-width: 800px;
      margin: 0 auto;
    }
    .back-row {
      margin-bottom: 16px;
    }
    .account-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }
    .account-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
    }
    .account-header h1 {
      margin: 0;
      flex: 1;
    }
    .account-type {
      color: var(--mat-sys-on-surface-variant);
      font-size: 14px;
    }
    .action-row {
      display: flex;
      gap: 12px;
      margin-bottom: 24px;
    }
    .balance-card {
      margin-bottom: 24px;
    }
    .balance-label {
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
      margin-bottom: 8px;
    }
    .balance-amount {
      font-size: 36px;
      font-weight: 700;
    }
    .loading-message {
      padding: 24px;
      text-align: center;
      color: var(--mat-sys-on-surface-variant);
    }
  `],
})
export class AccountDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(AccountsService);
  private dialog = inject(MatDialog);

  account = signal<Account | null>(null);
  loading = signal(true);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadAccount(id);
    }
  }

  private async loadAccount(id: string): Promise<void> {
    this.loading.set(true);
    const result = await this.service.getById(id);
    this.account.set(result);
    this.loading.set(false);
  }

  goBack(): void {
    this.router.navigate(['/accounts']);
  }

  openEditDialog(): void {
    const ref = this.dialog.open(AccountFormDialogComponent, {
      data: { account: this.account() },
      width: '480px',
    });

    ref.afterClosed().subscribe(async result => {
      if (result && this.account()) {
        const updated = await this.service.update(this.account()!.id, result);
        if (updated) {
          this.account.set(updated);
        }
      }
    });
  }

  openArchiveDialog(): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Archive Account',
        message: `Are you sure you want to archive "${this.account()?.name}"? It will be hidden from your active accounts.`,
        confirmText: 'Archive',
        cancelText: 'Cancel',
      } satisfies ConfirmDialogData,
    });

    ref.afterClosed().subscribe(async confirmed => {
      if (confirmed && this.account()) {
        await this.service.archive(this.account()!.id);
        this.router.navigate(['/accounts']);
      }
    });
  }
}
