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
    bg: 'bg-[#E5F6D6] dark:bg-[#23331A]',
    text: 'text-[#1F5600] dark:text-[#9FE870]',
    ring: 'ring-transparent',
    hex: '#2E7D32',
  },
  sparkles: {
    Icon: Sparkles,
    bg: 'bg-[#FEF0C7] dark:bg-[#332A16]',
    text: 'text-[#9A5B00] dark:text-[#F5C142]',
    ring: 'ring-transparent',
    hex: '#D98A00',
  },
  utensils: {
    Icon: Utensils,
    bg: 'bg-[#FDE8D8] dark:bg-[#332218]',
    text: 'text-[#B54708] dark:text-[#F59E56]',
    ring: 'ring-transparent',
    hex: '#EA6A12',
  },
  car: {
    Icon: Car,
    bg: 'bg-[#E0F2FE] dark:bg-[#192A36]',
    text: 'text-[#0369A1] dark:text-[#60B8F5]',
    ring: 'ring-transparent',
    hex: '#0284C7',
  },
  'shopping-bag': {
    Icon: ShoppingBag,
    bg: 'bg-[#FCE7F3] dark:bg-[#331D29]',
    text: 'text-[#BE185D] dark:text-[#F48FB1]',
    ring: 'ring-transparent',
    hex: '#D6457C',
  },
  coffee: {
    Icon: Coffee,
    bg: 'bg-[#EFE8FA] dark:bg-[#282136]',
    text: 'text-[#6D28D9] dark:text-[#C4A5F7]',
    ring: 'ring-transparent',
    hex: '#7C52CC',
  },
  receipt: {
    Icon: Receipt,
    bg: 'bg-[#E8ECEF] dark:bg-[#252A2E]',
    text: 'text-[#374151] dark:text-[#C4CCD2]',
    ring: 'ring-transparent',
    hex: '#4B6584',
  },
};

export const CHART_PALETTE = [
  '#EA6A12', // warm terracotta orange
  '#0284C7', // crisp sky
  '#7C52CC', // muted plum
  '#D6457C', // berry rose
  '#2E7D32', // botanical green
  '#D98A00', // warm honey
  '#4B6584', // slate blue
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
    bg: 'bg-[#EAE5DB] dark:bg-[#272A2C]',
    text: 'text-[#4B514D] dark:text-[#C5CBC7]',
    ring: 'ring-transparent',
    hex: '#6B7280',
  };
}
