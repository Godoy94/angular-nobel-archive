import { Component, computed, input } from '@angular/core';
import { CategoryStat } from '../../models/nobel.model';

@Component({
  selector: 'app-category-chart',
  imports: [],
  templateUrl: './category-chart.html',
  styleUrl: './category-chart.scss',
})
export class CategoryChartComponent {
  readonly stats = input.required<CategoryStat[]>();
  readonly totalPrizes = input<number>(0);

  readonly maxCount = computed(() => {
    const values = this.stats().map((item) => item.count);
    return Math.max(1, ...values);
  });

  barWidth(count: number): number {
    return Math.round((count / this.maxCount()) * 210);
  }
}
