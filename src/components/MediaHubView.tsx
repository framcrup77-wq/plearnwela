import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Clock,
  Dices,
  Film,
  Lock,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Search,
  Sparkles,
  Star,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  MEDIA_GENRE_LIST,
  MEDIA_GENRE_META,
  MEDIA_TYPE_LIST,
  MEDIA_TYPE_META,
  type MediaGenre,
  type MediaItem,
  type MediaType,
} from '../types';
import { CategoryIcon } from './CategoryIcon';

interface MediaHubViewProps {
  items: MediaItem[];
  loading: boolean;
  savedIdSet: Set<string>;
  userId: string | null;
  onStartMedia: (item: MediaItem) => void;
  onToggleSaveMedia: (item: MediaItem) => void;
  onOpenCreateMedia: () => void;
  onEditMedia: (item: MediaItem) => void;
  onDeleteMedia: (item: MediaItem) => void;
}

export function MediaHubView({
  items,
  loading,
  savedIdSet,
  userId,
  onStartMedia,
  onToggleSaveMedia,
  onOpenCreateMedia,
  onEditMedia,
  onDeleteMedia,
}: MediaHubViewProps) {
  const [mediaTypeFilter, setMediaTypeFilter] = useState<MediaType | 'all'>('all');
  const [genreFilter, setGenreFilter] = useState<MediaGenre | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Random watch/read picker state
  const [picked, setPicked] = useState<MediaItem | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [hasLanded, setHasLanded] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const countByType = useMemo(() => {
    const counts: Record<MediaType, number> = {
      manga: 0,
      anime: 0,
      movie: 0,
      series: 0,
    };
    for (const item of items) {
      counts[item.mediaType] = (counts[item.mediaType] || 0) + 1;
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (mediaTypeFilter !== 'all' && item.mediaType !== mediaTypeFilter) return false;
      if (genreFilter !== 'all' && item.genre !== genreFilter) return false;
      if (q) {
        const hay =
          `${item.title} ${item.originLabel} ${item.summary} ${item.highlight} ${MEDIA_GENRE_META[item.genre].label} ${MEDIA_TYPE_META[item.mediaType].label}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, mediaTypeFilter, genreFilter, searchQuery]);

  useEffect(() => {
    if (filteredItems.length === 0) {
      setPicked(null);
      return;
    }
    if (!picked || !filteredItems.some((i) => i.id === picked.id)) {
      setPicked(filteredItems[0]);
      setHasLanded(false);
    }
  }, [filteredItems, picked]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const spinMedia = () => {
    if (filteredItems.length === 0 || isSpinning) return;
    setIsSpinning(true);
    setHasLanded(false);

    if (filteredItems.length === 1) {
      setPicked(filteredItems[0]);
      setIsSpinning(false);
      setHasLanded(true);
      return;
    }

    const totalTicks = 13;
    let tick = 0;
    const candidates = filteredItems.filter((i) => i.id !== picked?.id);
    const finalPick =
      candidates[Math.floor(Math.random() * candidates.length)] || filteredItems[0];

    const step = () => {
      tick += 1;
      if (tick >= totalTicks) {
        setPicked(finalPick);
        setIsSpinning(false);
        setHasLanded(true);
        return;
      }
      setPicked(filteredItems[Math.floor(Math.random() * filteredItems.length)]);
      const progress = tick / totalTicks;
      const delay = Math.round(48 + Math.pow(progress, 2.35) * 230);
      timeoutRef.current = window.setTimeout(step, delay);
    };

    step();
  };

  // Group results cleanly:
  // - When viewing all media types: group by Media Type (มังงะ/มังฮวา, อนิเมะ, หนัง, ซีรีส์)
  // - When viewing a single media type (and genre is 'all'): group by Genre (แอ็กชัน, ฮีลลิ่ง, ...)
  const groupedSections = useMemo(() => {
    if (mediaTypeFilter === 'all') {
      return MEDIA_TYPE_LIST.map((mt) => ({
        key: mt.id,
        title: mt.label,
        subtitle: mt.description,
        categoryIcon: mt.id as MediaType,
        accent: mt.accent,
        list: filteredItems.filter((item) => item.mediaType === mt.id),
      })).filter((g) => g.list.length > 0);
    }

    if (genreFilter === 'all') {
      return MEDIA_GENRE_LIST.map((g) => ({
        key: g.id,
        title: g.label,
        subtitle: `${MEDIA_TYPE_META[mediaTypeFilter].label} แนว${g.shortLabel}`,
        categoryIcon: mediaTypeFilter,
        accent: MEDIA_TYPE_META[mediaTypeFilter].accent,
        list: filteredItems.filter((item) => item.genre === g.id),
      })).filter((g) => g.list.length > 0);
    }

    return [
      {
        key: `${mediaTypeFilter}-${genreFilter}`,
        title: `${MEDIA_TYPE_META[mediaTypeFilter].label} • ${MEDIA_GENRE_META[genreFilter].label}`,
        subtitle: `คัดมาแล้ว ${filteredItems.length} เรื่อง`,
        categoryIcon: mediaTypeFilter,
        accent: MEDIA_TYPE_META[mediaTypeFilter].accent,
        list: filteredItems,
      },
    ].filter((g) => g.list.length > 0);
  }, [filteredItems, mediaTypeFilter, genreFilter]);

  const hasFilters =
    mediaTypeFilter !== 'all' || genreFilter !== 'all' || searchQuery.trim().length > 0;

  const resetFilters = () => {
    setMediaTypeFilter('all');
    setGenreFilter('all');
    setSearchQuery('');
  };

  return (
    <section aria-label="คลังมังงะ มังฮวา อนิเมะ หนัง และซีรีส์">
      <div className="finder-shell">
        <div className="finder-panel">
          <div>
            <h1 className="hero-title">
              ดูและอ่านให้เพลิน คัดมังงะ มังฮวา อนิเมะ หนัง และซีรีส์แบ่งตามหมวดหมู่
            </h1>
            <p className="hero-lead">
              เลือกประเภทสื่อและแนวเรื่องที่อยากเสพตอนนี้ หรือให้ระบบสุ่มเรื่องเด็ดให้พร้อมตั้งเวลาพักผ่อนอย่างสมดุล
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="filter-group">
              <span className="filter-label">
                <Film size={14} aria-hidden="true" />
                เลือกประเภทสื่อ
              </span>
              <div className="chip-row" role="group" aria-label="กรองตามประเภทสื่อ">
                <button
                  type="button"
                  className="chip"
                  aria-pressed={mediaTypeFilter === 'all'}
                  onClick={() => setMediaTypeFilter('all')}
                >
                  ทั้งหมด ({items.length})
                </button>
                {MEDIA_TYPE_LIST.map((mt) => (
                  <button
                    key={mt.id}
                    type="button"
                    className="chip"
                    aria-pressed={mediaTypeFilter === mt.id}
                    onClick={() => setMediaTypeFilter(mt.id as MediaType)}
                  >
                    <CategoryIcon category={mt.id} size={14} />
                    {mt.label} ({countByType[mt.id as MediaType]})
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <span className="filter-label">
                <Tag size={14} aria-hidden="true" />
                แบ่งตามหมวดหมู่แนวเรื่อง
              </span>
              <div className="chip-row" role="group" aria-label="กรองตามแนวเรื่อง">
                <button
                  type="button"
                  className="chip"
                  aria-pressed={genreFilter === 'all'}
                  onClick={() => setGenreFilter('all')}
                >
                  ทุกแนวเรื่อง
                </button>
                {MEDIA_GENRE_LIST.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className="chip"
                    aria-pressed={genreFilter === g.id}
                    onClick={() => setGenreFilter(g.id)}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="finder-toolbar">
              <div className="search-wrap">
                <Search size={16} className="search-icon" aria-hidden="true" />
                <input
                  type="search"
                  className="search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาชื่อเรื่อง เช่น Solo Leveling, Frieren, หลานม่า, สืบสวน..."
                  aria-label="ค้นหามังงะ อนิเมะ หนัง ซีรีส์"
                />
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={onOpenCreateMedia}
              >
                <Plus size={15} aria-hidden="true" />
                เพิ่มเรื่องแนะนำ
              </button>

              {hasFilters && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }}
                  onClick={resetFilters}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  ล้างตัวกรอง
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Random Watch / Read Picker */}
        <aside className="shuffle-card" aria-label="สุ่มมังงะ อนิเมะ หนัง หรือซีรีส์">
          <div className="shuffle-head">
            <h2 className="shuffle-title">คืนนี้ดูหรืออ่านเรื่องอะไรดี?</h2>
            <p className="shuffle-desc">
              {filteredItems.length > 0
                ? `สุ่มจาก ${filteredItems.length} เรื่องที่ตรงกับหมวดที่คุณเลือกอยู่`
                : 'ลองปรับตัวกรองด้านข้างเพื่อเพิ่มตัวเลือกเรื่องสำหรับสุ่ม'}
            </p>
          </div>

          <div
            className={`shuffle-stage ${isSpinning ? 'spinning' : ''} ${hasLanded ? 'landed' : ''}`}
            aria-live="polite"
          >
            {picked ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span
                    className="category-badge"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.14)',
                      color: '#fff',
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                    }}
                  >
                    <CategoryIcon category={picked.mediaType} size={13} />
                    {picked.originLabel}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#e9dfd2' }}>
                    {MEDIA_GENRE_META[picked.genre].shortLabel}
                  </span>
                </div>

                <p className="shuffle-picked-title">{picked.title}</p>

                <p className="shuffle-benefit">
                  <Sparkles
                    size={13}
                    style={{ display: 'inline', verticalAlign: '-2px', marginRight: '0.32rem' }}
                    aria-hidden="true"
                  />
                  {picked.highlight}
                </p>

                <div className="shuffle-picked-meta">
                  <span className="meta-item">
                    <Clock size={13} aria-hidden="true" />
                    {picked.lengthLabel}
                  </span>
                  <span>•</span>
                  <span>ความสนุก {picked.funScore}/5</span>
                </div>
              </>
            ) : (
              <p style={{ margin: 'auto 0', color: '#d8cdc0', fontSize: '0.92rem' }}>
                ไม่พบเรื่องที่ตรงเงื่อนไข ลองล้างตัวกรองแล้วสุ่มใหม่อีกครั้ง
              </p>
            )}
          </div>

          <div className="shuffle-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={spinMedia}
              disabled={filteredItems.length === 0 || isSpinning}
              style={{ flex: '1 1 auto' }}
            >
              {isSpinning ? (
                <>
                  <RotateCw size={16} aria-hidden="true" />
                  กำลังสุ่มเรื่อง...
                </>
              ) : (
                <>
                  <Dices size={16} aria-hidden="true" />
                  สุ่มเรื่องใหม่
                </>
              )}
            </button>

            {picked && (
              <button
                type="button"
                className="btn btn-dark-ghost"
                onClick={() => onStartMedia(picked)}
                disabled={isSpinning}
              >
                <Play size={15} fill="currentColor" aria-hidden="true" />
                เริ่มดู/อ่าน
              </button>
            )}
          </div>
        </aside>
      </div>

      {loading ? (
        <div className="skeleton-grid" aria-busy="true" aria-label="กำลังโหลดรายการสื่อ">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="skeleton-card" />
          ))}
        </div>
      ) : groupedSections.length === 0 ? (
        <div className="empty-state">
          <Film size={34} color="var(--ink-muted)" aria-hidden="true" />
          <h2>ยังไม่เจอเรื่องที่ตรงกับคำค้นหา</h2>
          <p>ลองเลือกหมวดอื่น หรือเพิ่มมังงะ มังฮวา อนิเมะ หนัง หรือซีรีส์เรื่องโปรดของคุณเข้าคลังได้เลย</p>
          <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={resetFilters}>
              <RotateCcw size={15} aria-hidden="true" />
              แสดงทั้งหมด
            </button>
            <button type="button" className="btn btn-primary" onClick={onOpenCreateMedia}>
              <Plus size={15} aria-hidden="true" />
              เพิ่มเรื่องโปรดของคุณ
            </button>
          </div>
        </div>
      ) : (
        groupedSections.map((group) => (
          <div key={group.key} style={{ marginBottom: '2.5rem' }}>
            <div className="section-head">
              <div>
                <h2
                  className="section-title"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <span style={{ color: group.accent, display: 'inline-flex' }}>
                    <CategoryIcon category={group.categoryIcon} size={20} />
                  </span>
                  {group.title}
                </h2>
                <p className="section-meta" style={{ margin: '0.18rem 0 0' }}>
                  {group.subtitle}
                </p>
              </div>
              <span className="section-meta tabular">{group.list.length} เรื่อง</span>
            </div>

            <div className="activity-grid">
              {group.list.map((item) => {
                const typeMeta = MEDIA_TYPE_META[item.mediaType];
                const genreMeta = MEDIA_GENRE_META[item.genre];
                const isSaved = savedIdSet.has(item.id);
                const isOwner = Boolean(userId && item.ownerId === userId);

                return (
                  <article key={item.id} className="activity-card">
                    <div>
                      <div className="card-top">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <span
                            className="category-badge"
                            style={{
                              backgroundColor: typeMeta.bgTint,
                              borderColor: typeMeta.borderTint,
                              color: typeMeta.inkTint,
                            }}
                          >
                            <CategoryIcon category={item.mediaType} size={13} />
                            {item.originLabel}
                          </span>
                          <span
                            className="category-badge"
                            style={{
                              backgroundColor: 'var(--surface-subtle)',
                              borderColor: 'var(--border)',
                              color: 'var(--ink-secondary)',
                              fontWeight: 500,
                            }}
                          >
                            {genreMeta.shortLabel}
                          </span>
                        </div>

                        <div className="card-owner-actions">
                          {!item.isPublic && (
                            <span
                              className="meta-item"
                              title="รายการส่วนตัว"
                              style={{ fontSize: '0.78rem', marginRight: '0.2rem' }}
                            >
                              <Lock size={13} aria-hidden="true" />
                            </span>
                          )}
                          {isOwner && !item.isCurated && (
                            <>
                              <button
                                type="button"
                                className="bookmark-btn"
                                onClick={() => onEditMedia(item)}
                                aria-label={`แก้ไข ${item.title}`}
                                title="แก้ไข"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                className="bookmark-btn"
                                onClick={() => onDeleteMedia(item)}
                                aria-label={`ลบ ${item.title}`}
                                title="ลบ"
                              >
                                <Trash2 size={15} />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            className="bookmark-btn"
                            aria-pressed={isSaved}
                            aria-label={isSaved ? `ยกเลิกบันทึก ${item.title}` : `บันทึก ${item.title}`}
                            title={isSaved ? 'บันทึกไว้ดู/อ่านแล้ว' : 'บันทึกไว้ดู/อ่านทีหลัง'}
                            onClick={() => onToggleSaveMedia(item)}
                          >
                            <Bookmark
                              size={16}
                              strokeWidth={1.9}
                              fill={isSaved ? 'currentColor' : 'none'}
                            />
                          </button>
                        </div>
                      </div>

                      <h3 className="card-title">{item.title}</h3>
                      <p className="card-summary">{item.summary}</p>

                      <div className="benefit-line">
                        <Sparkles
                          size={14}
                          strokeWidth={2}
                          style={{ flexShrink: 0, marginTop: '2px' }}
                          aria-hidden="true"
                        />
                        <span>{item.highlight}</span>
                      </div>
                    </div>

                    <div>
                      <div className="meta-row">
                        <span className="meta-item">
                          <Clock size={14} aria-hidden="true" />
                          {item.lengthLabel}
                        </span>
                        <span className="meta-item tabular">
                          รอบละ ~{item.durationMinutes} นาที
                        </span>
                      </div>

                      <div className="card-footer" style={{ marginTop: '0.85rem' }}>
                        <div
                          className="fun-stars"
                          aria-label={`ความสนุก ${item.funScore} จาก 5 ดาว`}
                        >
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              size={14}
                              fill={idx < item.funScore ? 'currentColor' : 'none'}
                              opacity={idx < item.funScore ? 1 : 0.35}
                              aria-hidden="true"
                            />
                          ))}
                        </div>

                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: '0.48rem 0.98rem', fontSize: '0.87rem' }}
                          onClick={() => onStartMedia(item)}
                        >
                          <Play size={14} fill="currentColor" aria-hidden="true" />
                          {item.mediaType === 'manga' ? 'เริ่มอ่านเลย' : 'เริ่มดูเลย'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ))
      )}
    </section>
  );
}
