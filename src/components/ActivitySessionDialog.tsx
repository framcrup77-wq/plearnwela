import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Star,
  X,
} from 'lucide-react';
import { CATEGORY_META, PLACE_LABELS, type Activity } from '../types';
import { attachLightDismissFallback } from '../utils/dialogFallback';
import { CategoryIcon } from './CategoryIcon';

interface ActivitySessionDialogProps {
  activity: Activity | null;
  isSignedIn: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onComplete: (payload: {
    activity: Activity;
    durationMinutes: number;
    funRating: number;
    note: string;
  }) => Promise<void>;
}

function playSoftChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.75);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.8);
  } catch {
    // Ignore audio context blocks
  }
}

export function ActivitySessionDialog({
  activity,
  isSignedIn,
  isSubmitting,
  onClose,
  onComplete,
}: ActivitySessionDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [targetMinutes, setTargetMinutes] = useState(15);
  const [remainingSeconds, setRemainingSeconds] = useState(15 * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<boolean[]>([]);
  const [funRating, setFunRating] = useState(5);
  const [note, setNote] = useState('');
  const [timerFinished, setTimerFinished] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const cleanupDismiss = attachLightDismissFallback(dialog);

    const handleClose = () => {
      dialog.returnValue = '';
      setRunning(false);
      onClose();
    };

    dialog.addEventListener('close', handleClose);
    return () => {
      cleanupDismiss();
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activity) {
      setTargetMinutes(activity.durationMinutes);
      setRemainingSeconds(activity.durationMinutes * 60);
      setElapsedSeconds(0);
      setRunning(false);
      setTimerFinished(false);
      setCheckedSteps(activity.steps.map(() => false));
      setFunRating(5);
      setNote('');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close('');
    }
  }, [activity]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setTimerFinished(true);
          playSoftChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const adjustMinutes = (delta: number) => {
    if (running) return;
    const next = Math.min(240, Math.max(5, targetMinutes + delta));
    setTargetMinutes(next);
    setRemainingSeconds(next * 60);
    setTimerFinished(false);
  };

  const resetTimer = () => {
    setRunning(false);
    setRemainingSeconds(targetMinutes * 60);
    setElapsedSeconds(0);
    setTimerFinished(false);
  };

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const toggleStep = (index: number) => {
    setCheckedSteps((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity || isSubmitting) return;
    const spentMinutes =
      elapsedSeconds >= 60
        ? Math.min(300, Math.max(1, Math.round(elapsedSeconds / 60)))
        : targetMinutes;

    await onComplete({
      activity,
      durationMinutes: spentMinutes,
      funRating,
      note: note.trim(),
    });
  };

  const cat = activity ? CATEGORY_META[activity.category] : null;
  const doneStepCount = checkedSteps.filter(Boolean).length;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="session-dialog-title"
    >
      {activity && cat && (
        <>
          <div className="dialog-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <span
                  className="category-badge"
                  style={{
                    backgroundColor: cat.bgTint,
                    borderColor: cat.borderTint,
                    color: cat.inkTint,
                  }}
                >
                  <CategoryIcon category={activity.category} size={13} />
                  {cat.label}
                </span>
                <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                  {PLACE_LABELS[activity.place]}
                </span>
              </div>
              <h1 id="session-dialog-title" className="dialog-title">
                {activity.title}
              </h1>
            </div>

            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={() => dialogRef.current?.close('')}
              aria-label="ปิดหน้าต่างกิจกรรม"
            >
              <X size={20} />
            </button>
          </div>

          <div className="dialog-body">
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
              {activity.summary}
            </p>

            {/* Focus Timer */}
            <div className="timer-box">
              <div>
                <div className="timer-readout tabular" aria-live="off">
                  {formatTime(remainingSeconds)}
                </div>
                <div className="timer-sub">
                  {timerFinished
                    ? 'ครบเวลาแล้ว เยี่ยมมาก! บันทึกความสำเร็จด้านล่างได้เลย'
                    : running
                      ? 'กำลังโฟกัสกับช่วงเวลาคุณภาพของคุณ...'
                      : `ตั้งเวลา ${targetMinutes} นาที • ปรับเพิ่มลดได้ก่อนเริ่ม`}
                </div>
              </div>

              <div className="timer-controls">
                <button
                  type="button"
                  className="btn btn-dark-ghost btn-icon"
                  onClick={() => adjustMinutes(-5)}
                  disabled={running || targetMinutes <= 5}
                  aria-label="ลดเวลา 5 นาที"
                  title="ลด 5 นาที"
                >
                  <Minus size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-dark-ghost btn-icon"
                  onClick={() => adjustMinutes(5)}
                  disabled={running || targetMinutes >= 240}
                  aria-label="เพิ่มเวลา 5 นาที"
                  title="เพิ่ม 5 นาที"
                >
                  <Plus size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (remainingSeconds === 0) resetTimer();
                    setRunning((r) => !r);
                  }}
                  autoFocus
                >
                  {running ? (
                    <>
                      <Pause size={15} />
                      พักชั่วคราว
                    </>
                  ) : (
                    <>
                      <Play size={15} fill="currentColor" />
                      {elapsedSeconds > 0 && remainingSeconds > 0 ? 'ทำต่อ' : 'เริ่มจับเวลา'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="btn btn-dark-ghost btn-icon"
                  onClick={resetTimer}
                  aria-label="รีเซ็ตตัวจับเวลา"
                  title="รีเซ็ต"
                >
                  <RotateCcw size={16} />
                </button>
              </div>
            </div>

            {/* Interactive Steps Checklist */}
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '0.6rem',
                }}
              >
                <strong style={{ fontSize: '0.94rem' }}>ขั้นตอนลงมือทำ</strong>
                <span className="tabular" style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                  ทำแล้ว {doneStepCount}/{activity.steps.length} ขั้นตอน
                </span>
              </div>
              <ul className="checklist">
                {activity.steps.map((step, idx) => (
                  <li key={idx}>
                    <label className={`checklist-item ${checkedSteps[idx] ? 'checked' : ''}`}>
                      <input
                        type="checkbox"
                        checked={Boolean(checkedSteps[idx])}
                        onChange={() => toggleStep(idx)}
                      />
                      <span className="checklist-text">{step}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            {/* Completion Log Form */}
            <form
              onSubmit={handleLogSubmit}
              style={{
                borderTop: '1px solid var(--border)',
                paddingTop: '1.15rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.95rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ fontSize: '0.95rem', display: 'block' }}>
                    ทำเสร็จแล้วใช่ไหม? ให้คะแนนความสนุกกัน
                  </strong>
                  <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                    บันทึกเก็บไว้เป็นสถิติเวลาว่างคุณภาพของคุณ
                  </span>
                </div>

                <div className="rating-picker" role="group" aria-label="ให้คะแนนความสนุก 1 ถึง 5 ดาว">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`rating-star-btn ${star <= funRating ? 'active' : ''}`}
                      onClick={() => setFunRating(star)}
                      aria-label={`${star} ดาว`}
                      aria-pressed={star <= funRating}
                    >
                      <Star
                        size={18}
                        fill={star <= funRating ? 'currentColor' : 'none'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label htmlFor="session-note">บันทึกสั้นๆ หลังทำ (ไม่บังคับ)</label>
                <span className="field-hint">
                  เช่น สิ่งที่ได้เรียนรู้ หรือความรู้สึกหลังทำเสร็จ (สูงสุด 300 ตัวอักษร)
                </span>
                <textarea
                  id="session-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={300}
                  placeholder="วันนี้ลองทำแล้วรู้สึกสนุกและผ่อนคลายกว่าที่คิด..."
                />
              </div>

              <div className="dialog-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => dialogRef.current?.close('')}
                >
                  ปิดไว้ก่อน
                </button>
                <button
                  type="submit"
                  className="btn btn-sage"
                  disabled={isSubmitting}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  {isSubmitting
                    ? 'กำลังบันทึก...'
                    : isSignedIn
                      ? 'บันทึกว่าทำเสร็จแล้ว'
                      : 'เข้าสู่ระบบ Google เพื่อบันทึกผล'}
                </button>
              </div>
              {elapsedSeconds > 0 && (
                <p
                  className="tabular"
                  style={{
                    margin: 0,
                    fontSize: '0.8rem',
                    color: 'var(--ink-muted)',
                    textAlign: 'right',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '0.35rem',
                  }}
                >
                  <Clock size={13} aria-hidden="true" />
                  จับเวลาไปแล้ว {Math.max(1, Math.round(elapsedSeconds / 60))} นาที
                </p>
              )}
            </form>
          </div>
        </>
      )}
    </dialog>
  );
}
