import { Component, input, computed } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import {AppChartType} from './index';

@Component({
  selector: 'app-chat-spending-chart',
  standalone: true,
  imports: [MatCardModule, BaseChartDirective],
  template: `
    <mat-card class="chat-spending-chart">
      <mat-card-content>
        @if (title()) {
          <div class="chart-title">{{ title() }}</div>
        }
        <div class="chart-container">
          <canvas
            baseChart
            [type]="chartType()"
            [data]="chartData()"
            [options]="chartOptions()"
          ></canvas>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chat-spending-chart { margin: 4px 0; }
    .chart-title { font-size: 13px; font-weight: 500; margin-bottom: 8px; opacity: 0.8; }
    .chart-container { max-height: 200px; position: relative; }
    canvas { max-height: 200px; }
  `],
})
export class ChatSpendingChartComponent {
  chartType = input.required<AppChartType>();
  labels = input.required<string[]>();
  data = input.required<number[]>();
  colors = input<string[]>([]);
  title = input<string>('');

  chartData = computed<ChartConfiguration['data']>(() => ({
    labels: this.labels(),
    datasets: [
      {
        data: this.data(),
        backgroundColor: this.colors().length > 0 ? this.colors() : undefined,
      },
    ],
  }));

  chartOptions = computed<ChartConfiguration['options']>(() => ({
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: this.chartType() === 'doughnut' ? 'right' : 'top',
        labels: {
          boxWidth: 12,
          font: { size: 11 },
        },
      },
    },
    ...(this.chartType() === 'bar'
      ? {
          scales: {
            y: {
              beginAtZero: true,
              ticks: { font: { size: 10 } },
            },
            x: {
              ticks: { font: { size: 10 } },
            },
          },
        }
      : {}),
  }));
}
