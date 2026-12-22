import { shiftIsoDate } from '../../lib/finance.mjs';
import { EN_COPY } from './en';
import { ID_COPY } from './id';
import type { LanguageCode, LanguageOption, SmartSpendCopy } from './types';

export type { LanguageCode, LanguageOption, SmartSpendCopy } from './types';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'id', shortLabel: 'ID', nativeLabel: 'Bahasa Indonesia' },
  { code: 'en', shortLabel: 'EN', nativeLabel: 'English' },
];

export const DICTIONARIES: Record<LanguageCode, SmartSpendCopy> = {
  id: ID_COPY,
  en: EN_COPY,
};

const DEFAULT_CATEGORY_EN_MAP: Record<string, string> = {
  'Gaji / Uang Saku': 'Salary / Allowance',
  'Bonus / Freelance': 'Bonus / Freelance',
  'Makan & Minum': 'Food & Drinks',
  Transportasi: 'Transport',
  'Belanja & Kebutuhan': 'Shopping & Essentials',
  'Hiburan & Jajan': 'Fun & Snacks',
  'Tagihan & Kampus': 'Bills & Campus',
  Lainnya: 'Other',
};

export function localizeCategoryName(name: string, lang: LanguageCode): string {
  if (lang === 'en') {
    return DEFAULT_CATEGORY_EN_MAP[name] || name;
  }
  return name;
}

export function getLocalizedLevelTitle(
  level: number,
  fallbackTitle: string,
  t: SmartSpendCopy
): string {
  return t.levels[level] || fallbackTitle;
}

export function getLocalizedQuestText(
  quest: { id: string; title: string; description: string },
  t: SmartSpendCopy
): { title: string; description: string } {
  return t.questsCatalog[quest.id] || { title: quest.title, description: quest.description };
}

export function getLocalizedBadgeText(
  badge: { id: string; title: string; description: string },
  t: SmartSpendCopy
): { title: string; description: string } {
  return t.badgesCatalog[badge.id] || { title: badge.title, description: badge.description };
}

export function getLocalizedDayLabel(isoDate: string, t: SmartSpendCopy): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dow = new Date(Date.UTC(y, (m || 1) - 1, d || 1)).getUTCDay();
  return t.shortDays[dow] || '';
}

export function formatLocalizedMonth(monthKey: string, t: SmartSpendCopy): string {
  const [y, m] = monthKey.split('-').map(Number);
  return `${t.months[(m || 1) - 1] || t.months[0]} ${y}`;
}

export function formatLocalizedDateHeading(
  isoDate: string,
  todayIso: string,
  t: SmartSpendCopy
): string {
  if (isoDate === todayIso) return t.common.today;
  if (isoDate === shiftIsoDate(todayIso, -1)) return t.common.yesterday;
  const [y, m, d] = isoDate.split('-').map(Number);
  const monthShort = (t.months[(m || 1) - 1] || t.months[0]).slice(0, 3);
  return `${d} ${monthShort} ${y}`;
}

export function formatQuickAmountChip(amount: number, lang: LanguageCode): string {
  const k = amount / 1000;
  return lang === 'en' ? `+${k}k` : `+${k}rb`;
}
