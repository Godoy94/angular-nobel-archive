import { Injectable, computed, signal } from '@angular/core';
import { LaureateEntry } from '../models/nobel.model';

export const SAVED_LAUREATES_KEY = 'nobel_archive_saved_laureates_v1';

@Injectable({
  providedIn: 'root',
})
export class SavedLaureatesService {
  private readonly itemsSignal = signal<LaureateEntry[]>(this.loadFromStorage());

  readonly savedLaureates = this.itemsSignal.asReadonly();
  readonly savedCount = computed(() => this.itemsSignal().length);

  isSaved(uid: string): boolean {
    return this.itemsSignal().some((item) => item.uid === uid);
  }

  toggleSave(laureate: LaureateEntry): boolean {
    const current = this.itemsSignal();
    const exists = current.some((item) => item.uid === laureate.uid);
    const updated = exists
      ? current.filter((item) => item.uid !== laureate.uid)
      : [laureate, ...current];
    this.itemsSignal.set(updated);
    this.persist(updated);
    return !exists;
  }

  clearAll(): void {
    this.itemsSignal.set([]);
    this.persist([]);
  }

  private loadFromStorage(): LaureateEntry[] {
    try {
      const raw = localStorage.getItem(SAVED_LAUREATES_KEY);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? (parsed.filter((item) => item && typeof item === 'object' && 'uid' in item) as LaureateEntry[])
        : [];
    } catch {
      return [];
    }
  }

  private persist(items: LaureateEntry[]): void {
    try {
      localStorage.setItem(SAVED_LAUREATES_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }
}
