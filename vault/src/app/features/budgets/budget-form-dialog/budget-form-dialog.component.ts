import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { BudgetWithProgress, BudgetPeriod } from '../../../core/models';
import { CategoriesService } from '../categories.service';

export interface BudgetFormDialogData {
  budget?: BudgetWithProgress;
}

@Component({
  selector: 'app-budget-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.budget ? 'Edit Budget' : 'New Budget' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-grid">
        <mat-form-field class="full-width">
          <mat-label>Category</mat-label>
          <mat-select formControlName="category_id">
            @for (group of categoriesService.categoryTree(); track group.id) {
              <mat-optgroup [label]="group.name">
                @for (child of group.children; track child.id) {
                  <mat-option [value]="child.id">{{ child.name }}</mat-option>
                }
              </mat-optgroup>
            }
          </mat-select>
          @if (form.controls.category_id.hasError('required')) {
            <mat-error>Category is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field class="full-width">
          <mat-label>Amount</mat-label>
          <span matTextPrefix>$&nbsp;</span>
          <input matInput formControlName="amount" type="number" min="1" placeholder="0.00" />
          @if (form.controls.amount.hasError('required')) {
            <mat-error>Amount is required</mat-error>
          }
          @if (form.controls.amount.hasError('min')) {
            <mat-error>Amount must be at least $1</mat-error>
          }
        </mat-form-field>

        <mat-form-field class="full-width">
          <mat-label>Period</mat-label>
          <mat-select formControlName="period">
            @for (period of periods; track period.value) {
              <mat-option [value]="period.value">{{ period.label }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button color="primary" (click)="submit()" [disabled]="form.invalid">
        {{ data.budget ? 'Save' : 'Create' }}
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
  `],
})
export class BudgetFormDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<BudgetFormDialogComponent>);
  data = inject<BudgetFormDialogData>(MAT_DIALOG_DATA);
  categoriesService = inject(CategoriesService);

  periods: { value: BudgetPeriod; label: string }[] = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' },
  ];

  form = this.fb.nonNullable.group({
    category_id: [this.data.budget?.category_id ?? '', Validators.required],
    amount: [this.data.budget?.amount ?? null as unknown as number, [Validators.required, Validators.min(1)]],
    period: [this.data.budget?.period ?? ('monthly' as BudgetPeriod)],
  });

  submit(): void {
    if (this.form.valid) {
      this.dialogRef.close(this.form.getRawValue());
    }
  }
}
