import { TestBed } from '@angular/core/testing';
import { LaureateEntry } from '../models/nobel.model';
import { SAVED_LAUREATES_KEY, SavedLaureatesService } from './saved-laureates.service';

describe('SavedLaureatesService', () => {
  const sample: LaureateEntry = {
    uid: '2024-phy-1037',
    id: '1037',
    name: 'Geoffrey Hinton',
    fullName: 'Geoffrey E. Hinton',
    isOrganization: false,
    portion: '1/2',
    motivation: 'for foundational discoveries in machine learning',
    awardYear: '2024',
    dateAwarded: '2024-10-08',
    categoryCode: 'phy',
    categoryLabel: 'Física',
    prizeAmount: 11000000,
    prizeAmountAdjusted: 11000000,
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('salva e remove laureados com persistência em localStorage', () => {
    const service = TestBed.inject(SavedLaureatesService);
    expect(service.savedCount()).toBe(0);

    expect(service.toggleSave(sample)).toBe(true);
    expect(service.isSaved(sample.uid)).toBe(true);
    expect(JSON.parse(localStorage.getItem(SAVED_LAUREATES_KEY) || '[]')).toHaveLength(1);

    expect(service.toggleSave(sample)).toBe(false);
    expect(service.isSaved(sample.uid)).toBe(false);
    expect(service.savedCount()).toBe(0);
  });

  it('hidrata coleção a partir de dados salvos no localStorage', () => {
    localStorage.setItem(SAVED_LAUREATES_KEY, JSON.stringify([sample]));
    const service = TestBed.inject(SavedLaureatesService);
    expect(service.savedCount()).toBe(1);
    expect(service.isSaved(sample.uid)).toBe(true);
  });

  it('lida com JSON inválido sem quebrar a inicialização', () => {
    localStorage.setItem(SAVED_LAUREATES_KEY, '{corrompido');
    const service = TestBed.inject(SavedLaureatesService);
    expect(service.savedLaureates()).toEqual([]);
  });

  it('limpa todos os laureados salvos', () => {
    const service = TestBed.inject(SavedLaureatesService);
    service.toggleSave(sample);
    service.clearAll();
    expect(service.savedCount()).toBe(0);
  });
});
