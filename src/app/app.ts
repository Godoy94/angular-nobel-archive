import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CategoryChartComponent } from './components/category-chart/category-chart';
import { LaureateModalComponent } from './components/laureate-modal/laureate-modal';
import {
  ArchiveView,
  CATEGORY_TABS,
  DECADE_OPTIONS,
  LaureateEntry,
  NobelCategoryCode,
  NobelPrizeItem,
} from './models/nobel.model';
import { NobelApiService } from './services/nobel-api.service';
import { SavedLaureatesService } from './services/saved-laureates.service';
import {
  computeCategoryStats,
  formatSekCurrency,
  getCategoryColor,
} from './utils/nobel-mapper';

@Component({
  selector: 'app-root',
  imports: [CategoryChartComponent, LaureateModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  private readonly nobelApi = inject(NobelApiService);
  readonly savedService = inject(SavedLaureatesService);

  readonly categoryTabs = CATEGORY_TABS;
  readonly decadeOptions = DECADE_OPTIONS;
  readonly pageSize = 25;

  readonly activeView = signal<ArchiveView>('archive');
  readonly selectedCategory = signal<NobelCategoryCode>('all');
  readonly selectedDecade = signal<string>('all');
  readonly specificYearInput = signal<string>('');
  readonly searchQuery = signal<string>('');
  readonly offset = signal<number>(0);

  readonly prizes = signal<NobelPrizeItem[]>([]);
  readonly totalCount = signal<number>(0);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly activeLaureate = signal<LaureateEntry | null>(null);

  readonly filteredPrizes = computed<NobelPrizeItem[]>(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const list = this.prizes();
    if (!query) {
      return list;
    }
    return list.filter((prize) => {
      const laureateText = prize.laureates
        .map((l) => `${l.name} ${l.fullName} ${l.motivation}`)
        .join(' ');
      const haystack = `${prize.awardYear} ${prize.categoryLabel} ${laureateText}`.toLowerCase();
      return haystack.includes(query);
    });
  });

  readonly categoryStats = computed(() => computeCategoryStats(this.filteredPrizes()));

  readonly filteredSavedLaureates = computed<LaureateEntry[]>(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const list = this.savedService.savedLaureates();
    if (!query) {
      return list;
    }
    return list.filter((item) =>
      `${item.name} ${item.categoryLabel} ${item.awardYear} ${item.motivation}`
        .toLowerCase()
        .includes(query),
    );
  });

  readonly currentPage = computed(() => Math.floor(this.offset() / this.pageSize) + 1);
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.totalCount() / this.pageSize)));
  readonly hasPrevious = computed(() => this.offset() > 0);
  readonly hasNext = computed(() => this.offset() + this.pageSize < this.totalCount());

  readonly skeletonItems = [1, 2, 3, 4, 5, 6];

  ngOnInit(): void {
    this.loadPrizes();
  }

  loadPrizes(): void {
    this.loading.set(true);
    this.error.set(null);

    const parsedYear = Number.parseInt(this.specificYearInput().trim(), 10);
    const validYear =
      !Number.isNaN(parsedYear) && parsedYear >= 1901 && parsedYear <= 2030 ? parsedYear : null;
    const decade = this.decadeOptions.find((d) => d.key === this.selectedDecade());

    this.nobelApi
      .getPrizes({
        category: this.selectedCategory(),
        specificYear: validYear,
        yearFrom: validYear ? null : decade?.yearFrom ?? null,
        yearTo: validYear ? null : decade?.yearTo ?? null,
        limit: this.pageSize,
        offset: this.offset(),
      })
      .subscribe({
        next: (result) => {
          this.prizes.set(result.prizes);
          this.totalCount.set(result.totalCount);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(
            'Não foi possível consultar a Nobel Prize API v2.1 no momento. Tente novamente.',
          );
          this.loading.set(false);
        },
      });
  }

  selectCategory(code: NobelCategoryCode): void {
    if (this.selectedCategory() === code && this.activeView() === 'archive') {
      return;
    }
    this.selectedCategory.set(code);
    this.activeView.set('archive');
    this.offset.set(0);
    this.loadPrizes();
  }

  onDecadeChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedDecade.set(value);
    this.specificYearInput.set('');
    this.offset.set(0);
    this.activeView.set('archive');
    this.loadPrizes();
  }

  onYearInput(event: Event): void {
    this.specificYearInput.set((event.target as HTMLInputElement).value);
  }

  applySpecificYear(): void {
    this.selectedDecade.set('all');
    this.offset.set(0);
    this.activeView.set('archive');
    this.loadPrizes();
  }

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  clearFilters(): void {
    this.selectedCategory.set('all');
    this.selectedDecade.set('all');
    this.specificYearInput.set('');
    this.searchQuery.set('');
    this.offset.set(0);
    this.activeView.set('archive');
    this.loadPrizes();
  }

  previousPage(): void {
    if (!this.hasPrevious()) return;
    this.offset.set(Math.max(0, this.offset() - this.pageSize));
    this.loadPrizes();
  }

  nextPage(): void {
    if (!this.hasNext()) return;
    this.offset.set(this.offset() + this.pageSize);
    this.loadPrizes();
  }

  openLaureate(laureate: LaureateEntry): void {
    this.activeLaureate.set(laureate);
  }

  closeLaureate(): void {
    this.activeLaureate.set(null);
  }

  toggleSaveLaureate(laureate: LaureateEntry): void {
    this.savedService.toggleSave(laureate);
  }

  badgeColor(code: Exclude<NobelCategoryCode, 'all'>): string {
    return getCategoryColor(code);
  }

  formatCurrency(amount: number): string {
    return formatSekCurrency(amount);
  }
}
