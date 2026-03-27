import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Account } from '../../../core/models';

export interface AccountFormDialogData {
  account?: Account;
}

@Component({
  selector: 'app-account-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.account ? 'Edit Account' : 'New Account' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-grid">
        <mat-form-field class="full-width">
          <mat-label>Name</mat-label>
          <input matInput formControlName="name" placeholder="e.g. Chase Checking" />
          @if (form.controls.name.hasError('required')) {
            <mat-error>Name is required</mat-error>
          }
        </mat-form-field>

        <div class="row-two">
          <mat-form-field>
            <mat-label>Type</mat-label>
            <mat-select formControlName="type">
              @for (type of accountTypes; track type.value) {
                <mat-option [value]="type.value">{{ type.label }}</mat-option>
              }
            </mat-select>
            @if (form.controls.type.hasError('required')) {
              <mat-error>Type is required</mat-error>
            }
          </mat-form-field>

          <mat-form-field>
            <mat-label>Color</mat-label>
            <input matInput formControlName="color" type="color" />
          </mat-form-field>
        </div>

        <div class="row-icon">
          <mat-form-field class="icon-field">
            <mat-label>Icon</mat-label>
            <input matInput formControlName="icon" placeholder="e.g. account_balance" />
          </mat-form-field>
          <mat-icon class="icon-preview" [style.color]="form.controls.color.value">
            {{ form.controls.icon.value || 'account_balance' }}
          </mat-icon>
        </div>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button color="primary" (click)="submit()" [disabled]="form.invalid">
        {{ data.account ? 'Save' : 'Create' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .form-grid {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 360px;
      padding-top: 8px;
    }
    .full-width {
      width: 100%;
    }
    .row-two {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    .row-icon {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .icon-field {
      flex: 1;
    }
    .icon-preview {
      font-size: 36px;
      width: 36px;
      height: 36px;
      margin-top: -16px;
    }
  `],
})
export class AccountFormDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AccountFormDialogComponent>);
  data = inject<AccountFormDialogData>(MAT_DIALOG_DATA);

  accountTypes = [
    { value: 'checking', label: 'Checking' },
    { value: 'savings', label: 'Savings' },
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'cash', label: 'Cash' },
    { value: 'investment', label: 'Investment' },
  ];

  form = this.fb.nonNullable.group({
    name: [this.data.account?.name ?? '', Validators.required],
    type: [this.data.account?.type ?? 'checking', Validators.required],
    color: [this.data.account?.color ?? '#7C4DFF'],
    icon: [this.data.account?.icon ?? 'account_balance'],
  });

  submit(): void {
    if (this.form.valid) {
      this.dialogRef.close(this.form.getRawValue());
    }
  }
}
