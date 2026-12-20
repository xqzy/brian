import {
  Bath,
  Bed,
  BookOpen,
  Droplets,
  Flower2,
  Home,
  Lamp,
  Shirt,
  Sofa,
  Sparkles,
  Sprout,
  Sun,
  Utensils,
  Wrench,
} from 'lucide-react';

export const GROUP_ICONS = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'utensils', label: 'Kitchen', Icon: Utensils },
  { id: 'sofa', label: 'Living', Icon: Sofa },
  { id: 'droplets', label: 'Bath', Icon: Droplets },
  { id: 'bath', label: 'Tub', Icon: Bath },
  { id: 'bed', label: 'Bed', Icon: Bed },
  { id: 'sprout', label: 'Garden', Icon: Sprout },
  { id: 'flower', label: 'Plants', Icon: Flower2 },
  { id: 'shirt', label: 'Laundry', Icon: Shirt },
  { id: 'lamp', label: 'Study', Icon: Lamp },
  { id: 'book', label: 'Admin', Icon: BookOpen },
  { id: 'wrench', label: 'Maintenance', Icon: Wrench },
  { id: 'sparkles', label: 'Care', Icon: Sparkles },
  { id: 'sun', label: 'Attic/Out', Icon: Sun },
] as const;

export const ORGANIC_COLORS = [
  '#6B8F71', // sage
  '#C77D5E', // terracotta
  '#C88A55', // ochre
  '#6F93A6', // slate blue
  '#9D829E', // heather plum
  '#6E9162', // meadow moss
  '#B38867', // warm walnut
  '#B87478', // rose clay
];

export const MEMBER_EMOJIS = ['🌿', '🌻', '🍂', '🌙', '🌾', '🐝', '🕊️', '🌲'];

export function GroupIcon({ name, className = 'w-4 h-4' }: { name: string; className?: string }) {
  const entry = GROUP_ICONS.find((g) => g.id === name) || GROUP_ICONS[0];
  const Icon = entry.Icon;
  return <Icon className={className} strokeWidth={1.8} />;
}
