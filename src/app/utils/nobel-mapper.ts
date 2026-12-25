import {
  CategoryStat,
  LaureateEntry,
  NobelApiPrize,
  NobelCategoryCode,
  NobelPrizeItem,
} from '../models/nobel.model';

type ConcreteCategory = Exclude<NobelCategoryCode, 'all'>;

const CATEGORY_META: Record<ConcreteCategory, { label: string; color: string }> = {
  phy: { label: 'Física', color: '#2563eb' },
  che: { label: 'Química', color: '#0d9488' },
  med: { label: 'Medicina', color: '#dc2626' },
  lit: { label: 'Literatura', color: '#7c3aed' },
  pea: { label: 'Paz', color: '#059669' },
  eco: { label: 'Economia', color: '#d97706' },
};

export function resolveCategoryCode(englishName: string | undefined): ConcreteCategory {
  const normalized = (englishName || '').toLowerCase();
  if (normalized.includes('physics')) return 'phy';
  if (normalized.includes('chemistry')) return 'che';
  if (normalized.includes('medicine') || normalized.includes('physiology')) return 'med';
  if (normalized.includes('literature')) return 'lit';
  if (normalized.includes('peace')) return 'pea';
  return 'eco';
}

export function getCategoryLabel(code: ConcreteCategory): string {
  return CATEGORY_META[code].label;
}

export function getCategoryColor(code: ConcreteCategory): string {
  return CATEGORY_META[code].color;
}

export function mapApiPrize(prize: NobelApiPrize): NobelPrizeItem {
  const categoryCode = resolveCategoryCode(prize.category?.en);
  const categoryLabel = getCategoryLabel(categoryCode);
  const awardYear = prize.awardYear || '—';
  const prizeAmount = prize.prizeAmount ?? 0;
  const prizeAmountAdjusted = prize.prizeAmountAdjusted ?? prizeAmount;
  const dateAwarded = prize.dateAwarded || null;

  const laureates: LaureateEntry[] = (prize.laureates || []).map((item) => {
    const isOrganization = Boolean(item.orgName?.en && !item.knownName?.en);
    const name =
      item.knownName?.en || item.orgName?.en || item.fullName?.en || 'Laureado não informado';
    const fullName = item.fullName?.en || item.orgName?.en || name;
    const motivation = (item.motivation?.en || prize.topMotivation?.en || '')
      .replace(/^"|"$/g, '')
      .trim();

    return {
      uid: `${awardYear}-${categoryCode}-${item.id}`,
      id: item.id,
      name,
      fullName,
      isOrganization,
      portion: item.portion || '1',
      motivation: motivation || 'Motivação não registrada na API.',
      awardYear,
      dateAwarded,
      categoryCode,
      categoryLabel,
      prizeAmount,
      prizeAmountAdjusted,
    };
  });

  return {
    key: `${awardYear}-${categoryCode}`,
    awardYear,
    categoryCode,
    categoryLabel,
    dateAwarded,
    prizeAmount,
    prizeAmountAdjusted,
    topMotivation: prize.topMotivation?.en || null,
    laureates,
  };
}

export function computeCategoryStats(prizes: NobelPrizeItem[]): CategoryStat[] {
  const counts: Record<ConcreteCategory, number> = {
    phy: 0,
    che: 0,
    med: 0,
    lit: 0,
    pea: 0,
    eco: 0,
  };

  for (const prize of prizes) {
    counts[prize.categoryCode]++;
  }

  const total = prizes.length;
  const codes: ConcreteCategory[] = ['phy', 'che', 'med', 'lit', 'pea', 'eco'];

  return codes.map((code) => ({
    code,
    label: CATEGORY_META[code].label,
    count: counts[code],
    percentage: total > 0 ? Math.round((counts[code] / total) * 100) : 0,
    color: CATEGORY_META[code].color,
  }));
}

export function formatSekCurrency(amount: number): string {
  if (!amount || amount <= 0) {
    return 'Não informado';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'SEK',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatAwardDate(isoDate: string | null): string {
  if (!isoDate) {
    return 'Data não informada';
  }
  const parsed = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}
