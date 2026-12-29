import {
  Activity as PulseIcon,
  BookMarked,
  BookOpen,
  Clapperboard,
  FolderCheck,
  Leaf,
  MonitorPlay,
  Palette,
  Tv,
  Users,
} from 'lucide-react';
import type { TrackableCategory } from '../types';

interface CategoryIconProps {
  category: TrackableCategory;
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
    case 'manga':
      return <BookMarked size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'anime':
      return <Tv size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'movie':
      return <Clapperboard size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'series':
      return <MonitorPlay size={size} strokeWidth={1.9} aria-hidden="true" />;
  }
}
