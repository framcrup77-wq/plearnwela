import { useEffect, useRef, useState } from 'react';
import { PlusCircle, Save, X } from 'lucide-react';
import {
  CATEGORY_LIST,
  COST_LABELS,
  ENERGY_LABELS,
  PLACE_LABELS,
  type Activity,
  type ActivityCategory,
  type ActivityCost,
  type ActivityEnergy,
  type ActivityPlace,
} from '../types';
import {
  attachAccessibleFormValidation,
  attachLightDismissFallback,
} from '../utils/dialogFallback';

export interface ActivityFormInput {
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
  isPublic: boolean;
}

interface CreateActivityDialogProps {
  open: boolean;
  editingActivity: Activity | null;
  isSignedIn: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (input: ActivityFormInput, editingId?: string) => Promise<void>;
}

export function CreateActivityDialog({
  open,
  editingActivity,
  isSignedIn,
  isSubmitting,
  onClose,
  onSave,
}: CreateActivityDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('creative');
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [place, setPlace] = useState<ActivityPlace>('home');
  const [energy, setEnergy] = useState<ActivityEnergy>('medium');
  const [cost, setCost] = useState<ActivityCost>('free');
  const [benefitTag, setBenefitTag] = useState('');
  const [funScore, setFunScore] = useState(5);
  const [stepsText, setStepsText] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [stepsError, setStepsError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const cleanupDismiss = attachLightDismissFallback(dialog);
    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => {
      cleanupDismiss();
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
      if (editingActivity) {
        setTitle(editingActivity.title);
        setSummary(editingActivity.summary);
        setCategory(editingActivity.category);
        setDurationMinutes(editingActivity.durationMinutes);
        setPlace(editingActivity.place);
        setEnergy(editingActivity.energy);
        setCost(editingActivity.cost);
        setBenefitTag(editingActivity.benefitTag);
        setFunScore(editingActivity.funScore);
        setStepsText(editingActivity.steps.join('\n'));
        setIsPublic(editingActivity.isPublic);
      } else {
        setTitle('');
        setSummary('');
        setCategory('creative');
        setDurationMinutes(20);
        setPlace('home');
        setEnergy('medium');
        setCost('free');
        setBenefitTag('');
        setFunScore(5);
        setStepsText('');
        setIsPublic(true);
      }
      setStepsError('');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close('');
    }
  }, [open, editingActivity]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const parsedSteps = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);

    if (parsedSteps.length < 2) {
      setStepsError('กรุณาใส่อย่างน้อย 2 ขั้นตอน (ขึ้นบรรทัดใหม่เพื่อแยกแต่ละขั้น)');
      return;
    }

    if (parsedSteps.some((s) => s.length > 160)) {
      setStepsError('แต่ละขั้นตอนควรมีความยาวไม่เกิน 160 ตัวอักษร');
      return;
    }

    setStepsError('');

    await onSave(
      {
        title: title.trim(),
        summary: summary.trim(),
        category,
        durationMinutes: Math.min(240, Math.max(5, Math.round(Number(durationMinutes) || 15))),
        place,
        energy,
        cost,
        benefitTag: benefitTag.trim(),
        funScore: Math.min(5, Math.max(1, Math.round(Number(funScore) || 5))),
        steps: parsedSteps,
        isPublic,
      },
      editingActivity?.id
    );
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="create-activity-title"
    >
      <div className="dialog-header">
        <div>
          <h1 id="create-activity-title" className="dialog-title">
            {editingActivity ? 'แก้ไขไอเดียกิจกรรม' : 'เพิ่มไอเดียกิจกรรมเวลาว่าง'}
          </h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
            เก็บไว้ทำเองตอนว่าง หรือแชร์ให้คนอื่นได้ลองทำไปด้วยกัน
          </p>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={() => dialogRef.current?.close('')}
          aria-label="ปิดหน้าต่างเพิ่มกิจกรรม"
        >
          <X size={20} />
        </button>
      </div>

      <div className="dialog-body">
        <form ref={formRef} className="form-grid" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="act-title">ชื่อกิจกรรม</label>
            <span id="act-title-hint" className="field-hint">
              สั้นกระชับ ชวนให้อยากลองทำทันที (3–100 ตัวอักษร)
            </span>
            <input
              id="act-title"
              type="text"
              required
              minLength={3}
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น ฝึกพับกระดาษโอริกามิ 3 แบบง่ายๆ"
              aria-describedby="act-title-hint"
              data-error="act-title-error"
              autoFocus
            />
            <div id="act-title-error" className="error-msg">
              กรุณาระบุชื่อกิจกรรมอย่างน้อย 3 ตัวอักษร (ไม่เกิน 100 ตัวอักษร)
            </div>
          </div>

          <div className="field">
            <label htmlFor="act-summary">คำอธิบายสั้นๆ ว่าสนุกยังไง</label>
            <span id="act-summary-hint" className="field-hint">
              เล่าให้เห็นภาพว่าทำแล้วสนุกและเพลินตรงไหน (10–280 ตัวอักษร)
            </span>
            <textarea
              id="act-summary"
              required
              minLength={10}
              maxLength={280}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="ใช้กระดาษเหลือใช้มาพับเป็นรูปนกหรือกล่องใส่ของเล็กๆ ฝึกสมาธิและได้ของตกแต่งโต๊ะน่ารักๆ"
              aria-describedby="act-summary-hint"
              data-error="act-summary-error"
            />
            <div id="act-summary-error" className="error-msg">
              กรุณาอธิบายกิจกรรมอย่างน้อย 10 ตัวอักษร (ไม่เกิน 280 ตัวอักษร)
            </div>
          </div>

          <div className="field">
            <label htmlFor="act-benefit">ประโยชน์ที่ได้รับ</label>
            <span id="act-benefit-hint" className="field-hint">
              เช่น ฝึกสมาธิ คลายเครียด หรือได้ทักษะใหม่ (3–80 ตัวอักษร)
            </span>
            <input
              id="act-benefit"
              type="text"
              required
              minLength={3}
              maxLength={80}
              value={benefitTag}
              onChange={(e) => setBenefitTag(e.target.value)}
              placeholder="ฝึกกล้ามเนื้อมือและลดการจ้องหน้าจอ"
              aria-describedby="act-benefit-hint"
              data-error="act-benefit-error"
            />
            <div id="act-benefit-error" className="error-msg">
              กรุณาระบุประโยชน์ของกิจกรรมอย่างน้อย 3 ตัวอักษร (ไม่เกิน 80 ตัวอักษร)
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="act-category">หมวดหมู่</label>
              <select
                id="act-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ActivityCategory)}
                required
              >
                {CATEGORY_LIST.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="act-duration">เวลาที่ใช้ (นาที)</label>
              <span id="act-duration-hint" className="field-hint">
                ระหว่าง 5 ถึง 240 นาที
              </span>
              <input
                id="act-duration"
                type="number"
                required
                min={5}
                max={240}
                step={5}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                aria-describedby="act-duration-hint"
                data-error="act-duration-error"
              />
              <div id="act-duration-error" className="error-msg">
                กรุณาระบุเวลาระหว่าง 5 ถึง 240 นาที
              </div>
            </div>
          </div>

          <div className="form-row-3">
            <div className="field">
              <label htmlFor="act-place">สถานที่</label>
              <select
                id="act-place"
                value={place}
                onChange={(e) => setPlace(e.target.value as ActivityPlace)}
              >
                {(Object.keys(PLACE_LABELS) as ActivityPlace[]).map((p) => (
                  <option key={p} value={p}>
                    {PLACE_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="act-energy">ระดับพลังงาน</label>
              <select
                id="act-energy"
                value={energy}
                onChange={(e) => setEnergy(e.target.value as ActivityEnergy)}
              >
                {(Object.keys(ENERGY_LABELS) as ActivityEnergy[]).map((en) => (
                  <option key={en} value={en}>
                    {ENERGY_LABELS[en]}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="act-cost">ค่าใช้จ่าย</label>
              <select
                id="act-cost"
                value={cost}
                onChange={(e) => setCost(e.target.value as ActivityCost)}
              >
                {(Object.keys(COST_LABELS) as ActivityCost[]).map((c) => (
                  <option key={c} value={c}>
                    {COST_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="act-fun">ระดับความสนุก (1–5)</label>
            <select
              id="act-fun"
              value={funScore}
              onChange={(e) => setFunScore(Number(e.target.value))}
            >
              <option value={5}>5 — สนุกมาก เพลินจนลืมเวลา</option>
              <option value={4}>4 — สนุกดี ทำได้เรื่อยๆ</option>
              <option value={3}>3 — เพลินกำลังดี ได้ประโยชน์คุ้ม</option>
              <option value={2}>2 — เน้นประโยชน์มากกว่าความบันเทิง</option>
              <option value={1}>1 — เรียบง่าย เน้นความสงบ</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="act-steps">ขั้นตอนลงมือทำ (บรรทัดละ 1 ขั้นตอน)</label>
            <span id="act-steps-hint" className="field-hint">
              ใส่ 2–6 ขั้นตอนสั้นๆ เพื่อให้กดเริ่มทำได้ทันทีโดยไม่ต้องคิดเยอะ
            </span>
            <textarea
              id="act-steps"
              required
              rows={4}
              value={stepsText}
              onChange={(e) => {
                setStepsText(e.target.value);
                if (stepsError) setStepsError('');
              }}
              placeholder={
                'เตรียมกระดาษสี่เหลี่ยมจัตุรัส 3 แผ่น\nเปิดแบบพับนกกระเรียนหรือกล่องใส่ของ\nลองพับตามทีละขั้นโดยไม่เร่งรีบ'
              }
              aria-describedby="act-steps-hint"
              aria-invalid={stepsError ? 'true' : 'false'}
              data-error="act-steps-error"
            />
            <div
              id="act-steps-error"
              className="error-msg"
              style={stepsError ? { display: 'block' } : undefined}
            >
              {stepsError || 'กรุณาใส่ขั้นตอนลงมือทำอย่างน้อย 2 ขั้นตอน'}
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
                แชร์เป็นไอเดียสาธารณะในคลังกิจกรรม
              </strong>
              <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                หากปิดไว้ กิจกรรมนี้จะมองเห็นเฉพาะบัญชีของคุณเท่านั้น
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
              {editingActivity ? (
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
                      ? 'เพิ่มกิจกรรมเลย'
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
