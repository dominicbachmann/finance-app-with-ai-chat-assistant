import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { Transaction } from '../../../core/models';
import { AccountsService } from '../../accounts/accounts.service';
import { CategoriesService } from '../../budgets/categories.service';

export interface TransactionFormDialogData {
  transaction?: Transaction;
  preselectedAccountId?: string;
}

@Component({
  selector: 'app-transaction-form-dialog',
  standalone: true,
  providers: [provideNativeDateAdapter()],
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatDatepickerModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.transaction ? 'Edit Transaction' : 'New Transaction' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-grid">

        <div class="type-toggle">
          <mat-button-toggle-group formControlName="type">
            <mat-button-toggle value="expense">Expense</mat-button-toggle>
            <mat-button-toggle value="income">Income</mat-button-toggle>
            <mat-button-toggle value="transfer">Transfer</mat-button-toggle>
          </mat-button-toggle-group>
        </div>

        <mat-form-field class="full-width">
          <mat-label>Amount</mat-label>
          <input matInput type="number" formControlName="amount" min="0.01" step="0.01" placeholder="0.00" />
          <span matTextPrefix>$&nbsp;</span>
          @if (form.controls.amount.hasError('required')) {
            <mat-error>Amount is required</mat-error>
          }
          @if (form.controls.amount.hasError('min')) {
            <mat-error>Amount must be greater than 0</mat-error>
          }
        </mat-form-field>

        <mat-form-field class="full-width">
          <mat-label>Description</mat-label>
          <input matInput formControlName="description" placeholder="What was this for?" />
          @if (form.controls.description.hasError('required')) {
            <mat-error>Description is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field class="full-width">
          <mat-label>Date</mat-label>
          <input matInput [matDatepicker]="picker" formControlName="date" />
          <mat-datepicker-toggle matIconSuffix [for]="picker" />
          <mat-datepicker #picker />
          @if (form.controls.date.hasError('required')) {
            <mat-error>Date is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field class="full-width">
          <mat-label>Account</mat-label>
          <mat-select formControlName="account_id">
            @for (account of accountsService.activeAccounts(); track account.id) {
              <mat-option [value]="account.id">{{ account.name }}</mat-option>
            }
          </mat-select>
          @if (form.controls.account_id.hasError('required')) {
            <mat-error>Account is required</mat-error>
          }
        </mat-form-field>

        @if (!isTransfer()) {
          <mat-form-field class="full-width">
            <mat-label>Category</mat-label>
            <mat-select formControlName="category_id">
              <mat-option [value]="null">No category</mat-option>
              @for (group of categoriesService.categoryTree(); track group.id) {
                @if (group.children.length > 0) {
                  <mat-optgroup [label]="group.name">
                    @for (child of group.children; track child.id) {
                      <mat-option [value]="child.id">{{ child.name }}</mat-option>
                    }
                  </mat-optgroup>
                } @else {
                  <mat-option [value]="group.id">{{ group.name }}</mat-option>
                }
              }
            </mat-select>
          </mat-form-field>
        }

        @if (isTransfer()) {
          <mat-form-field class="full-width">
            <mat-label>Transfer To</mat-label>
            <mat-select formControlName="transfer_to_account_id">
              @for (account of transferTargets(); track account.id) {
                <mat-option [value]="account.id">{{ account.name }}</mat-option>
              }
            </mat-select>
            @if (form.controls.transfer_to_account_id.hasError('required')) {
              <mat-error>Destination account is required</mat-error>
            }
          </mat-form-field>
        }

      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button color="primary" (click)="submit()" [disabled]="form.invalid">
        {{ data.transaction ? 'Save' : 'Create' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .form-grid {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 400px;
      padding-top: 8px;
    }
    .full-width {
      width: 100%;
    }
    .type-toggle {
      display: flex;
      justify-content: center;
      margin-bottom: 8px;
    }
  `],
})
export class TransactionFormDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<TransactionFormDialogComponent>);
  data = inject<TransactionFormDialogData>(MAT_DIALOG_DATA);

  accountsService = inject(AccountsService);
  categoriesService = inject(CategoriesService);

  private typeSignal = signal<string>(this.data.transaction?.type ?? 'expense');

  isTransfer = computed(() => this.typeSignal() === 'transfer');

  transferTargets = computed(() => {
    const sourceId = this.form?.value.account_id;
    return this.accountsService.activeAccounts().filter(a => a.id !== sourceId);
  });

  form = this.fb.group({
    type: [this.data.transaction?.type ?? 'expense', Validators.required],
    amount: [
      this.data.transaction?.amount ?? null,
      [Validators.required, Validators.min(0.01)],
    ],
    description: [this.data.transaction?.description ?? '', Validators.required],
    date: [
      this.data.transaction?.date ? new Date(this.data.transaction.date) : new Date(),
      Validators.required,
    ],
    account_id: [
      this.data.transaction?.account_id ?? this.data.preselectedAccountId ?? null,
      Validators.required,
    ],
    category_id: [this.data.transaction?.category_id ?? null],
    transfer_to_account_id: [this.data.transaction?.transfer_to_account_id ?? null],
  });

  ngOnInit(): void {
    this.form.controls.type.valueChanges.subscribe(val => {
      this.typeSignal.set(val ?? 'expense');
    });
  }

  submit(): void {
    if (this.form.invalid) return;

    const value = this.form.getRawValue();
    const isTransfer = value.type === 'transfer';

    const dateValue = value.date instanceof Date
      ? value.date.toISOString().split('T')[0]
      : value.date;

    const result = {
      type: value.type as 'income' | 'expense' | 'transfer',
      amount: value.amount!,
      description: value.description!,
      date: dateValue,
      account_id: value.account_id!,
      category_id: isTransfer ? null : (value.category_id ?? null),
      transfer_to_account_id: isTransfer ? (value.transfer_to_account_id ?? null) : null,
    };

    this.dialogRef.close(result);
  }
}
