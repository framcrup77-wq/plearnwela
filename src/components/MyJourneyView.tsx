import {
  Award,
  Bookmark,
  CalendarCheck2,
  Clock,
  Flame,
  LogIn,
  Play,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import {
  ALL_TRACKABLE_META,
  CATEGORY_LIST,
  MEDIA_TYPE_LIST,
  type Activity,
  type ActivityLog,
  type MediaItem,
  type SavedActivity,
} from '../types';
import { ActivityCard } from './ActivityCard';
import { CategoryIcon } from './CategoryIcon';

interface MyJourneyViewProps {
  isSignedIn: boolean;
  activities: Activity[];
  mediaItems: MediaItem[];
  savedActivities: SavedActivity[];
  activityLogs: ActivityLog[];
  userId: string | null;
  onSignIn: () => void;
  onStartActivity: (activity: Activity) => void;
  onStartMedia: (item: MediaItem) => void;
  onToggleSave: (activity: Activity) => void;
  onRemoveSavedById: (saved: SavedActivity) => void;
  onDeleteLog: (log: ActivityLog) => void;
  onOpenCreate: () => void;
  onEditActivity: (activity: Activity) => void;
  onDeleteActivity: (activity: Activity) => void;
}

function computeStreakDays(logs: ActivityLog[]): number {
  if (logs.length === 0) return 0;
  const dayKeys = new Set<string>();
  for (const log of logs) {
    const d = new Date(log.completedAtMs);
    dayKeys.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
  }
  const now = new Date();
  let streak = 0;
  for (let offset = 0; offset < 365; offset++) {
    const check = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = `${check.getFullYear()}-${check.getMonth()}-${check.getDate()}`;
    if (dayKeys.has(key)) {
      streak += 1;
    } else if (offset === 0) {
      continue;
    } else {
      break;
    }
  }
  return streak;
}

export function MyJourneyView({
  isSignedIn,
  activities,
  mediaItems,
  savedActivities,
  activityLogs,
  userId,
  onSignIn,
  onStartActivity,
  onStartMedia,
  onToggleSave,
  onRemoveSavedById,
  onDeleteLog,
  onOpenCreate,
  onEditActivity,
  onDeleteActivity,
}: MyJourneyViewProps) {
  if (!isSignedIn) {
    return (
      <section className="empty-state" style={{ marginTop: '1rem', padding: '3.2rem 1.5rem' }}>
        <Award size={40} strokeWidth={1.6} color="var(--accent)" aria-hidden="true" />
        <h2>เก็บสถิติเวลาว่างคุณภาพของคุณไว้ในที่เดียว</h2>
        <p>
          เข้าสู่ระบบด้วย Google เพื่อบันทึกกิจกรรมโปรด รวมถึงลิสต์มังงะ อนิเมะ หนัง และซีรีส์ที่อยากดู
          จดบันทึกหลังทำเสร็จ ดูสมดุลเวลาว่างแต่ละด้าน และสร้างคลังไอเดียส่วนตัวของคุณเอง
        </p>
        <button type="button" className="btn btn-primary" onClick={onSignIn}>
          <LogIn size={16} aria-hidden="true" />
          เข้าสู่ระบบด้วย Google
        </button>
      </section>
    );
  }

  const totalMinutes = activityLogs.reduce((sum, l) => sum + l.durationMinutes, 0);
  const streakDays = computeStreakDays(activityLogs);
  const activityById = new Map(activities.map((a) => [a.id, a]));
  const mediaById = new Map(mediaItems.map((m) => [m.id, m]));
  const savedSet = new Set(savedActivities.map((s) => s.activityId));
  const myCustomActivities = activities.filter(
    (a) => !a.isCurated && a.ownerId === userId
  );

  const allTrackableList = [...CATEGORY_LIST, ...MEDIA_TYPE_LIST];
  const categoryCounts = allTrackableList
    .map((cat) => ({
      ...cat,
      minutes: activityLogs
        .filter((l) => l.category === cat.id)
        .reduce((s, l) => s + l.durationMinutes, 0),
    }))
    .filter((c) => c.minutes > 0);

  const formatThaiDate = (ms: number) =>
    new Intl.DateTimeFormat('th-TH', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));

  return (
    <section aria-label="บันทึกและสถิติเวลาว่างของฉัน">
      <div className="section-head" style={{ marginTop: '0.4rem' }}>
        <div>
          <h1 className="section-title" style={{ fontSize: '1.65rem' }}>
            บันทึกเวลาว่างคุณภาพของฉัน
          </h1>
          <p className="section-meta" style={{ margin: '0.2rem 0 0' }}>
            ทั้งกิจกรรมพัฒนาตัวเองและลิสต์ดู/อ่านเพลินที่คุณบันทึกไว้จะถูกรวมไว้ที่นี่
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onOpenCreate}>
          <Plus size={16} aria-hidden="true" />
          เพิ่มไอเดียกิจกรรมใหม่
        </button>
      </div>

      {/* Stats Strip */}
      <div className="stats-strip">
        <div className="stat-tile">
          <div className="stat-label">
            <Clock size={15} color="var(--accent)" aria-hidden="true" />
            เวลาว่างคุณภาพสะสม
          </div>
          <div className="stat-value tabular">
            {totalMinutes}
            <span className="stat-unit">นาที</span>
          </div>
        </div>

        <div className="stat-tile">
          <div className="stat-label">
            <CalendarCheck2 size={15} color="var(--sage)" aria-hidden="true" />
            กิจกรรมและรอบดู/อ่าน
          </div>
          <div className="stat-value tabular">
            {activityLogs.length}
            <span className="stat-unit">ครั้ง</span>
          </div>
        </div>

        <div className="stat-tile">
          <div className="stat-label">
            <Flame size={15} color="var(--ochre)" aria-hidden="true" />
            ความต่อเนื่อง
          </div>
          <div className="stat-value tabular">
            {streakDays}
            <span className="stat-unit">วันติดกัน</span>
          </div>
        </div>

        <div className="stat-tile">
          <div className="stat-label">
            <Bookmark size={15} color="#255C8A" aria-hidden="true" />
            ลิสต์ที่บันทึกไว้
          </div>
          <div className="stat-value tabular">
            {savedActivities.length}
            <span className="stat-unit">รายการ</span>
          </div>
        </div>
      </div>

      {/* Category Balance Bar */}
      {totalMinutes > 0 && (
        <div className="balance-card">
          <strong style={{ fontSize: '0.98rem' }}>สมดุลเวลาว่างของคุณตามหมวดหมู่</strong>
          <div className="balance-bar" role="img" aria-label="สัดส่วนเวลาว่างตามหมวดหมู่">
            {categoryCounts.map((c) => (
              <div
                key={c.id}
                style={{
                  width: `${(c.minutes / totalMinutes) * 100}%`,
                  backgroundColor: c.accent,
                }}
                title={`${c.label}: ${c.minutes} นาที`}
              />
            ))}
          </div>
          <div className="balance-legend">
            {categoryCounts.map((c) => (
              <span key={c.id} className="tabular">
                <span className="legend-dot" style={{ backgroundColor: c.accent }} />
                {c.shortLabel} ({c.minutes} นาที)
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Two Columns: Saved Bookmarks & Completion Journal */}
      <div className="journey-columns">
        <div className="list-panel">
          <h2>
            <Bookmark size={18} color="var(--accent)" aria-hidden="true" />
            บันทึกไว้ทำ / ดู / อ่านทีหลัง ({savedActivities.length})
          </h2>

          {savedActivities.length === 0 ? (
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.91rem', margin: 0 }}>
              ยังไม่มีรายการที่บันทึกไว้ กดไอคอนคั่นหนังสือบนการ์ดกิจกรรม มังงะ อนิเมะ หนัง หรือซีรีส์ที่ถูกใจได้เลย
            </p>
          ) : (
            <div className="stack-list">
              {savedActivities.map((saved) => {
                const fullAct = activityById.get(saved.activityId);
                const fullMedia = mediaById.get(saved.activityId);
                const cat = ALL_TRACKABLE_META[saved.category] || ALL_TRACKABLE_META.creative;
                return (
                  <div key={saved.id} className="log-row">
                    <div className="log-row-head">
                      <div>
                        <span
                          className="category-badge"
                          style={{
                            backgroundColor: cat.bgTint,
                            borderColor: cat.borderTint,
                            color: cat.inkTint,
                            fontSize: '0.74rem',
                            padding: '0.18rem 0.58rem',
                            marginBottom: '0.35rem',
                          }}
                        >
                          <CategoryIcon category={saved.category} size={12} />
                          {cat.shortLabel} • {saved.durationMinutes} นาที
                        </span>
                        <div className="log-row-title">{saved.activityTitle}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        onClick={() => onRemoveSavedById(saved)}
                        aria-label={`ลบ ${saved.activityTitle} จากรายการที่บันทึก`}
                        title="นำออก"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {(fullAct || fullMedia) && (
                      <div style={{ marginTop: '0.25rem' }}>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: '0.38rem 0.85rem', fontSize: '0.82rem' }}
                          onClick={() => {
                            if (fullAct) onStartActivity(fullAct);
                            else if (fullMedia) onStartMedia(fullMedia);
                          }}
                        >
                          <Play size={13} fill="currentColor" aria-hidden="true" />
                          {fullMedia ? 'เริ่มดู/อ่านเรื่องนี้' : 'เริ่มทำกิจกรรมนี้'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="list-panel">
          <h2>
            <CalendarCheck2 size={18} color="var(--sage)" aria-hidden="true" />
            ประวัติที่ทำสำเร็จ ({activityLogs.length})
          </h2>

          {activityLogs.length === 0 ? (
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.91rem', margin: 0 }}>
              ยังไม่มีประวัติการทำกิจกรรม ลองเลือกกิจกรรมหรือเรื่องที่อยากดู/อ่านแล้วกดเริ่มจับเวลาเพื่อเริ่มต้นบันทึกแรกของคุณ
            </p>
          ) : (
            <div className="stack-list">
              {activityLogs.map((log) => {
                const cat = ALL_TRACKABLE_META[log.category] || ALL_TRACKABLE_META.creative;
                return (
                  <div key={log.id} className="log-row">
                    <div className="log-row-head">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
                          <span
                            className="category-badge"
                            style={{
                              backgroundColor: cat.bgTint,
                              borderColor: cat.borderTint,
                              color: cat.inkTint,
                              fontSize: '0.74rem',
                              padding: '0.18rem 0.58rem',
                            }}
                          >
                            <CategoryIcon category={log.category} size={12} />
                            {cat.shortLabel}
                          </span>
                          <span className="tabular" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                            {log.durationMinutes} นาที • {formatThaiDate(log.completedAtMs)}
                          </span>
                        </div>
                        <div className="log-row-title">{log.activityTitle}</div>
                      </div>

                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        onClick={() => onDeleteLog(log)}
                        aria-label={`ลบบันทึก ${log.activityTitle}`}
                        title="ลบบันทึกนี้"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="fun-stars" aria-label={`ให้คะแนน ${log.funRating} ดาว`}>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={13}
                          fill={idx < log.funRating ? 'currentColor' : 'none'}
                          opacity={idx < log.funRating ? 1 : 0.3}
                          aria-hidden="true"
                        />
                      ))}
                    </div>

                    {log.note && <p className="log-row-note">“{log.note}”</p>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* User's Custom Activities */}
      <div className="section-head">
        <div>
          <h2 className="section-title">ไอเดียกิจกรรมที่คุณสร้างเอง ({myCustomActivities.length})</h2>
          <p className="section-meta" style={{ margin: '0.15rem 0 0' }}>
            แก้ไขหรือจัดการกิจกรรมที่คุณเพิ่มเข้ามาในคลังได้ตลอดเวลา
          </p>
        </div>
      </div>

      {myCustomActivities.length === 0 ? (
        <div className="empty-state">
          <p style={{ marginBottom: '0.9rem' }}>
            คุณยังไม่ได้เพิ่มไอเดียกิจกรรมของตัวเองเลย ลองบันทึกกิจกรรมโปรดที่คุณชอบทำเวลาว่างไว้ใช้สุ่มในอนาคตดูสิ
          </p>
          <button type="button" className="btn btn-secondary" onClick={onOpenCreate}>
            <Plus size={15} aria-hidden="true" />
            เพิ่มไอเดียแรกของคุณ
          </button>
        </div>
      ) : (
        <div className="activity-grid">
          {myCustomActivities.map((act) => (
            <ActivityCard
              key={act.id}
              activity={act}
              isSaved={savedSet.has(act.id)}
              isOwner={true}
              onStart={onStartActivity}
              onToggleSave={onToggleSave}
              onEdit={onEditActivity}
              onDelete={onDeleteActivity}
            />
          ))}
        </div>
      )}
    </section>
  );
}
