import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  AlertCircle,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Compass,
  Dices,
  ExternalLink,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  auth,
  db,
  getStandaloneBrowserUrl,
  handleFirestoreError,
  isEmbeddedPreview,
  OperationType,
  signInWithGooglePopup,
  signOutUser,
} from './firebase';
import {
  CATEGORY_LIST,
  TIME_FILTER_OPTIONS,
  type Activity,
  type ActivityCategory,
  type ActivityLog,
  type ActivityPlace,
  type SavedActivity,
  type TimeFilterId,
} from './types';
import { ActivityCard, FeaturedSpotlight } from './components/ActivityCard';
import { SpinnerDeck } from './components/SpinnerDeck';
import { ActivitySessionDialog } from './components/ActivitySessionDialog';
import {
  CreateActivityDialog,
  type ActivityFormInput,
} from './components/CreateActivityDialog';
import { MyJourneyView } from './components/MyJourneyView';
import { CategoryIcon } from './components/CategoryIcon';

type ViewTab = 'explore' | 'spinner' | 'journey';

interface NoticeState {
  tone: 'info' | 'success' | 'error';
  message: string;
  showStandaloneLink?: boolean;
}

function tsToMs(val: unknown): number {
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as Timestamp).toMillis === 'function') {
    return (val as Timestamp).toMillis();
  }
  return Date.now();
}

