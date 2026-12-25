import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { NobelApiResponse } from './models/nobel.model';

describe('App (Arquivo Nobel)', () => {
  let fixture: ComponentFixture<App>;
  let component: App;
  let httpMock: HttpTestingController;

  const mockResponse: NobelApiResponse = {
    nobelPrizes: [
      {
        awardYear: '2024',
        category: { en: 'Physics' },
        dateAwarded: '2024-10-08',
        prizeAmount: 11000000,
        prizeAmountAdjusted: 11000000,
        laureates: [
          {
            id: '1037',
            knownName: { en: 'Geoffrey Hinton' },
            fullName: { en: 'Geoffrey E. Hinton' },
            portion: '1/2',
            motivation: { en: 'for discoveries in artificial neural networks' },
          },
        ],
      },
      {
        awardYear: '2024',
        category: { en: 'Literature' },
        dateAwarded: '2024-10-10',
        prizeAmount: 11000000,
        prizeAmountAdjusted: 11000000,
        laureates: [
          {
            id: '1042',
            knownName: { en: 'Han Kang' },
            fullName: { en: 'Han Kang' },
            portion: '1',
            motivation: { en: 'for her intense poetic prose' },
          },
        ],
      },
    ],
    meta: { offset: 0, limit: 25, count: 60 },
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  function flushInitial(response: NobelApiResponse = mockResponse): void {
    fixture.detectChanges();
    const req = httpMock.expectOne(
      'https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=0&sort=desc',
    );
    req.flush(response);
    fixture.detectChanges();
  }

  it('exibe skeletons enquanto a API responde', () => {
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.skeleton-card').length).toBe(6);

    const req = httpMock.expectOne(
      'https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=0&sort=desc',
    );
    req.flush(mockResponse);
    fixture.detectChanges();
    expect(el.querySelectorAll('.skeleton-card').length).toBe(0);
  });

  it('renderiza prêmios, laureados e gráfico SVG de distribuição', () => {
    flushInitial();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Arquivo Nobel');
    expect(el.textContent).toContain('Geoffrey Hinton');
    expect(el.textContent).toContain('Han Kang');
    expect(el.querySelector('svg[role="img"]')).toBeTruthy();
  });

  it('exibe erro e permite tentar novamente com sucesso', () => {
    fixture.detectChanges();
    const req1 = httpMock.expectOne(
      'https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=0&sort=desc',
    );
    req1.flush('Erro', { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.state-error')).toBeTruthy();

    (el.querySelector('.state-error .btn-primary') as HTMLButtonElement).click();
    fixture.detectChanges();

    const req2 = httpMock.expectOne(
      'https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=0&sort=desc',
    );
    req2.flush(mockResponse);
    fixture.detectChanges();
    expect(el.textContent).toContain('Geoffrey Hinton');
  });

  it('filtra por categoria selecionando aba Física', () => {
    flushInitial();
    component.selectCategory('phy');
    fixture.detectChanges();

    const req = httpMock.expectOne(
      'https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=0&sort=desc&nobelPrizeCategory=phy',
    );
    req.flush({ nobelPrizes: [mockResponse.nobelPrizes[0]], meta: { offset: 0, limit: 25, count: 1 } });
    fixture.detectChanges();
    expect(component.filteredPrizes()).toHaveLength(1);
  });

  it('filtra por ano específico via applySpecificYear', () => {
    flushInitial();
    component.specificYearInput.set('2024');
    component.applySpecificYear();
    fixture.detectChanges();

    const req = httpMock.expectOne(
      'https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=0&sort=desc&nobelPrizeYear=2024',
    );
    req.flush(mockResponse);
    fixture.detectChanges();
    expect(component.prizes()).toHaveLength(2);
  });

  it('filtra localmente por texto e exibe estado vazio quando nada corresponde', () => {
    flushInitial();
    component.searchQuery.set('Han Kang');
    fixture.detectChanges();
    expect(component.filteredPrizes()).toHaveLength(1);

    component.searchQuery.set('inexistente-999');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nenhum prêmio encontrado');
  });

  it('navega para a próxima página e retorna para a anterior', () => {
    flushInitial();
    expect(component.hasNext()).toBe(true);
    expect(component.hasPrevious()).toBe(false);

    component.nextPage();
    fixture.detectChanges();
    const reqNext = httpMock.expectOne(
      'https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=25&sort=desc',
    );
    reqNext.flush({ ...mockResponse, meta: { offset: 25, limit: 25, count: 60 } });
    fixture.detectChanges();
    expect(component.currentPage()).toBe(2);

    component.previousPage();
    fixture.detectChanges();
    const reqPrev = httpMock.expectOne(
      'https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=0&sort=desc',
    );
    reqPrev.flush(mockResponse);
    fixture.detectChanges();
    expect(component.currentPage()).toBe(1);
  });

  it('salva laureado e exibe na visualização Laureados Salvos', () => {
    flushInitial();
    const laureate = component.prizes()[0].laureates[0];
    component.toggleSaveLaureate(laureate);
    component.activeView.set('saved');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(component.savedService.savedCount()).toBe(1);
    expect(el.textContent).toContain('Geoffrey Hinton');
  });

  it('abre e fecha modal de detalhes do laureado', () => {
    flushInitial();
    const laureate = component.prizes()[1].laureates[0];
    component.openLaureate(laureate);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[role="dialog"]')).toBeTruthy();
    expect(el.textContent).toContain('for her intense poetic prose');

    component.closeLaureate();
    fixture.detectChanges();
    expect(el.querySelector('[role="dialog"]')).toBeNull();
  });

  it('limpa todos os filtros e recarrega o acervo', () => {
    flushInitial();
    component.searchQuery.set('Han');
    component.selectedCategory.set('lit');
    component.clearFilters();
    fixture.detectChanges();

    const req = httpMock.expectOne(
      'https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=0&sort=desc',
    );
    req.flush(mockResponse);
    fixture.detectChanges();
    expect(component.selectedCategory()).toBe('all');
    expect(component.searchQuery()).toBe('');
  });
});
