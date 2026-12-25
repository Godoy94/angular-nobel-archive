import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NobelApiResponse } from '../models/nobel.model';
import { NobelApiService } from './nobel-api.service';

describe('NobelApiService', () => {
  let service: NobelApiService;
  let httpMock: HttpTestingController;

  const mockResponse: NobelApiResponse = {
    nobelPrizes: [
      {
        awardYear: '2025',
        category: { en: 'Chemistry' },
        dateAwarded: '2025-10-08',
        prizeAmount: 11000000,
        prizeAmountAdjusted: 11000000,
        laureates: [
          {
            id: '1050',
            knownName: { en: 'Marie Curie' },
            portion: '1',
            motivation: { en: 'for groundbreaking chemistry research' },
          },
        ],
      },
    ],
    meta: { offset: 0, limit: 25, count: 688 },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(NobelApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('consulta prêmios sem filtro de categoria quando category é all', () => {
    service.getPrizes({ category: 'all' }).subscribe((res) => {
      expect(res.totalCount).toBe(688);
      expect(res.prizes).toHaveLength(1);
      expect(res.prizes[0].categoryCode).toBe('che');
    });

    const req = httpMock.expectOne(
      'https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=0&sort=desc',
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('envia nobelPrizeCategory e intervalo de década quando definidos', () => {
    service
      .getPrizes({ category: 'phy', yearFrom: 2010, yearTo: 2019, limit: 25, offset: 25 })
      .subscribe();

    const req = httpMock.expectOne(
      'https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=25&sort=desc&nobelPrizeCategory=phy&nobelPrizeYear=2010&yearTo=2019',
    );
    req.flush({ nobelPrizes: [], meta: { offset: 25, limit: 25, count: 0 } });
  });

  it('prioriza specificYear sobre intervalo de década', () => {
    service
      .getPrizes({ category: 'med', specificYear: 2024, yearFrom: 2010, yearTo: 2019 })
      .subscribe();

    const req = httpMock.expectOne(
      'https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=0&sort=desc&nobelPrizeCategory=med&nobelPrizeYear=2024',
    );
    expect(req.request.params.has('yearTo')).toBe(false);
    req.flush(mockResponse);
  });

  it('propaga erro HTTP em caso de falha da API', () => {
    let status = 0;
    service.getPrizes({ category: 'all' }).subscribe({
      error: (err) => (status = err.status),
    });

    const req = httpMock.expectOne(
      'https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=0&sort=desc',
    );
    req.flush('Falha', { status: 500, statusText: 'Internal Server Error' });
    expect(status).toBe(500);
  });
});
