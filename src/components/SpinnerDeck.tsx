import { useEffect, useRef, useState } from 'react';
import { Clock, Dices, MapPin, Play, RotateCw, Sparkles } from 'lucide-react';
import { CATEGORY_META, PLACE_LABELS, type Activity } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface SpinnerDeckProps {
  pool: Activity[];
  onStartActivity: (activity: Activity) => void;
  variant?: 'compact' | 'full';
}

export function SpinnerDeck({
  pool,
  onStartActivity,
  variant = 'compact',
}: SpinnerDeckProps) {
  const [picked, setPicked] = useState<Activity | null>(() =>
    pool.length > 0 ? pool[0] : null
  );
  const [isSpinning, setIsSpinning] = useState(false);
  const [hasLanded, setHasLanded] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (pool.length === 0) {
      setPicked(null);
      return;
    }
    if (!picked || !pool.some((item) => item.id === picked.id)) {
      setPicked(pool[0]);
      setHasLanded(false);
    }
  }, [pool, picked]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const spin = () => {
    if (pool.length === 0 || isSpinning) return;
    setIsSpinning(true);
    setHasLanded(false);

    if (pool.length === 1) {
      setPicked(pool[0]);
      setIsSpinning(false);
      setHasLanded(true);
      return;
    }

    const totalTicks = 14;
    let tick = 0;

    const candidates = pool.filter((item) => item.id !== picked?.id);
    const finalPick =
      candidates[Math.floor(Math.random() * candidates.length)] || pool[0];

    const step = () => {
      tick += 1;
      if (tick >= totalTicks) {
        setPicked(finalPick);
        setIsSpinning(false);
        setHasLanded(true);
        return;
      }

      const nextRandom = pool[Math.floor(Math.random() * pool.length)];
      setPicked(nextRandom);

      // Exponential ease-out deceleration so the deck slows down naturally
      const progress = tick / totalTicks;
      const delay = Math.round(48 + Math.pow(progress, 2.4) * 240);
      timeoutRef.current = window.setTimeout(step, delay);
    };

    step();
  };

  const cat = picked ? CATEGORY_META[picked.category] : null;

  return (
    <aside
      className="shuffle-card"
      aria-label="สุ่มกิจกรรมเวลาว่าง"
      style={variant === 'full' ? { padding: '2.1rem' } : undefined}
    >
      <div className="shuffle-head">
        <h2 className="shuffle-title" style={variant === 'full' ? { fontSize: '1.6rem' } : undefined}>
          เลือกไม่ถูกใช่ไหม? ให้เราสุ่มให้เลย
        </h2>
        <p className="shuffle-desc">
          {pool.length > 0
            ? `คัดจาก ${pool.length} กิจกรรมที่ตรงกับเงื่อนไขเวลาและอารมณ์ของคุณตอนนี้`
            : 'ลองปรับตัวกรองด้านข้างเพื่อเพิ่มตัวเลือกกิจกรรมสำหรับสุ่ม'}
        </p>
      </div>

      <div
        className={`shuffle-stage ${isSpinning ? 'spinning' : ''} ${hasLanded ? 'landed' : ''}`}
        aria-live="polite"
      >
        {picked && cat ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
              <span
                className="category-badge"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.14)',
                  color: '#fff',
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                }}
              >
                <CategoryIcon category={picked.category} size={13} />
                {cat.shortLabel}
              </span>
              <span className="tabular" style={{ fontSize: '0.82rem', color: '#e9dfd2', display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
                <Clock size={13} aria-hidden="true" />
                {picked.durationMinutes} นาที
              </span>
            </div>

            <p className="shuffle-picked-title">{picked.title}</p>

            {variant === 'full' && (
              <p style={{ margin: 0, fontSize: '0.92rem', color: '#e3d9cd', lineHeight: 1.55 }}>
                {picked.summary}
              </p>
            )}

            <p className="shuffle-benefit">
              <Sparkles
                size={13}
                style={{ display: 'inline', verticalAlign: '-2px', marginRight: '0.32rem' }}
                aria-hidden="true"
              />
              {picked.benefitTag}
            </p>

            <div className="shuffle-picked-meta">
              <span className="meta-item">
                <MapPin size={13} aria-hidden="true" />
                {PLACE_LABELS[picked.place]}
              </span>
              <span>•</span>
              <span>ความสนุก {picked.funScore}/5</span>
            </div>
          </>
        ) : (
          <p style={{ margin: 'auto 0', color: '#d8cdc0', fontSize: '0.92rem' }}>
            ไม่พบกิจกรรมที่ตรงตัวกรอง ลองล้างตัวกรองแล้วสุ่มใหม่อีกครั้ง
          </p>
        )}
      </div>

      <div className="shuffle-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={spin}
          disabled={pool.length === 0 || isSpinning}
          style={{ flex: '1 1 auto' }}
        >
          {isSpinning ? (
            <>
              <RotateCw size={16} aria-hidden="true" />
              กำลังสุ่ม...
            </>
          ) : (
            <>
              <Dices size={16} aria-hidden="true" />
              สุ่มกิจกรรมใหม่
            </>
          )}
        </button>

        {picked && (
          <button
            type="button"
            className="btn btn-dark-ghost"
            onClick={() => onStartActivity(picked)}
            disabled={isSpinning}
          >
            <Play size={15} fill="currentColor" aria-hidden="true" />
            เริ่มทำเลย
          </button>
        )}
      </div>
    </aside>
  );
}
