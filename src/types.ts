export type ActivityCategory =
  | 'upskill'
  | 'creative'
  | 'fitness'
  | 'organize'
  | 'mindful'
  | 'social';

export type MediaType = 'manga' | 'anime' | 'movie' | 'series';

export type MediaGenre =
  | 'action'
  | 'feelgood'
  | 'thriller'
  | 'scifi_fantasy'
  | 'romcom'
  | 'drama_inspire';

export type TrackableCategory = ActivityCategory | MediaType;

export type ActivityPlace = 'home' | 'outside' | 'anywhere';
export type ActivityEnergy = 'low' | 'medium' | 'high';
export type ActivityCost = 'free' | 'low' | 'medium';

export interface Activity {
  id: string;
  ownerId: string;
  isCurated: boolean;
  isPublic: boolean;
  title: string;
  summary: string;
  category: ActivityCategory;
  durationMinutes: number;
  place: ActivityPlace;
  energy: ActivityEnergy;
  cost: ActivityCost;
  benefitTag: string;
  funScore: number;
  steps: string[];
  createdAtMs: number;
  updatedAtMs: number;
}

export interface MediaItem {
  id: string;
  ownerId: string;
  isCurated: boolean;
  isPublic: boolean;
  mediaType: MediaType;
  genre: MediaGenre;
  title: string;
  originLabel: string;
  summary: string;
  highlight: string;
  lengthLabel: string;
  durationMinutes: number;
  funScore: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface SavedActivity {
  id: string;
  ownerId: string;
  activityId: string;
  activityTitle: string;
  category: TrackableCategory;
  durationMinutes: number;
  savedAtMs: number;
}

export interface ActivityLog {
  id: string;
  ownerId: string;
  activityId: string;
  activityTitle: string;
  category: TrackableCategory;
  durationMinutes: number;
  funRating: number;
  note: string;
  completedAtMs: number;
}

export interface CategoryMeta {
  id: TrackableCategory;
  label: string;
  shortLabel: string;
  description: string;
  accent: string;
  bgTint: string;
  borderTint: string;
  inkTint: string;
}

export const CATEGORY_META: Record<ActivityCategory, CategoryMeta> = {
  upskill: {
    id: 'upskill',
    label: 'อัปสกิลความรู้',
    shortLabel: 'อัปสกิล',
    description: 'ฝึกทักษะใหม่ ภาษา และมุมมองที่ต่อยอดได้จริง',
    accent: '#255C8A',
    bgTint: '#EBF3FA',
    borderTint: '#C3DAEE',
    inkTint: '#1B4568',
  },
  creative: {
    id: 'creative',
    label: 'สร้างสรรค์ & ศิลปะ',
    shortLabel: 'สร้างสรรค์',
    description: 'วาดเล่น ทำอาหาร ชงเครื่องดื่ม และจุดประกายไอเดีย',
    accent: '#D95427',
    bgTint: '#FDF0EB',
    borderTint: '#F4C9BA',
    inkTint: '#9E3815',
  },
  fitness: {
    id: 'fitness',
    label: 'สุขภาพ & ขยับตัว',
    shortLabel: 'ขยับตัว',
    description: 'ยืดเหยียด เดินเล่น และเติมพลังให้ร่างกายสดชื่น',
    accent: '#2D6A4F',
    bgTint: '#EBF6F0',
    borderTint: '#BEE0CE',
    inkTint: '#1F4D39',
  },
  organize: {
    id: 'organize',
    label: 'จัดระเบียบชีวิต',
    shortLabel: 'จัดระเบียบ',
    description: 'เคลียร์พื้นที่ โต๊ะ มือถือ และเรื่องค้างคาให้โล่งใจ',
    accent: '#9C6812',
    bgTint: '#FBF5E6',
    borderTint: '#EAD6A8',
    inkTint: '#754D0C',
  },
  mindful: {
    id: 'mindful',
    label: 'พักใจฮีลลิ่ง',
    shortLabel: 'พักใจ',
    description: 'ชะลอจังหวะ ดูแลใจ อ่านหนังสือ และชาร์จพลังเงียบๆ',
    accent: '#6F4278',
    bgTint: '#F6EFF8',
    borderTint: '#DBC4E0',
    inkTint: '#522E59',
  },
  social: {
    id: 'social',
    label: 'สังคม & ความสัมพันธ์',
    shortLabel: 'ความสัมพันธ์',
    description: 'เชื่อมใจกับเพื่อน ครอบครัว และเปิดโลกนอกหน้าจอ',
    accent: '#B84255',
    bgTint: '#FCEFF1',
    borderTint: '#F0C2CA',
    inkTint: '#8B2E3E',
  },
};

export const MEDIA_TYPE_META: Record<MediaType, CategoryMeta> = {
  manga: {
    id: 'manga',
    label: 'มังงะ & มังฮวา',
    shortLabel: 'มังงะ/มังฮวา',
    description: 'การ์ตูนญี่ปุ่นและเว็บตูนเกาหลี อ่านเพลินลายเส้นจัดเต็ม',
    accent: '#C94A2A',
    bgTint: '#FEF0EB',
    borderTint: '#F5C9BB',
    inkTint: '#943219',
  },
  anime: {
    id: 'anime',
    label: 'อนิเมะ',
    shortLabel: 'อนิเมะ',
    description: 'งานภาพละมุน แอ็กชันเดือด และเรื่องราวสุดประทับใจ',
    accent: '#3B5BA9',
    bgTint: '#EDF2FC',
    borderTint: '#C4D4F2',
    inkTint: '#253D78',
  },
  movie: {
    id: 'movie',
    label: 'หนัง',
    shortLabel: 'หนัง',
    description: 'ภาพยนตร์จบในตอน เต็มอิ่มครบทุกอารมณ์ในคืนเดียว',
    accent: '#9A631A',
    bgTint: '#FBF4E6',
    borderTint: '#E9D2A8',
    inkTint: '#6F450F',
  },
  series: {
    id: 'series',
    label: 'ซีรีส์',
    shortLabel: 'ซีรีส์',
    description: 'ซีรีส์เกาหลี ญี่ปุ่น ฝรั่ง และไทย ชวนติดตามแบบวางไม่ลง',
    accent: '#7D3C6B',
    bgTint: '#F8EFF6',
    borderTint: '#DFC3D8',
    inkTint: '#59264B',
  },
};

export const ALL_TRACKABLE_META: Record<TrackableCategory, CategoryMeta> = {
  ...CATEGORY_META,
  ...MEDIA_TYPE_META,
};

export const MEDIA_TYPE_LIST: CategoryMeta[] = Object.values(MEDIA_TYPE_META);

export interface GenreMeta {
  id: MediaGenre;
  label: string;
  shortLabel: string;
}

export const MEDIA_GENRE_META: Record<MediaGenre, GenreMeta> = {
  action: { id: 'action', label: 'แอ็กชัน & ผจญภัย', shortLabel: 'แอ็กชัน' },
  feelgood: { id: 'feelgood', label: 'อบอุ่นใจ & ฮีลลิ่ง', shortLabel: 'ฮีลลิ่ง' },
  thriller: { id: 'thriller', label: 'สืบสวน & ระทึกขวัญ', shortLabel: 'สืบสวน/ระทึก' },
  scifi_fantasy: { id: 'scifi_fantasy', label: 'ไซไฟ & แฟนตาซี', shortLabel: 'ไซไฟ/แฟนตาซี' },
  romcom: { id: 'romcom', label: 'โรแมนติก & คอมเมดี้', shortLabel: 'รอมคอม' },
  drama_inspire: { id: 'drama_inspire', label: 'ชีวิต & แรงบันดาลใจ', shortLabel: 'แรงบันดาลใจ' },
};

export const MEDIA_GENRE_LIST: GenreMeta[] = Object.values(MEDIA_GENRE_META);

export const CATEGORY_LIST: CategoryMeta[] = Object.values(CATEGORY_META);

export const PLACE_LABELS: Record<ActivityPlace, string> = {
  home: 'อยู่บ้าน',
  outside: 'ออกไปข้างนอก',
  anywhere: 'ทำได้ทุกที่',
};

export const ENERGY_LABELS: Record<ActivityEnergy, string> = {
  low: 'ชิลๆ พลังน้อย',
  medium: 'กำลังดี',
  high: 'คึกคัก พลังเต็ม',
};

export const COST_LABELS: Record<ActivityCost, string> = {
  free: 'ฟรี ไม่มีค่าใช้จ่าย',
  low: 'งบเบาๆ',
  medium: 'งบปานกลาง',
};

export const TIME_FILTER_OPTIONS = [
  { id: 'all', label: 'ทุกช่วงเวลา', maxMinutes: Infinity },
  { id: '10', label: 'ไม่เกิน 10 นาที', maxMinutes: 10 },
  { id: '20', label: 'ไม่เกิน 20 นาที', maxMinutes: 20 },
  { id: '30', label: 'ไม่เกิน 30 นาที', maxMinutes: 30 },
  { id: '60', label: '1 ชั่วโมงขึ้นไป', minMinutes: 45, maxMinutes: Infinity },
] as const;

export type TimeFilterId = (typeof TIME_FILTER_OPTIONS)[number]['id'];

export function mediaItemToSessionActivity(item: MediaItem): Activity {
  const genreLabel = MEDIA_GENRE_META[item.genre].label;
  const typeLabel = MEDIA_TYPE_META[item.mediaType].label;
  return {
    id: item.id,
    ownerId: item.ownerId,
    isCurated: item.isCurated,
    isPublic: item.isPublic,
    title: item.title,
    summary: item.summary,
    category: 'mindful',
    durationMinutes: item.durationMinutes,
    place: 'home',
    energy: 'low',
    cost: 'free',
    benefitTag: item.highlight,
    funScore: item.funScore,
    steps: [
      `เตรียมเครื่องดื่มหรือขนมเบาๆ ก่อนเริ่มเปิดดู/อ่าน (${typeLabel} • ${genreLabel})`,
      `ตั้งเวลาพักผ่อนรอบนี้ ${item.durationMinutes} นาทีเพื่อความสมดุลไม่โต้รุ่ง`,
      'ปิดแจ้งเตือนที่ไม่จำเป็นเพื่อให้ดื่มด่ำกับเนื้อเรื่องเต็มที่',
      'จบตอนหรือจบเรื่องแล้วจดความประทับใจสั้นๆ เก็บไว้ในบันทึกของคุณ',
    ],
    createdAtMs: item.createdAtMs,
    updatedAtMs: item.updatedAtMs,
  };
}
