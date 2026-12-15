import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  Mail,
  Plus,
  Save,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import {
  CALENDAR_EVENTS,
  FAQ_ITEMS,
  RESOURCE_LIBRARY,
  STUDENT_ACADEMY_MODULES,
  TEACHER_ACADEMY_MODULES,
  type AcademyModule,
} from '../data/academy.ts';
import { ERASMUS_OFFICIAL_RESOURCES } from '../data/erasmus.ts';
import { SAMPLE_GALLERY_PROJECTS } from '../data/programs.ts';
import { apiFetch } from '../lib/api.ts';
import { exportToPdf } from '../lib/exporters.ts';
import type {
  ProgramCallRecord,
  ProjectRecord,
  PublicGalleryProject,
  SiteSettingsRecord,
  UserProfile,
} from '../types/app.ts';

/* ==================== 1. EDUCATION ACADEMY PAGE ==================== */
interface EducationAcademyPageProps {
  user: UserProfile | null;
  onOpenAuth: (tab?: 'student' | 'teacher' | 'admin') => void;
}

interface ProgressRow {
  moduleId: string;
  track: string;
  completedLessons: string[];
  quizScore: number;
  completed: boolean;
}

export function EducationAcademyPage({ user, onOpenAuth }: EducationAcademyPageProps) {
  const [track, setTrack] = useState<'student' | 'teacher'>(
    user && user.role !== 'student' ? 'teacher' : 'student',
  );
  const modules = track === 'student' ? STUDENT_ACADEMY_MODULES : TEACHER_ACADEMY_MODULES;
  const [selectedId, setSelectedId] = useState<string>(modules[0].id);
  const [progressMap, setProgressMap] = useState<Record<string, ProgressRow>>({});
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSelectedId(modules[0].id);
    setAnswers({});
    setFeedback(null);
  }, [track, modules]);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ progress: ProgressRow[] }>('/api/academy/progress', { requireToken: true })
      .then((res) => {
        const map: Record<string, ProgressRow> = {};
        for (const r of res.progress) map[r.moduleId] = r;
        setProgressMap(map);
      })
      .catch(() => {});
  }, [user]);

  const activeModule: AcademyModule = modules.find((m) => m.id === selectedId) ?? modules[0];
  const currentProgress = progressMap[activeModule.id];

  const handleSubmitQuiz = async () => {
    const total = activeModule.quiz.length;
    let correct = 0;
    activeModule.quiz.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct += 1;
    });
    const score = Math.round((correct / Math.max(1, total)) * 100);
    const passed = score >= 50;
    setFeedback(
      passed
        ? `Tebrikler! ${total} sorudan ${correct} doğru yanıt (${score} puan). Modül tamamlandı olarak işaretlendi.`
        : `${total} sorudan ${correct} doğru yanıt (${score} puan). Dersleri gözden geçirip tekrar deneyebilirsin.`,
    );

    if (!user) return;
    setSaving(true);
    try {
      const res = await apiFetch<{ progress: ProgressRow }>('/api/academy/progress', {
        method: 'POST',
        requireToken: true,
        body: JSON.stringify({
          moduleId: activeModule.id,
          track,
          completedLessons: activeModule.lessons.map((l) => l.id),
          quizScore: score,
          completed: passed,
        }),
      });
      setProgressMap((prev) => ({ ...prev, [activeModule.id]: res.progress }));
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  const completedInTrack = modules.filter((m) => progressMap[m.id]?.completed).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
            Etkileşimli Öğrenme Modülleri & Mini Sınavlar
          </div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Eğitim Akademisi
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Öğrenciler için bilimsel düşünme ve kodlama; öğretmenler için proje danışmanlığı, Erasmus+ ve eTwinning eğitimleri.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTrack('student')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              track === 'student'
                ? 'bg-blue-700 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            Öğrenci Akademisi ({STUDENT_ACADEMY_MODULES.length})
          </button>
          <button
            type="button"
            onClick={() => setTrack('teacher')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              track === 'teacher'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            Öğretmen Akademisi ({TEACHER_ACADEMY_MODULES.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-3">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">İlerleme Durumu</span>
              <span className="font-mono-tabular font-bold text-blue-700 dark:text-blue-400">
                {completedInTrack} / {modules.length} Modül
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-blue-700 transition-all"
                style={{ width: `${Math.round((completedInTrack / Math.max(1, modules.length)) * 100)}%` }}
              />
            </div>
            {completedInTrack > 0 && (
              <button
                type="button"
                onClick={() =>
                  exportToPdf(
                    'ProjeLab Platform Tamamlama Belgesi',
                    `Katilimci: ${user?.displayName || 'Katilimci'} | Tarih: ${new Date().toLocaleDateString('tr-TR')}`,
                    [
                      {
                        heading: 'Tamamlanan Egitim Programi',
                        body: `${track === 'student' ? 'Ogrenci Proje Akademisi' : 'Ogretmen Proje Akademisi'} kapsaminda ${completedInTrack}/${modules.length} modul basariyla tamamlanmistir.`,
                      },
                      {
                        heading: 'Resmiyet Bilgilendirmesi',
                        body: 'Bu belge ProjeLab platform ici tamamlama belgesidir; resmi MEB hizmet ici egitim sertifikasi veya kurumsal resmi diploma yerine gecmez.',
                      },
                    ],
                    'projelab-tamamlama-belgesi.pdf',
                  )
                }
                className="w-full mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
              >
                <Award className="w-4 h-4" />
                Platform Tamamlama Belgesi İndir (PDF)
              </button>
            )}
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Platform tamamlama belgeleri eğitim içi motivasyon amaçlıdır; resmî MEB hizmet içi sertifikası değildir.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-1.5">
            {modules.map((m) => {
              const done = Boolean(progressMap[m.id]?.completed);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(m.id);
                    setAnswers({});
                    setFeedback(null);
                  }}
                  className={`w-full text-left p-3 rounded-lg transition-colors cursor-pointer ${
                    m.id === activeModule.id
                      ? 'bg-blue-700 text-white'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold leading-snug">{m.title}</span>
                    {done && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  </div>
                  <div className={`text-[11px] mt-1 ${m.id === activeModule.id ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {m.category} · {m.duration} · {m.level}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
              {activeModule.category} · {activeModule.duration} · {activeModule.level}
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {activeModule.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{activeModule.summary}</p>
          </div>

          <div className="space-y-4">
            {activeModule.lessons.map((lesson, idx) => (
              <div key={lesson.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
                <div className="font-display font-bold text-sm text-slate-900 dark:text-white">
                  {idx + 1}. {lesson.title}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{lesson.content}</p>
                <div className="text-xs text-blue-800 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 p-3 rounded-lg">
                  <strong>Örnek Uygulama:</strong> {lesson.example}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20 text-sm text-emerald-900 dark:text-emerald-200">
            <strong>Uygulama Görevi:</strong> {activeModule.task}
          </div>

          {/* Mini Quiz */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Modül Kontrol Sınavı
              </h3>
              {currentProgress?.completed && (
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 font-mono-tabular">
                  Tamamlandı (Son Puan: {currentProgress.quizScore})
                </span>
              )}
            </div>

            {activeModule.quiz.map((q, qIdx) => (
              <div key={qIdx} className="space-y-2">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {qIdx + 1}. {q.question}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                      className={`text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                        answers[qIdx] === oIdx
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-200 font-semibold'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {feedback && (
              <div className="p-3.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-sm text-blue-900 dark:text-blue-200">
                {feedback}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={handleSubmitQuiz}
                className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
              >
                {saving ? 'Kaydediliyor...' : 'Yanıtları Kontrol Et ve Kaydet'}
              </button>
              {!user && (
                <button
                  type="button"
                  onClick={() => onOpenAuth('student')}
                  className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  İlerlemeni kaydetmek için giriş yap
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== 2. RESOURCE LIBRARY PAGE ==================== */
export function ResourceLibraryPage() {
  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('Tümü');
  const [typeFilter, setTypeFilter] = useState('Tümü');

  const combinedResources = useMemo(() => {
    const erasmusMapped = ERASMUS_OFFICIAL_RESOURCES.map((e, i) => ({
      id: `er-${i}`,
      title: e.name,
      organization: 'Avrupa Komisyonu / Türkiye UA',
      program: e.program,
      type: 'Resmî AB Kaynağı',
      ageGroup: 'Öğretmen / Kurum',
      year: e.year,
      version: e.version,
      lastChecked: e.lastChecked,
      freshness: 'Güncel' as const,
      url: e.url,
      description: 'Erasmus+ ve eTwinning başvuru, mesafe hesaplama, ortak bulma ve program rehberi resmî bağlantısı.',
      isOfficialTemplate: true,
    }));
    return [...RESOURCE_LIBRARY, ...erasmusMapped];
  }, []);

  const programs = useMemo(
    () => ['Tümü', ...Array.from(new Set(combinedResources.map((r) => r.program)))],
    [combinedResources],
  );
  const types = useMemo(
    () => ['Tümü', ...Array.from(new Set(combinedResources.map((r) => r.type)))],
    [combinedResources],
  );

  const filtered = useMemo(() => {
    return combinedResources.filter((r) => {
      if (programFilter !== 'Tümü' && r.program !== programFilter) return false;
      if (typeFilter !== 'Tümü' && r.type !== typeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!`${r.title} ${r.organization} ${r.description} ${r.program}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [combinedResources, programFilter, typeFilter, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
          Doğrulanmış Resmî Kılavuzlar, Akademik Arşivler ve Açık Eğitim Kaynakları
        </div>
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          Kaynak Kütüphanesi
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          TÜBİTAK, TEKNOFEST, DergiPark, YÖK Tez, NASA, CERN, ESA, MEB, Türkiye Ulusal Ajansı ve Avrupa Komisyonu resmî bağlantıları.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Kaynak, kurum veya konu ara (ör. DergiPark, NASA, Erasmus)..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
          />
        </div>
        <select
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
        >
          {programs.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
        >
          {types.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((r) => (
          <div key={r.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {r.organization} · {r.type} · {r.year}
              </div>
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">{r.title}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{r.description}</p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-mono-tabular">Kontrol: {r.lastChecked}</span>
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Resmî Kaynağı Aç <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 3. EVENTS & CALENDAR PAGE ==================== */
interface EventsCalendarPageProps {
  user: UserProfile | null;
  calls: ProgramCallRecord[];
  onOpenAuth: (tab?: 'student' | 'teacher' | 'admin') => void;
}

export function EventsCalendarPage({ user, calls, onOpenAuth }: EventsCalendarPageProps) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ events: Array<{ eventId: string }> }>('/api/events/saved', { requireToken: true })
      .then((res) => setSavedIds(res.events.map((e) => e.eventId)))
      .catch(() => {});
  }, [user]);

  const toggleSave = async (ev: (typeof CALENDAR_EVENTS)[number]) => {
    if (!user) {
      onOpenAuth('student');
      return;
    }
    const exists = savedIds.includes(ev.id);
    try {
      if (exists) {
        await apiFetch(`/api/events/saved/${ev.id}`, { method: 'DELETE', requireToken: true });
        setSavedIds((prev) => prev.filter((id) => id !== ev.id));
        setNotice(`"${ev.title}" kişisel takviminden kaldırıldı.`);
      } else {
        await apiFetch('/api/events/saved', {
          method: 'POST',
          requireToken: true,
          body: JSON.stringify({ eventId: ev.id, title: ev.title, eventDate: ev.date, program: ev.program }),
        });
        setSavedIds((prev) => [...prev, ev.id]);
        setNotice(`"${ev.title}" kişisel takvimine eklendi.`);
      }
    } catch {
      setNotice('Takvim güncellenemedi.');
    }
  };

  const getDaysRemaining = (dateStr: string) => {
    const diff = Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? `${diff} gün kaldı` : 'Tarihi kontrol ediniz';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
          Yarışma Çağrıları, Bilim Şenlikleri ve Kişisel Takvim
        </div>
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          Etkinlikler ve Yarışma Takvimi
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          TÜBİTAK, TEKNOFEST, Erasmus+, eTwinning ve bilimsel özel günleri takip et; önemli tarihleri kişisel takvimine ekle.
        </p>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-xs text-blue-900 dark:text-blue-200 flex justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="underline cursor-pointer">Kapat</button>
        </div>
      )}

      {calls.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Güncel Program Çağrı Dönemleri
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {calls.map((c) => (
              <div key={c.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5">
                <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {c.callYear} · {c.status}
                </div>
                <div className="font-display font-bold text-sm text-slate-900 dark:text-white">{c.programName}</div>
                <div className="font-mono-tabular text-xs text-slate-600 dark:text-slate-300">
                  Son Tarih: {c.deadline} ({c.timezone})
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{c.eligibilitySummary}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CALENDAR_EVENTS.map((ev) => {
          const saved = savedIds.includes(ev.id);
          return (
            <div key={ev.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-blue-700 dark:text-blue-400">{ev.program} · {ev.audience}</span>
                  <span className="font-mono-tabular font-bold text-slate-700 dark:text-slate-300">{getDaysRemaining(ev.date)}</span>
                </div>
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">{ev.title}</h3>
                <div className="text-xs text-slate-500 font-mono-tabular inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> {ev.date} · {ev.category}
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <a
                  href={ev.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:underline"
                >
                  Resmî Duyuru <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => toggleSave(ev)}
                  className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                    saved
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200'
                  }`}
                >
                  {saved ? 'Takvimimde Kayıtlı' : 'Takvimime Ekle'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== 4. PROJECT GALLERY PAGE ==================== */
interface ProjectGalleryPageProps {
  publicProjects: PublicGalleryProject[];
}

export function ProjectGalleryPage({ publicProjects }: ProjectGalleryPageProps) {
  const [programFilter, setProgramFilter] = useState('Tümü');
  const [search, setSearch] = useState('');

  const items = useMemo(() => {
    const approved = publicProjects.map((p) => ({
      id: `pub-${p.id}`,
      title: p.title,
      program: p.programType,
      level: p.educationLevel,
      category: p.category || p.thematicArea,
      summary: p.summary || 'Öğrenci, veli ve danışman onayıyla yayımlanan proje özeti.',
      author: p.authorAlias,
      isExample: false,
    }));
    const samples = SAMPLE_GALLERY_PROJECTS.map((s) => ({
      id: s.id,
      title: s.title,
      program: s.program,
      level: s.educationLevel,
      category: `${s.mainArea} · ${s.thematicArea}`,
      summary: s.summary,
      author: s.authorAlias,
      isExample: true,
    }));
    return [...approved, ...samples];
  }, [publicProjects]);

  const filtered = useMemo(() => {
    return items.filter((i) => {
      if (programFilter !== 'Tümü' && !i.program.toLowerCase().includes(programFilter.toLowerCase())) return false;
      if (search.trim() && !`${i.title} ${i.category} ${i.summary}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [items, programFilter, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
          KVKK & Çocuk Gizliliği Uyumlu Paylaşım Vitrini
        </div>
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          Proje Galerisi
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Galeride yalnızca öğrenci, veli ve danışman öğretmen üçlü onayıyla paylaşılan çalışmalar (takma adla) ve ilham amaçlı örnek projeler yer alır.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Proje veya tema ara..."
          className="flex-1 min-w-[220px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
        />
        {['Tümü', 'TÜBİTAK', 'TEKNOFEST', 'Erasmus', 'eTwinning'].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setProgramFilter(f)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              programFilter === f
                ? 'bg-blue-700 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => (
          <div key={item.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {item.program} · {item.level} · {item.isExample ? 'Örnek Proje' : 'Onaylı Paylaşım'}
              </div>
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">{item.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.summary}</p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between text-xs text-slate-500">
              <span>{item.category}</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">{item.author}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 5. ABOUT, FAQ & CONTACT PAGES ==================== */
export function AboutPage({ platformName, slogan }: { platformName: string; slogan: string }) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="space-y-2">
        <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">Hakkımızda, Güvenlik & Kullanım Rehberi</div>
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">{platformName}</h1>
        <p className="text-base text-slate-600 dark:text-slate-300">{slogan}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Eğitsel Misyonumuz</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            7–19 yaş aralığındaki öğrencilerin yalnızca hazır bilgiye ulaşmasını değil; problem belirleme, bilimsel araştırma, prototipleme, veri analizi, etik raporlama ve sunum becerilerini adım adım geliştirmesini destekliyoruz. Aynı çatı altında öğretmenler için TÜBİTAK, TEKNOFEST, Erasmus+ ve eTwinning proje geliştirme araçları sunuyoruz.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            KVKK ve Çocuk Veri Güvenliği İlkeleri
          </h2>
          <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1.5 list-disc pl-5">
            <li>Öğrencilerden T.C. kimlik no, telefon, açık adres, doğum tarihi veya gerçek fotoğraf istenmez.</li>
            <li>Öğrenciler arası denetimsiz özel mesajlaşma bulunmaz; takım çalışması davet kodu ve öğretmen gözetimiyle yürütülür.</li>
            <li>Yapay zekâya iletilen metinlerdeki kişisel veri örüntüleri sunucu tarafında otomatik anonimleştirilir.</li>
            <li>Kullanıcılar istedikleri zaman tüm verilerini indirebilir veya hesaplarını kalıcı olarak silebilir.</li>
          </ul>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Hızlı Kullanım Kılavuzu</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600 dark:text-slate-300">
          <div className="space-y-1">
            <div className="font-bold text-slate-900 dark:text-white">Öğrenciler İçin</div>
            <p>Takma ad ve yaş grubunla kaydol, Proje Atölyesi’nde 29 aşamalı rehberle ilerle, Dijital Araçlar’la deney verini grafiğe çevir ve raporunu Word/PDF/PPTX indir.</p>
          </div>
          <div className="space-y-1">
            <div className="font-bold text-slate-900 dark:text-white">Öğretmenler İçin</div>
            <p>Öğretmen Akademisi’nde KA122-SCH, KA210-SCH ve eTwinning çalışma alanlarını kullan; öğrenci projelerine davet koduyla katılıp metni bozmadan geri bildirim yaz.</p>
          </div>
          <div className="space-y-1">
            <div className="font-bold text-slate-900 dark:text-white">Resmî Başvuru Uyarısı</div>
            <p>ProjeLab bir hazırlık atölyesidir. Hazırlanan raporlar ve başvuru metinleri ilgili kurumların (TÜBİTAK, TEKNOFEST, AB/UA, ESEP) resmî portallarından teslim edilmelidir.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">Yardım Merkezi</div>
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">Sıkça Sorulan Sorular</h1>
      </div>
      <div className="space-y-3">
        {FAQ_ITEMS.map((item, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
            >
              <span className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-white">{item.q}</span>
              <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${openIdx === idx ? 'rotate-180' : ''}`} />
            </button>
            {openIdx === idx && (
              <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage({ user }: { user: UserProfile | null }) {
  const [name, setName] = useState(user?.displayName ?? '');
  const [role, setRole] = useState(user?.role ?? 'student');
  const [email, setEmail] = useState(user?.email ?? '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim() || !message.trim()) {
      setStatus('Lütfen ad/takma ad, konu ve mesaj alanlarını doldurun.');
      return;
    }
    setSending(true);
    setStatus(null);
    try {
      await apiFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, role, email, subject, message }),
      });
      setSubject('');
      setMessage('');
      setStatus('Mesajınız platform yöneticisine güvenli şekilde iletildi.');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Mesaj gönderilemedi.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">Destek & Geri Bildirim</div>
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">İletişim ve Destek</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Öneri, teknik destek veya yarışma güncelleme bildirimlerinizi iletebilirsiniz. Öğrenciler için e-posta alanı isteğe bağlıdır.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Ad veya Takma Ad</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Kullanıcı Rolü</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              <option value="student">Öğrenci</option>
              <option value="teacher">Öğretmen / Danışman</option>
              <option value="parent">Veli</option>
              <option value="institution_admin">Okul Yöneticisi</option>
            </select>
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">E-posta (İsteğe Bağlı)</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Konu</span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Örn. Çağrı yılı güncelleme veya teknik destek"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </label>
        </div>
        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-300">Mesajınız</span>
          <textarea
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Kişisel kimlik bilgisi (T.C. kimlik no, telefon vb.) eklemeden mesajınızı yazın..."
            className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
          />
        </label>
        {status && (
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-xs text-blue-900 dark:text-blue-200">{status}</div>
        )}
        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
        >
          <Send className="w-4 h-4" />
          {sending ? 'Gönderiliyor...' : 'Mesajı Gönder'}
        </button>
      </form>
    </div>
  );
}

/* ==================== 6. ADMIN PANEL PAGE ==================== */
interface AdminPanelPageProps {
  user: UserProfile | null;
  onSettingsUpdated: (settings: SiteSettingsRecord) => void;
  onBootstrapReload: () => Promise<void>;
  onOpenAuth: (tab?: 'student' | 'teacher' | 'admin') => void;
}

interface AdminOverview {
  users: UserProfile[];
  calls: ProgramCallRecord[];
  messages: Array<{ id: number; name: string; role: string; email: string | null; subject: string; message: string; createdAt: string }>;
  projects: ProjectRecord[];
  settings: SiteSettingsRecord | null;
  totalVisits: number;
  geminiConfigured: boolean;
}

export function AdminPanelPage({ user, onSettingsUpdated, onBootstrapReload, onOpenAuth }: AdminPanelPageProps) {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [tab, setTab] = useState<'branding' | 'calls' | 'users' | 'messages'>('branding');
  const [platformName, setPlatformName] = useState('');
  const [slogan, setSlogan] = useState('');
  const [aiDailyLimit, setAiDailyLimit] = useState(40);
  const [widgetsConfig, setWidgetsConfig] = useState<Record<string, boolean>>({});
  const [announcements, setAnnouncements] = useState<SiteSettingsRecord['announcements']>([]);
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnBody, setNewAnnBody] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadAdmin = async () => {
    try {
      const res = await apiFetch<AdminOverview>('/api/admin/overview', { requireToken: true });
      setData(res);
      if (res.settings) {
        setPlatformName(res.settings.platformName);
        setSlogan(res.settings.slogan);
        setAiDailyLimit(res.settings.aiDailyLimit);
        setWidgetsConfig(res.settings.widgetsConfig ?? {});
        setAnnouncements(res.settings.announcements ?? []);
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Yönetici verileri yüklenemedi.');
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAdmin();
    }
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Yönetici Yetkisi Gerekiyor
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Platform ayarları, kullanıcı yetkileri ve çağrı takvimini yönetmek için doğrulanmış yönetici hesabıyla giriş yapın.
        </p>
        <button
          type="button"
          onClick={() => onOpenAuth('admin')}
          className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
        >
          Yönetici Girişi Yap
        </button>
      </div>
    );
  }

  const handleSaveSettings = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await apiFetch<{ settings: SiteSettingsRecord }>('/api/admin/settings', {
        method: 'PATCH',
        requireToken: true,
        body: JSON.stringify({ platformName, slogan, aiDailyLimit, widgetsConfig, announcements }),
      });
      onSettingsUpdated(res.settings);
      await onBootstrapReload();
      setNotice('Platform ayarları güncellendi.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Ayarlar kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateUser = async (targetId: number, updates: { role?: string; verified?: boolean }) => {
    try {
      await apiFetch(`/api/admin/users/${targetId}`, {
        method: 'PATCH',
        requireToken: true,
        body: JSON.stringify(updates),
      });
      await loadAdmin();
      setNotice('Kullanıcı yetkisi güncellendi.');
    } catch {
      setNotice('Kullanıcı güncellenemedi.');
    }
  };

  const handleUpdateCall = async (call: ProgramCallRecord) => {
    try {
      await apiFetch(`/api/admin/calls/${call.id}`, {
        method: 'PATCH',
        requireToken: true,
        body: JSON.stringify({
          callYear: call.callYear,
          deadline: call.deadline,
          status: call.status,
          officialUrl: call.officialUrl,
        }),
      });
      await onBootstrapReload();
      setNotice(`"${call.programName}" çağrı bilgileri güncellendi.`);
    } catch {
      setNotice('Çağrı güncellenemedi.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">Platform Yönetim Merkezi</div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">Yönetici Paneli</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['branding', 'Marka, Bileşenler & Duyurular'],
              ['calls', 'Çağrı Yılları & Yarışmalar'],
              ['users', 'Kullanıcılar & Roller'],
              ['messages', 'İletişim Kutusu'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === id
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Real KPI Row */}
      {data && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="text-xs text-slate-500">Kayıtlı Kullanıcılar</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{data.users.length}</div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="text-xs text-slate-500">Toplam Proje</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{data.projects.length}</div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="text-xs text-slate-500">Gerçek Ziyaret Kaydı</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{data.totalVisits}</div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="text-xs text-slate-500">İletişim Mesajları</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{data.messages.length}</div>
          </div>
        </div>
      )}

      {notice && (
        <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-xs text-blue-900 dark:text-blue-200 flex justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="underline cursor-pointer">Kapat</button>
        </div>
      )}

      {tab === 'branding' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Platform Adı</span>
              <input
                type="text"
                value={platformName}
                onChange={(e) => setPlatformName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Platform Sloganı</span>
              <input
                type="text"
                value={slogan}
                onChange={(e) => setSlogan(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Günlük Yapay Zekâ Kullanım Limiti</span>
              <input
                type="number"
                min={5}
                max={500}
                value={aiDailyLimit}
                onChange={(e) => setAiDailyLimit(Number(e.target.value) || 40)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-tabular text-slate-900 dark:text-white"
              />
            </label>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-900 dark:text-white">Ana Sayfa Bileşen Kontrolü</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {[
                ['clock', 'Canlı Saat & Tarih'],
                ['weather', 'Hava Durumu (Afyonkarahisar)'],
                ['search', 'Akıllı Arama'],
                ['visitorStats', 'Ziyaretçi İstatistikleri'],
                ['countdown', 'Yarışma Geri Sayımı'],
                ['dailyFact', 'Günün Bilgisi & Sözü'],
                ['quickNotes', 'Hızlı Notlar'],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={widgetsConfig[key] !== false}
                    onChange={(e) => setWidgetsConfig((prev) => ({ ...prev, [key]: e.target.checked }))}
                  />
                  <span className="text-slate-700 dark:text-slate-300">{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-bold text-slate-900 dark:text-white">Duyurular ({announcements.length})</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <input
                type="text"
                value={newAnnTitle}
                onChange={(e) => setNewAnnTitle(e.target.value)}
                placeholder="Duyuru başlığı"
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={newAnnBody}
                onChange={(e) => setNewAnnBody(e.target.value)}
                placeholder="Duyuru içeriği"
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newAnnTitle.trim()) return;
                  setAnnouncements((prev) => [
                    {
                      id: `ann-${Date.now()}`,
                      title: newAnnTitle.trim(),
                      body: newAnnBody.trim(),
                      date: new Date().toISOString().slice(0, 10),
                      audience: 'Tümü',
                    },
                    ...prev,
                  ]);
                  setNewAnnTitle('');
                  setNewAnnBody('');
                }}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Duyuru Ekle
              </button>
            </div>
            <div className="space-y-2">
              {announcements.map((a) => (
                <div key={a.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{a.title}</div>
                    <div className="text-slate-600 dark:text-slate-300">{a.body}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAnnouncements((prev) => prev.filter((x) => x.id !== a.id))}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveSettings}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Kaydediliyor...' : 'Tüm Platform Ayarlarını Kaydet'}
          </button>
        </div>
      )}

      {tab === 'calls' && data && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Program Çağrı Yılları ve Son Başvuru Tarihleri
          </h2>
          <div className="space-y-3">
            {data.calls.map((c, idx) => (
              <div key={c.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center text-xs">
                <div className="md:col-span-3 font-bold text-slate-900 dark:text-white">{c.programName}</div>
                <input
                  type="text"
                  value={c.callYear}
                  onChange={(e) =>
                    setData((prev) =>
                      prev ? { ...prev, calls: prev.calls.map((x, i) => (i === idx ? { ...x, callYear: e.target.value } : x)) } : prev,
                    )
                  }
                  className="md:col-span-2 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={c.deadline}
                  onChange={(e) =>
                    setData((prev) =>
                      prev ? { ...prev, calls: prev.calls.map((x, i) => (i === idx ? { ...x, deadline: e.target.value } : x)) } : prev,
                    )
                  }
                  className="md:col-span-3 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={c.status}
                  onChange={(e) =>
                    setData((prev) =>
                      prev ? { ...prev, calls: prev.calls.map((x, i) => (i === idx ? { ...x, status: e.target.value } : x)) } : prev,
                    )
                  }
                  className="md:col-span-2 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => handleUpdateCall(c)}
                  className="md:col-span-2 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold cursor-pointer"
                >
                  Kaydet
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'users' && data && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="py-2 pr-3">Ad / Takma Ad</th>
                <th className="py-2 pr-3">Kullanıcı / E-posta</th>
                <th className="py-2 pr-3">Rol</th>
                <th className="py-2 pr-3">Doğrulama</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">{u.displayName}</td>
                  <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">{u.email || u.username || '—'}</td>
                  <td className="py-2.5 pr-3">
                    <select
                      value={u.role}
                      onChange={(e) => handleUpdateUser(u.id, { role: e.target.value })}
                      className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    >
                      <option value="student">Öğrenci</option>
                      <option value="teacher">Öğretmen</option>
                      <option value="institution_admin">Kurum Yöneticisi</option>
                      <option value="admin">Platform Yöneticisi</option>
                    </select>
                  </td>
                  <td className="py-2.5 pr-3">
                    <button
                      type="button"
                      onClick={() => handleUpdateUser(u.id, { verified: !u.verified })}
                      className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                        u.verified ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {u.verified ? 'Doğrulandı' : 'Onaysız'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'messages' && data && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
            <Mail className="w-5 h-5 text-blue-700" />
            Gelen İletişim ve Destek Mesajları ({data.messages.length})
          </h2>
          {data.messages.length === 0 ? (
            <p className="text-sm text-slate-500">Henüz iletişim mesajı yok.</p>
          ) : (
            data.messages.map((m) => (
              <div key={m.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                  <span className="font-bold text-slate-900 dark:text-white">{m.subject}</span>
                  <span>{m.name} ({m.role}) {m.email ? `· ${m.email}` : ''}</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">{m.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
