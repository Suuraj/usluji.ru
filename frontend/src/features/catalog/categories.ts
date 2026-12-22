import patterns from '../../../../backend/internal/catalog/categories.json';
import {
  Bike,
  Boxes,
  GraduationCap,
  LayoutGrid,
  Monitor,
  PawPrint,
  Sparkles,
  Truck,
  Wrench,
} from 'lucide-react';
import type { Order, Profile } from '@/shared/api';

export const allCategories = { id: '', label: 'Все', Icon: LayoutGrid };
const other = {
  id: 'other',
  label: 'Другое',
  Icon: Boxes,
  tone: 'bg-rose-100 text-rose-800',
  pattern: new RegExp(patterns.other, 'iu'),
};

export const categories = [
  {
    id: 'repair',
    label: 'Ремонт',
    Icon: Wrench,
    tone: 'bg-orange-100 text-orange-800',
    pattern: new RegExp(patterns.repair, 'iu'),
  },
  {
    id: 'cleaning',
    label: 'Уборка',
    Icon: Sparkles,
    tone: 'bg-emerald-100 text-emerald-800',
    pattern: new RegExp(patterns.cleaning, 'iu'),
  },
  {
    id: 'delivery',
    label: 'Доставка',
    Icon: Bike,
    tone: 'bg-violet-100 text-violet-800',
    pattern: new RegExp(patterns.delivery, 'iu'),
  },
  {
    id: 'moving',
    label: 'Перевозки',
    Icon: Truck,
    tone: 'bg-sky-100 text-sky-800',
    pattern: new RegExp(patterns.moving, 'iu'),
  },
  {
    id: 'tech',
    label: 'IT и техника',
    Icon: Monitor,
    tone: 'bg-indigo-100 text-indigo-800',
    pattern: new RegExp(patterns.tech, 'iu'),
  },
  {
    id: 'study',
    label: 'Обучение',
    Icon: GraduationCap,
    tone: 'bg-amber-100 text-amber-900',
    pattern: new RegExp(patterns.study, 'iu'),
  },
  {
    id: 'pets',
    label: 'Животные',
    Icon: PawPrint,
    tone: 'bg-pink-100 text-pink-800',
    pattern: new RegExp(patterns.pets, 'iu'),
  },
  other,
];

function bestMatch(text: string) {
  let first = Infinity;
  let match;
  for (const category of categories) {
    const index = text.search(category.pattern);
    if (index >= 0 && index < first) {
      match = category;
      first = index;
    }
  }
  return match;
}

export function categoryOf(item: Order | Profile) {
  return (
    bestMatch(('title' in item ? item.title : item.role) ?? '') ??
    bestMatch(item.description ?? '') ??
    other
  );
}
