import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatIconModule } from '@angular/material/icon';
import { provideNativeDateAdapter } from '@angular/material/core';
import { RecurringTransaction } from '../../../core/models';
import { AccountsService } from '../../accounts/accounts.service';
import { CategoriesService } from '../../budgets/categories.service';

export interface RecurringFormDialogData {
  recurring?: RecurringTransaction;
}

@Component({
  selector: 'app-recurring-form-dialog',
  standalone: true,
  providers: [provideNativeDateAdapter()],
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatSlideToggleModule,
    MatIconModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.recurring ? 'Edit Recurring Rule' : 'New Recurring Rule' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-grid">

        <mat-form-field class="full-width">
          <mat-label>Description</mat-label>
          <input matInput formControlName="description" placeholder="e.g. Netflix, Rent, Salary" />
          @if (form.controls.description.hasError('required')) {
            <mat-error>Description is required</mat-error>
          }
        </mat-form-field>

        <div class="field-row">
          <mat-form-field>
            <mat-label>Type</mat-label>
            <mat-select formControlName="type">
              <mat-option value="expense">Expense</mat-option>
              <mat-option value="income">Income</mat-option>
            </mat-select>
            @if (form.controls.type.hasError('required')) {
              <mat-error>Type is required</mat-error>
            }
          </mat-form-field>

          <mat-form-field>
            <mat-label>Amount</mat-label>
            <input matInput type="number" formControlName="amount" min="0.01" step="0.01" placeholder="0.00" />
            <span matTextPrefix>$&nbsp;</span>
            @if (form.controls.amount.hasError('required')) {
              <mat-error>Amount is required</mat-error>
            }
            @if (form.controls.amount.hasError('min')) {
              <mat-error>Must be greater than 0</mat-error>
            }
          </mat-form-field>
        </div>

        <div class="field-row">
          <mat-form-field>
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

          <mat-form-field>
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
        </div>

        <div class="field-row">
          <mat-form-field>
            <mat-label>Frequency</mat-label>
            <mat-select formControlName="frequency">
              <mat-option value="daily">Daily</mat-option>
              <mat-option value="weekly">Weekly</mat-option>
              <mat-option value="biweekly">Biweekly</mat-option>
              <mat-option value="monthly">Monthly</mat-option>
              <mat-option value="yearly">Yearly</mat-option>
            </mat-select>
            @if (form.controls.frequency.hasError('required')) {
              <mat-error>Frequency is required</mat-error>
            }
          </mat-form-field>

          <mat-form-field>
            <mat-label>Next Due Date</mat-label>
            <input matInput [matDatepicker]="picker" formControlName="next_due_date" />
            <mat-datepicker-toggle matIconSuffix [for]="picker" />
            <mat-datepicker #picker />
            @if (form.controls.next_due_date.hasError('required')) {
              <mat-error>Due date is required</mat-error>
            }
          </mat-form-field>
        </div>

        <div class="field-row toggles-row">
          <div class="toggle-field">
            <mat-slide-toggle formControlName="auto_create">Auto-create transactions</mat-slide-toggle>
          </div>

          <mat-form-field>
            <mat-label>Reminder Days</mat-label>
            <input matInput type="number" formControlName="reminder_days" min="0" placeholder="0" />
            @if (form.controls.reminder_days.hasError('min')) {
              <mat-error>Must be 0 or more</mat-error>
            }
          </mat-form-field>
        </div>

      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button color="primary" (click)="submit()" [disabled]="form.invalid">
        {{ data.recurring ? 'Save' : 'Create' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .form-grid {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 480px;
      padding-top: 8px;
    }
    .full-width {
      width: 100%;
    }
    .field-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .field-row mat-form-field {
      width: 100%;
    }
    .toggles-row {
      align-items: center;
    }
    .toggle-field {
      display: flex;
      align-items: center;
    }
  `],
})
export class RecurringFormDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<RecurringFormDialogComponent>);
  data = inject<RecurringFormDialogData>(MAT_DIALOG_DATA);

  accountsService = inject(AccountsService);
  categoriesService = inject(CategoriesService);

  form = this.fb.group({
    description: [this.data.recurring?.description ?? '', Validators.required],
    type: [this.data.recurring?.type ?? 'expense', Validators.required],
    amount: [
      this.data.recurring?.amount ?? null,
      [Validators.required, Validators.min(0.01)],
    ],
    account_id: [this.data.recurring?.account_id ?? null, Validators.required],
    category_id: [this.data.recurring?.category_id ?? null],
    frequency: [this.data.recurring?.frequency ?? 'monthly', Validators.required],
    next_due_date: [
      this.data.recurring?.next_due_date ? new Date(this.data.recurring.next_due_date + 'T00:00:00') : new Date(),
      Validators.required,
    ],
    auto_create: [this.data.recurring?.auto_create ?? false],
    reminder_days: [this.data.recurring?.reminder_days ?? 0, Validators.min(0)],
  });

  ngOnInit(): void {}

  submit(): void {
    if (this.form.invalid) return;

    const value = this.form.getRawValue();

    const nextDueDateValue = value.next_due_date instanceof Date
      ? value.next_due_date.toISOString().split('T')[0]
      : value.next_due_date;

    const result = {
      description: value.description!,
      type: value.type as 'income' | 'expense',
      amount: value.amount!,
      account_id: value.account_id!,
      category_id: value.category_id ?? null,
      frequency: value.frequency as 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'yearly',
      next_due_date: nextDueDateValue,
      auto_create: value.auto_create ?? false,
      reminder_days: value.reminder_days ?? 0,
    };

    this.dialogRef.close(result);
  }
}
