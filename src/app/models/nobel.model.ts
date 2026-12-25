export type NobelCategoryCode = 'all' | 'phy' | 'che' | 'med' | 'lit' | 'pea' | 'eco';

export interface LocalizedText {
  en?: string;
  no?: string;
  se?: string;
}

export interface NobelApiLaureate {
  id: string;
  knownName?: LocalizedText;
  fullName?: LocalizedText;
  orgName?: LocalizedText;
  portion?: string;
  sortOrder?: string;
  motivation?: LocalizedText;
}

export interface NobelApiPrize {
  awardYear: string;
  category: LocalizedText;
  categoryFullName?: LocalizedText;
  dateAwarded?: string;
  prizeAmount?: number;
  prizeAmountAdjusted?: number;
  topMotivation?: LocalizedText;
  laureates?: NobelApiLaureate[];
}

export interface NobelApiResponse {
  nobelPrizes: NobelApiPrize[];
  meta?: {
    offset: number;
    limit: number;
    count: number;
  };
}

export interface LaureateEntry {
  uid: string;
  id: string;
  name: string;
  fullName: string;
  isOrganization: boolean;
  portion: string;
  motivation: string;
  awardYear: string;
  dateAwarded: string | null;
  categoryCode: Exclude<NobelCategoryCode, 'all'>;
  categoryLabel: string;
  prizeAmount: number;
  prizeAmountAdjusted: number;
}

export interface NobelPrizeItem {
  key: string;
  awardYear: string;
  categoryCode: Exclude<NobelCategoryCode, 'all'>;
  categoryLabel: string;
  dateAwarded: string | null;
  prizeAmount: number;
  prizeAmountAdjusted: number;
  topMotivation: string | null;
  laureates: LaureateEntry[];
}

export interface NobelQueryResult {
  prizes: NobelPrizeItem[];
  totalCount: number;
  offset: number;
  limit: number;
}

export interface CategoryStat {
  code: Exclude<NobelCategoryCode, 'all'>;
  label: string;
  count: number;
  percentage: number;
  color: string;
}

export interface DecadeOption {
  key: string;
  label: string;
  yearFrom: number | null;
  yearTo: number | null;
}

export type ArchiveView = 'archive' | 'saved';

export const CATEGORY_TABS: readonly { code: NobelCategoryCode; label: string }[] = [
  { code: 'all', label: 'Todas' },
  { code: 'phy', label: 'Física' },
  { code: 'che', label: 'Química' },
  { code: 'med', label: 'Medicina' },
  { code: 'lit', label: 'Literatura' },
  { code: 'pea', label: 'Paz' },
  { code: 'eco', label: 'Economia' },
];

export const DECADE_OPTIONS: readonly DecadeOption[] = [
  { key: 'all', label: 'Todas as décadas', yearFrom: null, yearTo: null },
  { key: '2020s', label: 'Anos 2020 (2020–2029)', yearFrom: 2020, yearTo: 2029 },
  { key: '2010s', label: 'Anos 2010 (2010–2019)', yearFrom: 2010, yearTo: 2019 },
  { key: '2000s', label: 'Anos 2000 (2000–2009)', yearFrom: 2000, yearTo: 2009 },
  { key: '1990s', label: 'Anos 1990 (1990–1999)', yearFrom: 1990, yearTo: 1999 },
  { key: '1980s', label: 'Anos 1980 (1980–1989)', yearFrom: 1980, yearTo: 1989 },
  { key: '1970s', label: 'Anos 1970 (1970–1979)', yearFrom: 1970, yearTo: 1979 },
  { key: '1950-1969', label: '1950 – 1969', yearFrom: 1950, yearTo: 1969 },
  { key: '1901-1949', label: '1901 – 1949', yearFrom: 1901, yearTo: 1949 },
];
