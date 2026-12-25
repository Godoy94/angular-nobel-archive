import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  NobelApiResponse,
  NobelCategoryCode,
  NobelQueryResult,
} from '../models/nobel.model';
import { mapApiPrize } from '../utils/nobel-mapper';

export interface NobelFetchFilters {
  category: NobelCategoryCode;
  yearFrom?: number | null;
  yearTo?: number | null;
  specificYear?: number | null;
  limit?: number;
  offset?: number;
}

@Injectable({
  providedIn: 'root',
})
export class NobelApiService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = 'https://api.nobelprize.org/2.1/nobelPrizes';

  getPrizes(filters: NobelFetchFilters): Observable<NobelQueryResult> {
    const limit = filters.limit ?? 25;
    const offset = filters.offset ?? 0;

    let params = new HttpParams()
      .set('limit', String(limit))
      .set('offset', String(offset))
      .set('sort', 'desc');

    if (filters.category !== 'all') {
      params = params.set('nobelPrizeCategory', filters.category);
    }

    if (filters.specificYear && filters.specificYear >= 1901) {
      params = params.set('nobelPrizeYear', String(filters.specificYear));
    } else if (filters.yearFrom) {
      params = params.set('nobelPrizeYear', String(filters.yearFrom));
      if (filters.yearTo) {
        params = params.set('yearTo', String(filters.yearTo));
      }
    }

    return this.http.get<NobelApiResponse>(this.apiBase, { params }).pipe(
      map((res) => {
        const prizes = Array.isArray(res.nobelPrizes) ? res.nobelPrizes.map(mapApiPrize) : [];
        return {
          prizes,
          totalCount: res.meta?.count ?? prizes.length,
          offset: res.meta?.offset ?? offset,
          limit: res.meta?.limit ?? limit,
        };
      }),
    );
  }
}
