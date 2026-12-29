import {
  Bookmark,
  Clock,
  MapPin,
  Pencil,
  Play,
  Sparkles,
  Star,
  Trash2,
  Zap,
  Lock,
} from 'lucide-react';
import {
  CATEGORY_META,
  ENERGY_LABELS,
  PLACE_LABELS,
  type Activity,
} from '../types';
import { CategoryIcon } from './CategoryIcon';

interface ActivityCardProps {
  activity: Activity;
  isSaved: boolean;
  isOwner: boolean;
  onStart: (activity: Activity) => void;
  onToggleSave: (activity: Activity) => void;
  onEdit?: (activity: Activity) => void;
  onDelete?: (activity: Activity) => void;
}

export function ActivityCard({
  activity,
  isSaved,
  isOwner,
  onStart,
  onToggleSave,
  onEdit,
  onDelete,
}: ActivityCardProps) {
  const cat = CATEGORY_META[activity.category];

  return (
    <article className="activity-card">
      <div>
        <div className="card-top">
          <span
            className="category-badge"
            style={{
              backgroundColor: cat.bgTint,
              borderColor: cat.borderTint,
              color: cat.inkTint,
            }}
          >
            <CategoryIcon category={activity.category} size={14} />
            {cat.shortLabel}
          </span>

          <div className="card-owner-actions">
            {!activity.isPublic && (
              <span
                className="meta-item"
                title="กิจกรรมส่วนตัว (เห็นเฉพาะคุณ)"
                style={{ fontSize: '0.78rem', marginRight: '0.25rem' }}
              >
                <Lock size={13} aria-hidden="true" />
                ส่วนตัว
              </span>
            )}
            {isOwner && !activity.isCurated && onEdit && (
              <button
                type="button"
                className="bookmark-btn"
                onClick={() => onEdit(activity)}
                aria-label={`แก้ไขกิจกรรม ${activity.title}`}
                title="แก้ไข"
              >
                <Pencil size={15} strokeWidth={1.8} />
              </button>
            )}
            {isOwner && !activity.isCurated && onDelete && (
              <button
                type="button"
                className="bookmark-btn"
                onClick={() => onDelete(activity)}
                aria-label={`ลบกิจกรรม ${activity.title}`}
                title="ลบ"
              >
                <Trash2 size={15} strokeWidth={1.8} />
              </button>
            )}
            <button
              type="button"
              className="bookmark-btn"
              aria-pressed={isSaved}
              aria-label={isSaved ? `ยกเลิกบันทึก ${activity.title}` : `บันทึก ${activity.title}`}
              title={isSaved ? 'บันทึกไว้แล้ว' : 'บันทึกไว้ทำทีหลัง'}
              onClick={() => onToggleSave(activity)}
            >
              <Bookmark
                size={16}
                strokeWidth={1.9}
                fill={isSaved ? 'currentColor' : 'none'}
              />
            </button>
          </div>
        </div>

        <h3 className="card-title">{activity.title}</h3>
        <p className="card-summary">{activity.summary}</p>

        <div className="benefit-line">
          <Sparkles size={14} strokeWidth={2} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
          <span>{activity.benefitTag}</span>
        </div>
      </div>

      <div>
        <div className="meta-row">
          <span className="meta-item tabular">
            <Clock size={14} strokeWidth={1.8} aria-hidden="true" />
            {activity.durationMinutes} นาที
          </span>
          <span className="meta-item">
            <MapPin size={14} strokeWidth={1.8} aria-hidden="true" />
            {PLACE_LABELS[activity.place]}
          </span>
          <span className="meta-item">
            <Zap size={14} strokeWidth={1.8} aria-hidden="true" />
            {ENERGY_LABELS[activity.energy]}
          </span>
        </div>

        <div className="card-footer" style={{ marginTop: '0.85rem' }}>
          <div
            className="fun-stars"
            aria-label={`ความสนุก ${activity.funScore} จาก 5 ดาว`}
            title={`ความสนุก ${activity.funScore}/5`}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={14}
                strokeWidth={1.8}
                fill={i < activity.funScore ? 'currentColor' : 'none'}
                opacity={i < activity.funScore ? 1 : 0.35}
                aria-hidden="true"
              />
            ))}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            style={{ padding: '0.48rem 0.98rem', fontSize: '0.87rem' }}
            onClick={() => onStart(activity)}
          >
            <Play size={14} fill="currentColor" aria-hidden="true" />
            เริ่มทำเลย
          </button>
        </div>
      </div>
    </article>
  );
}

interface FeaturedSpotlightProps {
  activity: Activity;
  isSaved: boolean;
  onStart: (activity: Activity) => void;
  onToggleSave: (activity: Activity) => void;
}

export function FeaturedSpotlight({
  activity,
  isSaved,
  onStart,
  onToggleSave,
}: FeaturedSpotlightProps) {
  const cat = CATEGORY_META[activity.category];

  return (
    <section className="featured-band" aria-label="กิจกรรมแนะนำสำหรับตอนนี้">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
          <span
            className="category-badge"
            style={{
              backgroundColor: cat.bgTint,
              borderColor: cat.borderTint,
              color: cat.inkTint,
            }}
          >
            <CategoryIcon category={activity.category} size={14} />
            แนะนำตอนนี้ • {cat.label}
          </span>
          <span className="meta-item tabular" style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            <Clock size={14} aria-hidden="true" />
            {activity.durationMinutes} นาที
          </span>
          <span className="meta-item" style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            <MapPin size={14} aria-hidden="true" />
            {PLACE_LABELS[activity.place]}
          </span>
        </div>

        <h2 className="featured-heading">{activity.title}</h2>
        <p className="card-summary" style={{ maxWidth: '58ch' }}>
          {activity.summary}
        </p>

        <div className="benefit-line" style={{ marginTop: '0.9rem' }}>
          <Sparkles size={14} strokeWidth={2} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
          <span>ประโยชน์ที่ได้: {activity.benefitTag}</span>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '1.15rem' }}>
          <button type="button" className="btn btn-primary" onClick={() => onStart(activity)}>
            <Play size={15} fill="currentColor" aria-hidden="true" />
            เริ่มทำพร้อมตัวจับเวลา
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            aria-pressed={isSaved}
            onClick={() => onToggleSave(activity)}
          >
            <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
            {isSaved ? 'บันทึกไว้แล้ว' : 'บันทึกไว้ทำทีหลัง'}
          </button>
        </div>
      </div>

      <div className="featured-steps">
        <p className="featured-steps-title">เริ่มง่ายๆ ใน {activity.steps.length} ขั้นตอน</p>
        <ol>
          {activity.steps.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