function mapActivityDoc(id: string, data: DocumentData): Activity {
  return {
    id,
    ownerId: String(data.ownerId || 'system'),
    isCurated: Boolean(data.isCurated),
    isPublic: Boolean(data.isPublic),
    title: String(data.title || ''),
    summary: String(data.summary || ''),
    category: (data.category as ActivityCategory) || 'creative',
    durationMinutes: Number(data.durationMinutes) || 15,
    place: (data.place as ActivityPlace) || 'anywhere',
    energy: data.energy || 'medium',
    cost: data.cost || 'free',
    benefitTag: String(data.benefitTag || ''),
    funScore: Number(data.funScore) || 4,
    steps: Array.isArray(data.steps) ? data.steps.map(String) : [],
    createdAtMs: tsToMs(data.createdAt),
    updatedAtMs: tsToMs(data.updatedAt),
  };
}

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<ViewTab>('explore');

  // Firestore collections
  const [publicActivities, setPublicActivities] = useState<Activity[]>([]);
  const [ownedActivities, setOwnedActivities] = useState<Activity[]>([]);
  const [savedActivities, setSavedActivities] = useState<SavedActivity[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  // Filters
  const [timeFilter, setTimeFilter] = useState<TimeFilterId>('all');
  const [categoryFilter, setCategoryFilter] = useState<ActivityCategory | 'all'>('all');
  const [placeFilter, setPlaceFilter] = useState<ActivityPlace | 'all'>('all');
  const [freeOnly, setFreeOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Dialogs & actions
  const [activeSessionActivity, setActiveSessionActivity] = useState<Activity | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const embedded = useMemo(() => isEmbeddedPreview(), []);
  const standaloneUrl = useMemo(() => getStandaloneBrowserUrl(), []);

  // Ensure curated catalog exists in Firestore, then subscribe to public activities
  useEffect(() => {
    let active = true;
    let unsubPublic: Unsubscribe | null = null;

    const boot = async () => {
      if (!window.location.hostname.endsWith('.github.io')) {
        try {
          await fetch('/api/catalog/ensure');
        } catch {
          // Proceed with Firestore read even if background seed endpoint retries
        }
      }
      if (!active) return;

      const publicQuery = query(
        collection(db, 'activities'),
        where('isPublic', '==', true)
      );

      unsubPublic = onSnapshot(
        publicQuery,
        (snap) => {
          const items = snap.docs.map((d) => mapActivityDoc(d.id, d.data()));
          setPublicActivities(items);
          setLoadingCatalog(false);
        },
        (err) => {
          setLoadingCatalog(false);
          setNotice({
            tone: 'error',
            message: 'ไม่สามารถโหลดคลังกิจกรรมได้ในขณะนี้ กรุณารีเฟรชหน้าใหม่อีกครั้ง',
          });
          try {
            handleFirestoreError(err, OperationType.LIST, 'activities');
          } catch {
            // Logged in structured JSON format by handleFirestoreError
          }
        }
      );
    };

    boot();

    return () => {
      active = false;
      unsubPublic?.();
    };
  }, []);

  // Auth listener + authenticated-only Firestore listeners
  useEffect(() => {
    let unsubOwned: Unsubscribe | null = null;
    let unsubSaved: Unsubscribe | null = null;
    let unsubLogs: Unsubscribe | null = null;

    const cleanupUserListeners = () => {
      unsubOwned?.();
      unsubOwned = null;
      unsubSaved?.();
      unsubSaved = null;
      unsubLogs?.();
      unsubLogs = null;
    };

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      cleanupUserListeners();
      setUser(nextUser);

      if (!nextUser) {
        setOwnedActivities([]);
        setSavedActivities([]);
        setActivityLogs([]);
        return;
      }

      unsubOwned = onSnapshot(
        query(collection(db, 'activities'), where('ownerId', '==', nextUser.uid)),
        (snap) => {
          setOwnedActivities(snap.docs.map((d) => mapActivityDoc(d.id, d.data())));
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.LIST, 'activities');
          } catch {
            // Logged structurally
          }
        }
      );

      unsubSaved = onSnapshot(
        query(collection(db, 'savedActivities'), where('ownerId', '==', nextUser.uid)),
        (snap) => {
          const rows: SavedActivity[] = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                ownerId: String(data.ownerId || ''),
                activityId: String(data.activityId || ''),
                activityTitle: String(data.activityTitle || ''),
                category: (data.category as ActivityCategory) || 'creative',
                durationMinutes: Number(data.durationMinutes) || 15,
                savedAtMs: tsToMs(data.savedAt),
              };
            })
            .sort((a, b) => b.savedAtMs - a.savedAtMs);
          setSavedActivities(rows);
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.LIST, 'savedActivities');
          } catch {
            // Logged structurally
          }
        }
      );

      unsubLogs = onSnapshot(
        query(collection(db, 'activityLogs'), where('ownerId', '==', nextUser.uid)),
        (snap) => {
          const rows: ActivityLog[] = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                ownerId: String(data.ownerId || ''),
                activityId: String(data.activityId || ''),
                activityTitle: String(data.activityTitle || ''),
                category: (data.category as ActivityCategory) || 'creative',
                durationMinutes: Number(data.durationMinutes) || 15,
                funRating: Number(data.funRating) || 5,
                note: String(data.note || ''),
                completedAtMs: tsToMs(data.completedAt),
              };
            })
            .sort((a, b) => b.completedAtMs - a.completedAtMs);
          setActivityLogs(rows);
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.LIST, 'activityLogs');
          } catch {
            // Logged structurally
          }
        }
      );
    });

    return () => {
      cleanupUserListeners();
      unsubAuth();
    };
  }, []);

  // Merge public + user's own (including private) activities without duplicates
  const allActivities = useMemo(() => {
    const map = new Map<string, Activity>();
    for (const item of publicActivities) map.set(item.id, item);
    for (const item of ownedActivities) map.set(item.id, item);
    return Array.from(map.values()).sort((a, b) => {
      // User's own recent activities first, then curated ordered by ID
      if (!a.isCurated && b.isCurated) return -1;
      if (a.isCurated && !b.isCurated) return 1;
      if (!a.isCurated && !b.isCurated) return b.createdAtMs - a.createdAtMs;
      return a.id.localeCompare(b.id);
    });
  }, [publicActivities, ownedActivities]);

  const savedIdSet = useMemo(
    () => new Set(savedActivities.map((s) => s.activityId)),
    [savedActivities]
  );

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const timeOption = TIME_FILTER_OPTIONS.find((t) => t.id === timeFilter);

    return allActivities.filter((act) => {
      if (categoryFilter !== 'all' && act.category !== categoryFilter) return false;
      if (placeFilter !== 'all' && act.place !== placeFilter && act.place !== 'anywhere') {
        return false;
      }
      if (freeOnly && act.cost !== 'free') return false;

      if (timeOption && timeOption.id !== 'all') {
        if ('minMinutes' in timeOption && act.durationMinutes < timeOption.minMinutes) {
          return false;
        }
        if (act.durationMinutes > timeOption.maxMinutes) return false;
      }

      if (q) {
        const haystack = `${act.title} ${act.summary} ${act.benefitTag}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allActivities, categoryFilter, placeFilter, freeOnly, timeFilter, searchQuery]);

  // Pick a context-aware spotlight activity based on time of day
  const spotlightActivity = useMemo(() => {
    if (filteredActivities.length === 0) return null;
    const hour = new Date().getHours();
    const preferredOrder: ActivityCategory[] =
      hour < 11
        ? ['fitness', 'upskill', 'organize']
        : hour < 17
          ? ['creative', 'upskill', 'social']
          : ['mindful', 'creative', 'organize'];

    for (const cat of preferredOrder) {
      const match = filteredActivities.find((a) => a.category === cat);
      if (match) return match;
    }
    return filteredActivities[0];
  }, [filteredActivities]);

  const gridActivities = useMemo(() => {
    if (!spotlightActivity) return filteredActivities;
    return filteredActivities.filter((a) => a.id !== spotlightActivity.id);
  }, [filteredActivities, spotlightActivity]);

  const ensureSignedIn = useCallback(async (): Promise<User | null> => {
    if (auth.currentUser) return auth.currentUser;
    const result = await signInWithGooglePopup();
    if (result.errorMessage) {
      setNotice({
        tone: 'error',
        message: result.errorMessage,
        showStandaloneLink: result.needsStandaloneBrowser || embedded,
      });
    }
    return result.user;
  }, [embedded]);

  const handleSignInClick = async () => {
    const u = await ensureSignedIn();
    if (u) {
      setNotice({
        tone: 'success',
        message: `ยินดีต้อนรับคุณ ${u.displayName || u.email || ''} เข้าสู่เพลินเวลา!`,
      });
    }
  };

  const handleSignOutClick = async () => {
    await signOutUser();
    setNotice({
      tone: 'info',
      message: 'ออกจากระบบเรียบร้อยแล้ว ยังสามารถเลือกดูและสุ่มกิจกรรมได้ตามปกติ',
    });
  };

  const handleToggleSave = async (activity: Activity) => {
    const currentUser = await ensureSignedIn();
    if (!currentUser) return;

    const saveId = `${currentUser.uid}_${activity.id}`;
    const ref = doc(db, 'savedActivities', saveId);

    try {
      if (savedIdSet.has(activity.id)) {
        await deleteDoc(ref);
        setNotice({
          tone: 'info',
          message: `นำ "${activity.title}" ออกจากรายการที่บันทึกแล้ว`,
        });
      } else {
        await setDoc(ref, {
          ownerId: currentUser.uid,
          activityId: activity.id,
          activityTitle: activity.title.slice(0, 100),
          category: activity.category,
          durationMinutes: activity.durationMinutes,
          savedAt: serverTimestamp(),
        });
        setNotice({
          tone: 'success',
          message: `บันทึก "${activity.title}" ไว้ทำทีหลังเรียบร้อยแล้ว`,
        });
      }
    } catch (err) {
      setNotice({
        tone: 'error',
        message: 'ไม่สามารถอัปเดตรายการที่บันทึกได้ กรุณาลองใหม่อีกครั้ง',
      });
      try {
        handleFirestoreError(err, OperationType.WRITE, `savedActivities/${saveId}`);
      } catch {
        // Logged structurally
      }
    }
  };

  const handleRemoveSavedById = async (saved: SavedActivity) => {
    try {
      await deleteDoc(doc(db, 'savedActivities', saved.id));
    } catch (err) {
      setNotice({ tone: 'error', message: 'ไม่สามารถลบรายการที่บันทึกได้' });
      try {
        handleFirestoreError(err, OperationType.DELETE, `savedActivities/${saved.id}`);
      } catch {
        // Logged structurally
      }
    }
  };

  const handleCompleteActivity = async (payload: {
    activity: Activity;
    durationMinutes: number;
    funRating: number;
    note: string;
  }) => {
    setIsMutating(true);
    try {
      const currentUser = await ensureSignedIn();
      if (!currentUser) return;

      await addDoc(collection(db, 'activityLogs'), {
        ownerId: currentUser.uid,
        activityId: payload.activity.id,
        activityTitle: payload.activity.title.slice(0, 100),
        category: payload.activity.category,
        durationMinutes: Math.min(300, Math.max(1, Math.round(payload.durationMinutes))),
        funRating: Math.min(5, Math.max(1, Math.round(payload.funRating))),
        note: payload.note.slice(0, 300),
        completedAt: serverTimestamp(),
      });

      setActiveSessionActivity(null);
      setNotice({
        tone: 'success',
        message: `เยี่ยมมาก! บันทึกเวลาว่างคุณภาพ ${payload.durationMinutes} นาทีกับ "${payload.activity.title}" เรียบร้อยแล้ว`,
      });
    } catch (err) {
      setNotice({
        tone: 'error',
        message: 'ไม่สามารถบันทึกประวัติกิจกรรมได้ กรุณาลองใหม่อีกครั้ง',
      });
      try {
        handleFirestoreError(err, OperationType.CREATE, 'activityLogs');
      } catch {
        // Logged structurally
      }
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteLog = async (log: ActivityLog) => {
    try {
      await deleteDoc(doc(db, 'activityLogs', log.id));
      setNotice({ tone: 'info', message: 'ลบบันทึกกิจกรรมเรียบร้อยแล้ว' });
    } catch (err) {
      setNotice({ tone: 'error', message: 'ไม่สามารถลบบันทึกได้' });
      try {
        handleFirestoreError(err, OperationType.DELETE, `activityLogs/${log.id}`);
      } catch {
        // Logged structurally
      }
    }
  };

  const handleSaveCustomActivity = async (
    input: ActivityFormInput,
    editingId?: string
  ) => {
    setIsMutating(true);
    try {
      const currentUser = await ensureSignedIn();
      if (!currentUser) return;

      if (editingId) {
        const ref = doc(db, 'activities', editingId);
        await updateDoc(ref, {
          title: input.title,
          summary: input.summary,
          category: input.category,
          durationMinutes: input.durationMinutes,
          place: input.place,
          energy: input.energy,
          cost: input.cost,
          benefitTag: input.benefitTag,
          funScore: input.funScore,
          steps: input.steps,
          isPublic: input.isPublic,
          updatedAt: serverTimestamp(),
        });
        setNotice({
          tone: 'success',
          message: `อัปเดตกิจกรรม "${input.title}" เรียบร้อยแล้ว`,
        });
      } else {
        await addDoc(collection(db, 'activities'), {
          ownerId: currentUser.uid,
          isCurated: false,
          isPublic: input.isPublic,
          title: input.title,
          summary: input.summary,
          category: input.category,
          durationMinutes: input.durationMinutes,
          place: input.place,
          energy: input.energy,
          cost: input.cost,
          benefitTag: input.benefitTag,
          funScore: input.funScore,
          steps: input.steps,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setNotice({
          tone: 'success',
          message: `เพิ่มกิจกรรม "${input.title}" เข้าคลังเรียบร้อยแล้ว!`,
        });
      }

      setCreateDialogOpen(false);
      setEditingActivity(null);
    } catch (err) {
      setNotice({
        tone: 'error',
        message: 'ไม่สามารถบันทึกกิจกรรมได้ กรุณาตรวจสอบข้อมูลแล้วลองใหม่',
      });
      try {
        handleFirestoreError(
          err,
          editingId ? OperationType.UPDATE : OperationType.CREATE,
          editingId ? `activities/${editingId}` : 'activities'
        );
      } catch {
        // Logged structurally
      }
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteCustomActivity = async (activity: Activity) => {
    if (!user || activity.ownerId !== user.uid || activity.isCurated) return;
    try {
      await deleteDoc(doc(db, 'activities', activity.id));
      setNotice({
        tone: 'info',
        message: `ลบกิจกรรม "${activity.title}" เรียบร้อยแล้ว`,
      });
    } catch (err) {
      setNotice({ tone: 'error', message: 'ไม่สามารถลบกิจกรรมนี้ได้' });
      try {
        handleFirestoreError(err, OperationType.DELETE, `activities/${activity.id}`);
      } catch {
        // Logged structurally
      }
    }
  };

  const resetFilters = () => {
    setTimeFilter('all');
    setCategoryFilter('all');
    setPlaceFilter('all');
    setFreeOnly(false);
    setSearchQuery('');
  };

  const hasActiveFilters =
    timeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    placeFilter !== 'all' ||
    freeOnly ||
    searchQuery.trim().length > 0;

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <button
            type="button"
            className="brand-mark"
            onClick={() => setActiveTab('explore')}
          >
            <span className="brand-icon" aria-hidden="true">
              <Sparkles size={20} strokeWidth={2.2} />
            </span>
            <span>
              <span className="brand-name">เพลินเวลา</span>
              <span className="brand-sub">เวลาว่างที่ทั้งสนุกและมีประโยชน์</span>
            </span>
          </button>

          <nav className="nav-tabs" aria-label="เมนูหลัก">
            <button
              type="button"
              className="nav-tab"
              aria-current={activeTab === 'explore' ? 'page' : undefined}
              onClick={() => setActiveTab('explore')}
            >
              <Compass size={16} aria-hidden="true" />
              ค้นหากิจกรรม
            </button>
            <button
              type="button"
              className="nav-tab"
              aria-current={activeTab === 'spinner' ? 'page' : undefined}
              onClick={() => setActiveTab('spinner')}
            >
              <Dices size={16} aria-hidden="true" />
              สุ่มเลย
            </button>
            <button
              type="button"
              className="nav-tab"
              aria-current={activeTab === 'journey' ? 'page' : undefined}
              onClick={() => setActiveTab('journey')}
            >
              <BookmarkCheck size={16} aria-hidden="true" />
              บันทึกของฉัน
              {user && activityLogs.length > 0 && (
                <span className="tab-count tabular">{activityLogs.length}</span>
              )}
            </button>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEditingActivity(null);
                setCreateDialogOpen(true);
              }}
            >
              <Plus size={16} aria-hidden="true" />
              เพิ่มไอเดีย
            </button>

            {user ? (
              <div className="user-pill">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    className="user-avatar"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="user-avatar" aria-hidden="true">
                    {(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="user-name">{user.displayName || 'บัญชีของฉัน'}</span>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ width: 30, height: 30 }}
                  onClick={handleSignOutClick}
                  aria-label="ออกจากระบบ"
                  title="ออกจากระบบ"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSignInClick}
              >
                <LogIn size={15} aria-hidden="true" />
                เข้าสู่ระบบ
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="page-main">
        {notice && (
          <div
            className={`notice-banner ${notice.tone}`}
            role={notice.tone === 'error' ? 'alert' : 'status'}
          >
            <div className="notice-text">
              {notice.tone === 'error' ? (
                <AlertCircle size={18} aria-hidden="true" />
              ) : (
                <CheckCircle2 size={18} aria-hidden="true" />
              )}
              <span>{notice.message}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {notice.showStandaloneLink && (
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{ padding: '0.38rem 0.82rem', fontSize: '0.84rem' }}
                >
                  <ExternalLink size={14} aria-hidden="true" />
                  Open in Browser to Sign In
                </a>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{ width: 30, height: 30 }}
                onClick={() => setNotice(null)}
                aria-label="ปิดการแจ้งเตือน"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'explore' && (
          <>
            <section className="finder-shell" aria-label="ตัวเลือกค้นหากิจกรรมเวลาว่าง">
              <div className="finder-panel">
                <div>
                  <h1 className="hero-title">
                    ว่างอยู่ใช่ไหม? เลือกเวลาที่มี แล้วเปลี่ยนนาทีว่างให้สนุกและคุ้มค่า
                  </h1>
                  <p className="hero-lead">
                    บอกเราว่ามีเวลากี่นาทีและอยากได้อารมณ์แบบไหน เราช่วยคัดกิจกรรมที่ลงมือทำได้ทันทีพร้อมขั้นตอนและตัวจับเวลา
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="filter-group">
                    <span className="filter-label">
                      <Clock size={14} aria-hidden="true" />
                      มีเวลาว่างประมาณเท่าไร?
                    </span>
                    <div className="chip-row" role="group" aria-label="กรองตามเวลาที่มี">
                      {TIME_FILTER_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className="chip"
                          aria-pressed={timeFilter === opt.id}
                          onClick={() => setTimeFilter(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="filter-group">
                    <span className="filter-label">
                      <Sparkles size={14} aria-hidden="true" />
                      อยากได้อารมณ์หรือประโยชน์ด้านไหน?
                    </span>
                    <div className="chip-row" role="group" aria-label="กรองตามหมวดหมู่">
                      <button
                        type="button"
                        className="chip"
                        aria-pressed={categoryFilter === 'all'}
                        onClick={() => setCategoryFilter('all')}
                      >
                        ทุกหมวด
                      </button>
                      {CATEGORY_LIST.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          className="chip"
                          aria-pressed={categoryFilter === cat.id}
                          onClick={() => setCategoryFilter(cat.id)}
                        >
                          <CategoryIcon category={cat.id} size={14} />
                          {cat.shortLabel}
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
                        placeholder="ค้นหา เช่น วาดรูป, ทำอาหาร, ยืดเหยียด, อ่านหนังสือ..."
                        aria-label="ค้นหากิจกรรม"
                      />
                    </div>

                    <select
                      className="select-pill"
                      value={placeFilter}
                      onChange={(e) => setPlaceFilter(e.target.value as ActivityPlace | 'all')}
                      aria-label="กรองตามสถานที่"
                    >
                      <option value="all">ทุกสถานที่</option>
                      <option value="home">อยู่บ้าน</option>
                      <option value="outside">ออกไปข้างนอก</option>
                    </select>

                    <button
                      type="button"
                      className="chip"
                      aria-pressed={freeOnly}
                      onClick={() => setFreeOnly((prev) => !prev)}
                    >
                      ฟรีเท่านั้น
                    </button>

                    {hasActiveFilters && (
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

              <SpinnerDeck
                pool={filteredActivities}
                onStartActivity={(act) => setActiveSessionActivity(act)}
              />
            </section>

            {loadingCatalog ? (
              <div className="skeleton-grid" aria-busy="true" aria-label="กำลังโหลดกิจกรรม">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="skeleton-card" />
                ))}
              </div>
            ) : filteredActivities.length === 0 ? (
              <section className="empty-state">
                <MapPin size={34} color="var(--ink-muted)" aria-hidden="true" />
                <h2>ยังไม่เจอกิจกรรมที่ตรงกับเงื่อนไขทั้งหมด</h2>
                <p>
                  ลองขยายช่วงเวลา ปรับหมวดหมู่ หรือเพิ่มไอเดียกิจกรรมในแบบที่คุณชอบเข้าคลังได้เลย
                </p>
                <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-secondary" onClick={resetFilters}>
                    <RotateCcw size={15} aria-hidden="true" />
                    แสดงกิจกรรมทั้งหมด
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setEditingActivity(null);
                      setCreateDialogOpen(true);
                    }}
                  >
                    <Plus size={15} aria-hidden="true" />
                    เพิ่มไอเดียของตัวเอง
                  </button>
                </div>
              </section>
            ) : (
              <>
                {spotlightActivity && (
                  <FeaturedSpotlight
                    activity={spotlightActivity}
                    isSaved={savedIdSet.has(spotlightActivity.id)}
                    onStart={(act) => setActiveSessionActivity(act)}
                    onToggleSave={handleToggleSave}
                  />
                )}

                <div className="section-head">
                  <h2 className="section-title">คลังกิจกรรมทั้งหมดที่ตรงกับคุณ</h2>
                  <span className="section-meta tabular">
                    พบ {filteredActivities.length} กิจกรรม
                  </span>
                </div>

                <div className="activity-grid">
                  {gridActivities.map((act) => (
                    <ActivityCard
                      key={act.id}
                      activity={act}
                      isSaved={savedIdSet.has(act.id)}
                      isOwner={Boolean(user && act.ownerId === user.uid)}
                      onStart={(a) => setActiveSessionActivity(a)}
                      onToggleSave={handleToggleSave}
                      onEdit={(a) => {
                        setEditingActivity(a);
                        setCreateDialogOpen(true);
                      }}
                      onDelete={handleDeleteCustomActivity}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {activeTab === 'spinner' && (
          <section className="spinner-fullscreen" aria-label="โหมดสุ่มกิจกรรมเต็มจอ">
            <div className="finder-panel" style={{ padding: '1.35rem 1.5rem' }}>
              <div className="filter-group">
                <span className="filter-label">
                  <Clock size={14} aria-hidden="true" />
                  เลือกกรอบเวลาก่อนสุ่ม
                </span>
                <div className="chip-row">
                  {TIME_FILTER_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className="chip"
                      aria-pressed={timeFilter === opt.id}
                      onClick={() => setTimeFilter(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <span className="filter-label">
                  <Sparkles size={14} aria-hidden="true" />
                  เลือกหมวดที่อยากสุ่ม
                </span>
                <div className="chip-row">
                  <button
                    type="button"
                    className="chip"
                    aria-pressed={categoryFilter === 'all'}
                    onClick={() => setCategoryFilter('all')}
                  >
                    สุ่มทุกหมวด
                  </button>
                  {CATEGORY_LIST.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className="chip"
                      aria-pressed={categoryFilter === cat.id}
                      onClick={() => setCategoryFilter(cat.id)}
                    >
                      <CategoryIcon category={cat.id} size={14} />
                      {cat.shortLabel}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <SpinnerDeck
              pool={filteredActivities}
              variant="full"
              onStartActivity={(act) => setActiveSessionActivity(act)}
            />
          </section>
        )}

        {activeTab === 'journey' && (
          <MyJourneyView
            isSignedIn={Boolean(user)}
            activities={allActivities}
            savedActivities={savedActivities}
            activityLogs={activityLogs}
            userId={user?.uid ?? null}
            onSignIn={handleSignInClick}
            onStartActivity={(act) => setActiveSessionActivity(act)}
            onToggleSave={handleToggleSave}
            onRemoveSavedById={handleRemoveSavedById}
            onDeleteLog={handleDeleteLog}
            onOpenCreate={() => {
              setEditingActivity(null);
              setCreateDialogOpen(true);
            }}
            onEditActivity={(act) => {
              setEditingActivity(act);
              setCreateDialogOpen(true);
            }}
            onDeleteActivity={handleDeleteCustomActivity}
          />
        )}
      </main>

      <ActivitySessionDialog
        activity={activeSessionActivity}
        isSignedIn={Boolean(user)}
        isSubmitting={isMutating}
        onClose={() => setActiveSessionActivity(null)}
        onComplete={handleCompleteActivity}
      />

      <CreateActivityDialog
        open={createDialogOpen}
        editingActivity={editingActivity}
        isSignedIn={Boolean(user)}
        isSubmitting={isMutating}
        onClose={() => {
          setCreateDialogOpen(false);
          setEditingActivity(null);
        }}
        onSave={handleSaveCustomActivity}
      />
    </>
  );
}

export default App;
