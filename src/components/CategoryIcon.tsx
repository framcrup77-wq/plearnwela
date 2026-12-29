import {
  BookOpen,
  Palette,
  Activity as PulseIcon,
  FolderCheck,
  Leaf,
  Users,
} from 'lucide-react';
import type { ActivityCategory } from '../types';

interface CategoryIconProps {
  category: ActivityCategory;
  size?: number;
}

export function CategoryIcon({ category, size = 15 }: CategoryIconProps) {
  switch (category) {
    case 'upskill':
      return <BookOpen size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'creative':
      return <Palette size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'fitness':
      return <PulseIcon size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'organize':
      return <FolderCheck size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'mindful':
      return <Leaf size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'social':
      return <Users size={size} strokeWidth={1.9} aria-hidden="true" />;
  }
}
