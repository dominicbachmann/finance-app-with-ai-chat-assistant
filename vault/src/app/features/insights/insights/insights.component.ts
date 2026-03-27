import { Component, inject, OnInit, effect, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { CurrencyDisplayComponent } from '../../../shared/components/currency-display/currency-display.component';
import { InsightsService } from '../insights.service';

@Component({
  selector: 'app-insights',
  standalone: true,
  imports: [
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTableModule,
    BaseChartDirective,
    CurrencyDisplayComponent,
  ],
  template: `
    <div class="page-container">
      <h1>Insights</h1>

      @if (service.spendingByCategory().isLoading || service.monthlyComparison().isLoading || service.topMerchants().isLoading) {
        <div class="loading-container">
          <mat-spinner diameter="48" />
        </div>
      } @else {
        <div class="charts-grid">
          <!-- Doughnut: Spending by Category -->
          <mat-card class="chart-card">
            <mat-card-header>
              <mat-card-title>Spending by Category (This Month)</mat-card-title>
            </mat-card-header>
            <mat-card-content class="chart-content">
              @if (doughnutChartData().datasets[0].data.length > 0) {
                <canvas
                  baseChart
                  [data]="doughnutChartData()"
                  [options]="doughnutChartOptions"
                  type="doughnut"
                ></canvas>
              } @else {
                <div class="no-data">No spending data this month</div>
              }
            </mat-card-content>
          </mat-card>

          <!-- Bar: Income vs Expenses -->
          <mat-card class="chart-card">
            <mat-card-header>
              <mat-card-title>Income vs Expenses</mat-card-title>
            </mat-card-header>
            <mat-card-content class="chart-content">
              @if (barChartData().labels && barChartData().labels!.length > 0) {
                <canvas
                  baseChart
                  [data]="barChartData()"
                  [options]="barChartOptions"
                  type="bar"
                ></canvas>
              } @else {
                <div class="no-data">No monthly data available</div>
              }
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Category Breakdown Table -->
        <mat-card class="table-card">
          <mat-card-header>
            <mat-card-title>Category Breakdown</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            @if ((service.spendingByCategory().data ?? []).length > 0) {
              <table mat-table [dataSource]="service.spendingByCategory().data ?? []">
                <ng-container matColumnDef="category">
                  <th mat-header-cell *matHeaderCellDef>Category</th>
                  <td mat-cell *matCellDef="let row">
                    <div class="category-cell">
                      <mat-icon [style.color]="row.category_color">{{ row.category_icon }}</mat-icon>
                      <span>{{ row.category_name }}</span>
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="total">
                  <th mat-header-cell *matHeaderCellDef>Total</th>
                  <td mat-cell *matCellDef="let row">
                    <app-currency-display [amount]="-row.total" />
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="categoryColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: categoryColumns;"></tr>
              </table>
            } @else {
              <div class="no-data">No category data this month</div>
            }
          </mat-card-content>
        </mat-card>

        <!-- Top Merchants Table -->
        <mat-card class="table-card">
          <mat-card-header>
            <mat-card-title>Top Merchants (Last 3 Months)</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            @if ((service.topMerchants().data ?? []).length > 0) {
              <table mat-table [dataSource]="service.topMerchants().data ?? []">
                <ng-container matColumnDef="description">
                  <th mat-header-cell *matHeaderCellDef>Merchant</th>
                  <td mat-cell *matCellDef="let row">{{ row.description }}</td>
                </ng-container>

                <ng-container matColumnDef="count">
                  <th mat-header-cell *matHeaderCellDef>Transactions</th>
                  <td mat-cell *matCellDef="let row">{{ row.count }}</td>
                </ng-container>

                <ng-container matColumnDef="total">
                  <th mat-header-cell *matHeaderCellDef>Total</th>
                  <td mat-cell *matCellDef="let row">
                    <app-currency-display [amount]="-row.total" />
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="merchantColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: merchantColumns;"></tr>
              </table>
            } @else {
              <div class="no-data">No merchant data available</div>
            }
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .page-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    h1 {
      margin: 0 0 24px;
    }

    .loading-container {
      display: flex;
      justify-content: center;
      padding: 64px 0;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 24px;
    }

    @media (max-width: 768px) {
      .charts-grid {
        grid-template-columns: 1fr;
      }
    }

    .chart-card {
      mat-card-content {
        padding-top: 16px;
      }
    }

    .chart-content {
      position: relative;
      height: 300px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .chart-content canvas {
      max-height: 300px;
    }

    .table-card {
      margin-bottom: 24px;
    }

    .category-cell {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .no-data {
      color: var(--mat-sys-on-surface-variant);
      padding: 24px;
      text-align: center;
    }

    table {
      width: 100%;
    }
  `],
})
export class InsightsComponent implements OnInit {
  service = inject(InsightsService);

  readonly categoryColumns = ['category', 'total'];
  readonly merchantColumns = ['description', 'count', 'total'];

  doughnutChartData = signal<ChartData<'doughnut'>>({
    labels: [],
    datasets: [{ data: [], backgroundColor: [] }],
  });

  barChartData = signal<ChartData<'bar'>>({
    labels: [],
    datasets: [
      { label: 'Income', data: [], backgroundColor: '#4caf50' },
      { label: 'Expenses', data: [], backgroundColor: '#f44336' },
    ],
  });

  readonly doughnutChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
      },
    },
  };

  readonly barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
    },
  };

  constructor() {
    effect(() => {
      const categories = this.service.spendingByCategory().data ?? [];
      this.doughnutChartData.set({
        labels: categories.map(c => c.category_name),
        datasets: [
          {
            data: categories.map(c => c.total),
            backgroundColor: categories.map(c => c.category_color),
          },
        ],
      });
    });

    effect(() => {
      const months = this.service.monthlyComparison().data ?? [];
      this.barChartData.set({
        labels: months.map(m => m.month),
        datasets: [
          {
            label: 'Income',
            data: months.map(m => m.income),
            backgroundColor: '#4caf50',
          },
          {
            label: 'Expenses',
            data: months.map(m => m.expenses),
            backgroundColor: '#f44336',
          },
        ],
      });
    });
  }

  ngOnInit(): void {
    // queries auto-fetch via @ngneat/query
  }
}
