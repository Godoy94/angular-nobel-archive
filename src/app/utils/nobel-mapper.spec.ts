import { NobelApiPrize } from '../models/nobel.model';
import {
  computeCategoryStats,
  formatAwardDate,
  formatSekCurrency,
  getCategoryColor,
  getCategoryLabel,
  mapApiPrize,
  resolveCategoryCode,
} from './nobel-mapper';

describe('nobel-mapper utilities', () => {
  it('resolve corretamente todos os códigos de categoria a partir do nome em inglês', () => {
    expect(resolveCategoryCode('Physics')).toBe('phy');
    expect(resolveCategoryCode('Chemistry')).toBe('che');
    expect(resolveCategoryCode('Physiology or Medicine')).toBe('med');
    expect(resolveCategoryCode('Literature')).toBe('lit');
    expect(resolveCategoryCode('Peace')).toBe('pea');
    expect(resolveCategoryCode('Economic Sciences')).toBe('eco');
  });

  it('retorna rótulo em pt-BR e cor para cada categoria', () => {
    expect(getCategoryLabel('phy')).toBe('Física');
    expect(getCategoryLabel('med')).toBe('Medicina');
    expect(getCategoryColor('eco')).toMatch(/^#/);
  });

  it('mapeia prêmio com laureado pessoal e limpa aspas da motivação', () => {
    const apiPrize: NobelApiPrize = {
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
          motivation: { en: '"for foundational discoveries in machine learning"' },
        },
      ],
    };

    const mapped = mapApiPrize(apiPrize);
    expect(mapped.key).toBe('2024-phy');
    expect(mapped.categoryLabel).toBe('Física');
    expect(mapped.laureates).toHaveLength(1);
    expect(mapped.laureates[0].name).toBe('Geoffrey Hinton');
    expect(mapped.laureates[0].isOrganization).toBe(false);
    expect(mapped.laureates[0].motivation).toBe(
      'for foundational discoveries in machine learning',
    );
  });

  it('identifica organização laureada quando orgName está presente', () => {
    const apiPrize: NobelApiPrize = {
      awardYear: '2024',
      category: { en: 'Peace' },
      prizeAmount: 11000000,
      laureates: [
        {
          id: '1043',
          orgName: { en: 'Nihon Hidankyo' },
          portion: '1',
          motivation: { en: 'for efforts to achieve a world free of nuclear weapons' },
        },
      ],
    };

    const mapped = mapApiPrize(apiPrize);
    expect(mapped.laureates[0].isOrganization).toBe(true);
    expect(mapped.laureates[0].name).toBe('Nihon Hidankyo');
  });

  it('calcula estatísticas de distribuição por categoria com percentuais', () => {
    const prizes = [
      mapApiPrize({ awardYear: '2024', category: { en: 'Physics' } }),
      mapApiPrize({ awardYear: '2023', category: { en: 'Physics' } }),
      mapApiPrize({ awardYear: '2024', category: { en: 'Chemistry' } }),
      mapApiPrize({ awardYear: '2024', category: { en: 'Peace' } }),
    ];

    const stats = computeCategoryStats(prizes);
    expect(stats.find((s) => s.code === 'phy')).toMatchObject({ count: 2, percentage: 50 });
    expect(stats.find((s) => s.code === 'che')).toMatchObject({ count: 1, percentage: 25 });
    expect(stats.find((s) => s.code === 'lit')).toMatchObject({ count: 0, percentage: 0 });
  });

  it('formata valores em SEK e trata valores zero ou ausentes', () => {
    expect(formatSekCurrency(11000000)).toContain('11.000.000');
    expect(formatSekCurrency(0)).toBe('Não informado');
  });

  it('formata data do anúncio em pt-BR e trata data nula', () => {
    expect(formatAwardDate('2024-10-08')).toContain('2024');
    expect(formatAwardDate(null)).toBe('Data não informada');
  });
});
