import {
  Car,
  Coffee,
  Receipt,
  ShoppingBag,
  Sparkles,
  Tag,
  Utensils,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { TransactionType } from '../../lib/finance.mjs';

export interface CategoryVisual {
  Icon: LucideIcon;
  bg: string;
  text: string;
  ring: string;
  hex: string;
}

const ICON_MAP: Record<string, CategoryVisual> = {
  wallet: {
    Icon: Wallet,
    bg: 'bg-emerald-100 dark:bg-emerald-500/20',
    text: 'text-emerald-700 dark:text-emerald-300',
    ring: 'ring-emerald-200 dark:ring-emerald-400/30',
    hex: '#10B981',
  },
  sparkles: {
    Icon: Sparkles,
    bg: 'bg-amber-100 dark:bg-amber-500/20',
    text: 'text-amber-700 dark:text-amber-300',
    ring: 'ring-amber-200 dark:ring-amber-400/30',
    hex: '#FFC800',
  },
  utensils: {
    Icon: Utensils,
    bg: 'bg-orange-100 dark:bg-orange-500/20',
    text: 'text-orange-700 dark:text-orange-300',
    ring: 'ring-orange-200 dark:ring-orange-400/30',
    hex: '#FF9600',
  },
  car: {
    Icon: Car,
    bg: 'bg-sky-100 dark:bg-sky-500/20',
    text: 'text-sky-700 dark:text-sky-300',
    ring: 'ring-sky-200 dark:ring-sky-400/30',
    hex: '#1CB0F6',
  },
  'shopping-bag': {
    Icon: ShoppingBag,
    bg: 'bg-pink-100 dark:bg-pink-500/20',
    text: 'text-pink-700 dark:text-pink-300',
    ring: 'ring-pink-200 dark:ring-pink-400/30',
    hex: '#FF6B9D',
  },
  coffee: {
    Icon: Coffee,
    bg: 'bg-violet-100 dark:bg-violet-500/20',
    text: 'text-violet-700 dark:text-violet-300',
    ring: 'ring-violet-200 dark:ring-violet-400/30',
    hex: '#CE82FF',
  },
  receipt: {
    Icon: Receipt,
    bg: 'bg-indigo-100 dark:bg-indigo-500/20',
    text: 'text-indigo-700 dark:text-indigo-300',
    ring: 'ring-indigo-200 dark:ring-indigo-400/30',
    hex: '#818CF8',
  },
};

export const CHART_PALETTE = [
  '#FF9600', // streak orange
  '#1CB0F6', // freeze sky
  '#CE82FF', // level violet
  '#FF6B9D', // vivid pink
  '#58CC02', // duolingo green
  '#FFC800', // coin gold
  '#818CF8', // indigo
];

export function getCategoryVisual(
  iconName?: string | null,
  type?: TransactionType,
  categoryName?: string
): CategoryVisual {
  if (iconName && ICON_MAP[iconName]) {
    return ICON_MAP[iconName];
  }
  const lower = (categoryName || '').toLowerCase();
  if (lower.includes('makan') || lower.includes('minum')) return ICON_MAP.utensils;
  if (lower.includes('transport') || lower.includes('bensin')) return ICON_MAP.car;
  if (lower.includes('kopi') || lower.includes('hiburan') || lower.includes('jajan')) return ICON_MAP.coffee;
  if (lower.includes('belanja')) return ICON_MAP['shopping-bag'];
  if (lower.includes('tagihan') || lower.includes('kampus') || lower.includes('kos')) return ICON_MAP.receipt;
  if (type === 'pemasukan') return ICON_MAP.wallet;

  return {
    Icon: Tag,
    bg: 'bg-teal-100 dark:bg-teal-500/20',
    text: 'text-teal-700 dark:text-teal-300',
    ring: 'ring-teal-200 dark:ring-teal-400/30',
    hex: '#2DD4BF',
  };
}
