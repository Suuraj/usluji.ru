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
  pattern: new RegExp(patterns.other, 'iu'),
};

export const categories = [
  {
    id: 'repair',
    label: 'Ремонт',
    Icon: Wrench,
    pattern: new RegExp(patterns.repair, 'iu'),
  },
  {
    id: 'cleaning',
    label: 'Уборка',
    Icon: Sparkles,
    pattern: new RegExp(patterns.cleaning, 'iu'),
  },
  {
    id: 'delivery',
    label: 'Доставка',
    Icon: Bike,
    pattern: new RegExp(patterns.delivery, 'iu'),
  },
  {
    id: 'moving',
    label: 'Перевозки',
    Icon: Truck,
    pattern: new RegExp(patterns.moving, 'iu'),
  },
  {
    id: 'tech',
    label: 'IT и техника',
    Icon: Monitor,
    pattern: new RegExp(patterns.tech, 'iu'),
  },
  {
    id: 'study',
    label: 'Обучение',
    Icon: GraduationCap,
    pattern: new RegExp(patterns.study, 'iu'),
  },
  {
    id: 'pets',
    label: 'Животные',
    Icon: PawPrint,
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
