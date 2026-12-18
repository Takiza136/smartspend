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
    bg: 'bg-emerald-100',
    text: 'text-emerald-700',
    ring: 'ring-emerald-200',
    hex: '#10B981',
  },
  sparkles: {
    Icon: Sparkles,
    bg: 'bg-amber-100',
    text: 'text-amber-700',
    ring: 'ring-amber-200',
    hex: '#F59E0B',
  },
  utensils: {
    Icon: Utensils,
    bg: 'bg-orange-100',
    text: 'text-orange-700',
    ring: 'ring-orange-200',
    hex: '#F97316',
  },
  car: {
    Icon: Car,
    bg: 'bg-sky-100',
    text: 'text-sky-700',
    ring: 'ring-sky-200',
    hex: '#0EA5E9',
  },
  'shopping-bag': {
    Icon: ShoppingBag,
    bg: 'bg-pink-100',
    text: 'text-pink-700',
    ring: 'ring-pink-200',
    hex: '#EC4899',
  },
  coffee: {
    Icon: Coffee,
    bg: 'bg-violet-100',
    text: 'text-violet-700',
    ring: 'ring-violet-200',
    hex: '#8B5CF6',
  },
  receipt: {
    Icon: Receipt,
    bg: 'bg-indigo-100',
    text: 'text-indigo-700',
    ring: 'ring-indigo-200',
    hex: '#6366F1',
  },
};

export const CHART_PALETTE = [
  '#F97316', // orange
  '#0EA5E9', // sky
  '#8B5CF6', // violet
  '#EC4899', // pink
  '#10B981', // emerald
  '#F59E0B', // amber
  '#6366F1', // indigo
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
    bg: 'bg-teal-100',
    text: 'text-teal-700',
    ring: 'ring-teal-200',
    hex: '#14B8A6',
  };
}
