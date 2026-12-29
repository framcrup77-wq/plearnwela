import { useEffect, useRef, useState } from 'react';
import { PlusCircle, Save, X } from 'lucide-react';
import {
  MEDIA_GENRE_LIST,
  MEDIA_TYPE_LIST,
  type MediaGenre,
  type MediaItem,
  type MediaType,
} from '../types';
import {
  attachAccessibleFormValidation,
  attachLightDismissFallback,
} from '../utils/dialogFallback';

export interface MediaFormInput {
  mediaType: MediaType;
  genre: MediaGenre;
  title: string;
  originLabel: string;
  summary: string;
  highlight: string;
  lengthLabel: string;
  durationMinutes: number;
  funScore: number;
  isPublic: boolean;
}

interface CreateMediaDialogProps {
  open: boolean;
  editingItem: MediaItem | null;
  isSignedIn: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (input: MediaFormInput, editingId?: string) => Promise<void>;
}

const DEFAULT_ORIGINS: Record<MediaType, string> = {
  manga: 'มังฮวาเกาหลี',
  anime: 'อนิเมะญี่ปุ่น',
  movie: 'หนังฮอลลีวูด',
  series: 'ซีรีส์เกาหลี',
};

export function CreateMediaDialog({
  open,
  editingItem,
  isSignedIn,
  isSubmitting,
  onClose,
  onSave,
}: CreateMediaDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const [mediaType, setMediaType] = useState<MediaType>('manga');
  const [genre, setGenre] = useState<MediaGenre>('action');
  const [title, setTitle] = useState('');
  const [originLabel, setOriginLabel] = useState(DEFAULT_ORIGINS.manga);
  const [summary, setSummary] = useState('');
  const [highlight, setHighlight] = useState('');
  const [lengthLabel, setLengthLabel] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [funScore, setFunScore] = useState(5);
  const [isPublic, setIsPublic] = useState(true);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const cleanup = attachLightDismissFallback(dialog);
    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => {
      cleanup();
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    return attachAccessibleFormValidation(form);
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (editingItem) {
        setMediaType(editingItem.mediaType);
        setGenre(editingItem.genre);
        setTitle(editingItem.title);
        setOriginLabel(editingItem.originLabel);
        setSummary(editingItem.summary);
        setHighlight(editingItem.highlight);
        setLengthLabel(editingItem.lengthLabel);
        setDurationMinutes(editingItem.durationMinutes);
        setFunScore(editingItem.funScore);
        setIsPublic(editingItem.isPublic);
      } else {
        setMediaType('manga');
        setGenre('action');
        setTitle('');
        setOriginLabel(DEFAULT_ORIGINS.manga);
        setSummary('');
        setHighlight('');
        setLengthLabel('');
        setDurationMinutes(30);
        setFunScore(5);
        setIsPublic(true);
      }
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close('');
    }
  }, [open, editingItem]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    await onSave(
      {
        mediaType,
        genre,
        title: title.trim(),
        originLabel: originLabel.trim(),
        summary: summary.trim(),
        highlight: highlight.trim(),
        lengthLabel: lengthLabel.trim(),
        durationMinutes: Math.min(240, Math.max(15, Math.round(Number(durationMinutes) || 30))),
        funScore: Math.min(5, Math.max(1, Math.round(Number(funScore) || 5))),
        isPublic,
      },
      editingItem?.id
    );
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="create-media-title"
    >
      <div className="dialog-header">
        <div>
          <h1 id="create-media-title" className="dialog-title">
            {editingItem ? 'แก้ไขรายการเรื่องแนะนำ' : 'เพิ่มมังงะ มังฮวา อนิเมะ หนัง หรือซีรีส์'}
          </h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
            บันทึกเรื่องที่ชอบไว้ในคลังส่วนตัว หรือแชร์ป้ายยาให้คนอื่นได้ลองดูและอ่าน
          </p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={() => dialogRef.current?.close('')}
          aria-label="ปิดหน้าต่างเพิ่มรายการสื่อ"
        >
          <X size={20} />
        </button>
      </div>

      <div className="dialog-body">
        <form ref={formRef} className="form-grid" onSubmit={handleSubmit} noValidate>
          <div className="form-row-2">
            <div className="field">
              <label htmlFor="media-type">ประเภทสื่อ</label>
              <select
                id="media-type"
                value={mediaType}
                onChange={(e) => {
                  const next = e.target.value as MediaType;
                  setMediaType(next);
                  if (!editingItem) setOriginLabel(DEFAULT_ORIGINS[next]);
                }}
              >
                {MEDIA_TYPE_LIST.map((mt) => (
                  <option key={mt.id} value={mt.id}>
                    {mt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="media-genre">หมวดหมู่แนวเรื่อง</label>
              <select
                id="media-genre"
                value={genre}
                onChange={(e) => setGenre(e.target.value as MediaGenre)}
              >
                {MEDIA_GENRE_LIST.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="media-title">ชื่อเรื่อง</label>
            <span id="media-title-hint" className="field-hint">
              ใส่ชื่อภาษาไทย อังกฤษ หรือทั้งสองภาษา (2–120 ตัวอักษร)
            </span>
            <input
              id="media-title"
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น Dandadan (ดันดาดัน) หรือ The Greatest Estate Developer"
              aria-describedby="media-title-hint"
              data-error="media-title-error"
              autoFocus
            />
            <div id="media-title-error" className="error-msg">
              กรุณาระบุชื่อเรื่องอย่างน้อย 2 ตัวอักษร (ไม่เกิน 120 ตัวอักษร)
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="media-origin">รูปแบบ / สัญชาติ</label>
              <span id="media-origin-hint" className="field-hint">
                เช่น มังฮวาเกาหลี, มังงะญี่ปุ่น, ซีรีส์ไทย
              </span>
              <input
                id="media-origin"
                type="text"
                required
                minLength={2}
                maxLength={50}
                value={originLabel}
                onChange={(e) => setOriginLabel(e.target.value)}
                aria-describedby="media-origin-hint"
                data-error="media-origin-error"
              />
              <div id="media-origin-error" className="error-msg">
                กรุณาระบุรูปแบบหรือสัญชาติ (2–50 ตัวอักษร)
              </div>
            </div>

            <div className="field">
              <label htmlFor="media-length">จำนวนตอน / ความยาว</label>
              <span id="media-length-hint" className="field-hint">
                เช่น 16 ตอน, 2 ชม. 5 นาที, 150+ ตอน
              </span>
              <input
                id="media-length"
                type="text"
                required
                minLength={2}
                maxLength={50}
                value={lengthLabel}
                onChange={(e) => setLengthLabel(e.target.value)}
                placeholder="12 ตอน (จบซีซัน 1)"
                aria-describedby="media-length-hint"
                data-error="media-length-error"
              />
              <div id="media-length-error" className="error-msg">
                กรุณาระบุจำนวนตอนหรือความยาว (2–50 ตัวอักษร)
              </div>
            </div>
          </div>

          <div className="field">
            <label htmlFor="media-summary">เรื่องย่อแบบไม่สปอยล์</label>
            <span id="media-summary-hint" className="field-hint">
              เล่าคร่าวๆ ให้คนอ่านอยากลองเปิดดูหรืออ่าน (10–280 ตัวอักษร)
            </span>
            <textarea
              id="media-summary"
              required
              minLength={10}
              maxLength={280}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="เรื่องราวสุดป่วนของ..."
              aria-describedby="media-summary-hint"
              data-error="media-summary-error"
            />
            <div id="media-summary-error" className="error-msg">
              กรุณาใส่เรื่องย่ออย่างน้อย 10 ตัวอักษร (ไม่เกิน 280 ตัวอักษร)
            </div>
          </div>

          <div className="field">
            <label htmlFor="media-highlight">จุดเด่น / ทำไมเรื่องนี้ถึงน่าดูหรือน่าอ่าน</label>
            <span id="media-highlight-hint" className="field-hint">
              เช่น งานภาพสวย ฮีลใจดีมาก หรือพล็อตหักมุมสุดมันส์ (3–100 ตัวอักษร)
            </span>
            <input
              id="media-highlight"
              type="text"
              required
              minLength={3}
              maxLength={100}
              value={highlight}
              onChange={(e) => setHighlight(e.target.value)}
              placeholder="จังหวะฮาโบ๊ะบ๊ะ แอ็กชันมันส์ และตัวละครมีเสน่ห์ทุกคน"
              aria-describedby="media-highlight-hint"
              data-error="media-highlight-error"
            />
            <div id="media-highlight-error" className="error-msg">
              กรุณาระบุจุดเด่นอย่างน้อย 3 ตัวอักษร (ไม่เกิน 100 ตัวอักษร)
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="media-duration">เวลาต่อรอบแนะนำ (นาที)</label>
              <span id="media-duration-hint" className="field-hint">
                ระหว่าง 15 ถึง 240 นาที (ใช้ตั้งตัวจับเวลา)
              </span>
              <input
                id="media-duration"
                type="number"
                required
                min={15}
                max={240}
                step={5}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                aria-describedby="media-duration-hint"
                data-error="media-duration-error"
              />
              <div id="media-duration-error" className="error-msg">
                กรุณาระบุเวลาระหว่าง 15 ถึง 240 นาที
              </div>
            </div>

            <div className="field">
              <label htmlFor="media-fun">คะแนนความสนุก (1–5)</label>
              <select
                id="media-fun"
                value={funScore}
                onChange={(e) => setFunScore(Number(e.target.value))}
              >
                <option value={5}>5 — ห้ามพลาด เด็ดมาก!</option>
                <option value={4}>4 — สนุกเพลิน แนะนำเลย</option>
                <option value={3}>3 — ดู/อ่านชิลๆ ได้เรื่อยๆ</option>
                <option value={2}>2 — เฉพาะทางหน่อยแต่มีเสน่ห์</option>
                <option value={1}>1 — เรียบง่ายเน้นความสงบ</option>
              </select>
            </div>
          </div>

          <label className="toggle-check">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
            />
            <span>
              <strong style={{ display: 'block', fontSize: '0.9rem' }}>
                แชร์เป็นเรื่องแนะนำสาธารณะในคลัง
              </strong>
              <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                หากปิดไว้ เรื่องนี้จะมองเห็นเฉพาะบัญชีของคุณเท่านั้น
              </span>
            </span>
          </label>

          <div className="dialog-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => dialogRef.current?.close('')}
            >
              ยกเลิก
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {editingItem ? (
                <>
                  <Save size={16} aria-hidden="true" />
                  {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
                </>
              ) : (
                <>
                  <PlusCircle size={16} aria-hidden="true" />
                  {isSubmitting
                    ? 'กำลังบันทึก...'
                    : isSignedIn
                      ? 'เพิ่มเรื่องแนะนำเลย'
                      : 'เข้าสู่ระบบ Google เพื่อบันทึก'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
