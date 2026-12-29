export type ActivityCategory =
  | 'upskill'
  | 'creative'
  | 'fitness'
  | 'organize'
  | 'mindful'
  | 'social';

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

export interface SavedActivity {
  id: string;
  ownerId: string;
  activityId: string;
  activityTitle: string;
  category: ActivityCategory;
  durationMinutes: number;
  savedAtMs: number;
}

export interface ActivityLog {
  id: string;
  ownerId: string;
  activityId: string;
  activityTitle: string;
  category: ActivityCategory;
  durationMinutes: number;
  funRating: number;
  note: string;
  completedAtMs: number;
}

export interface CategoryMeta {
  id: ActivityCategory;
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
