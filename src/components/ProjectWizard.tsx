import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  History,
  MessageSquare,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { COMPETITIONS, STUDENT_WIZARD_STAGES, type AgeGroup, type ProjectKind } from '../data/programs.ts';
import type { StageEntry } from '../db/schema.ts';
import { apiFetch } from '../lib/api.ts';
import { exportToCsv, exportToDocx, exportToExcel, exportToPdf, exportToPptx } from '../lib/exporters.ts';
import type { ProjectRecord, UserProfile } from '../types/app.ts';

interface ProjectWizardProps {
  user: UserProfile | null;
  ageGroup: AgeGroup;
  projects: ProjectRecord[];
  activeProjectId: number | null;
  onSelectProject: (id: number) => void;
  onProjectsChanged: () => Promise<void>;
  onOpenAuth: (tab?: 'student' | 'teacher' | 'admin') => void;
}

interface CollabData {
  members: Array<{ id: number; userId: number; memberRole: string; displayName: string; role: string }>;
  tasks: Array<{ id: number; assigneeName: string; title: string; dueDate: string | null; status: string }>;
  feedback: Array<{
    id: number;
    stageKey: string;
    authorName: string;
    authorRole: string;
    comment: string;
    suggestedText: string | null;
    statusDecision: string | null;
    createdAt: string;
  }>;
}

const STAGE_STATUS_LABELS: Record<StageEntry['status'], string> = {
  baslanmadi: 'Başlanmadı',
  devam_ediyor: 'Devam Ediyor',
  incelemede: 'Öğretmen İncelemesinde',
  duzenleme_gerekiyor: 'Düzenleme Gerekiyor',
  onaylandi: 'Onaylandı',
  tamamlandi: 'Tamamlandı',
};

export function ProjectWizard({
  user,
  ageGroup,
  projects,
  activeProjectId,
  onSelectProject,
  onProjectsChanged,
  onOpenAuth,
}: ProjectWizardProps) {
  const studentProjects = useMemo(
    () =>
      projects.filter((p) =>
        ['tubitak_2204a', 'tubitak_2204b', 'teknofest'].includes(p.programType),
      ),
    [projects],
  );

  const activeProject =
    studentProjects.find((p) => p.id === activeProjectId) ?? studentProjects[0] ?? null;

  const [subTab, setSubTab] = useState<'wizard' | 'report' | 'jury' | 'team'>('wizard');
  const [stageIdx, setStageIdx] = useState(0);
  const [stageMap, setStageMap] = useState<Record<string, StageEntry>>({});
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [aiHint, setAiHint] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // New Project Form
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newProgram, setNewProgram] = useState('tubitak_2204b');
  const [newKind, setNewKind] = useState<ProjectKind>('arastirma');
  const [newCategory, setNewCategory] = useState('Biyoloji');
  const [newThematic, setNewThematic] = useState('Çevre ve Çevreyi Koruma');
  const [joinCode, setJoinCode] = useState('');
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Virtual Jury
  const [juryOutput, setJuryOutput] = useState<string | null>(null);
  const [juryAnswer, setJuryAnswer] = useState('');
  const [juryLoading, setJuryLoading] = useState(false);

  // Team & Feedback
  const [collab, setCollab] = useState<CollabData | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('');
  const [fbComment, setFbComment] = useState('');
  const [fbSuggestion, setFbSuggestion] = useState('');
  const [fbDecision, setFbDecision] = useState<string>('onaylandi');

  const autoSaveTimer = useRef<number | null>(null);

  // Filter wizard stages dynamically by projectKind (research vs engineering/software/design)
  const visibleStages = useMemo(() => {
    const kind = (activeProject?.projectKind ?? 'arastirma') as ProjectKind;
    return STUDENT_WIZARD_STAGES.filter((s) => s.requiredFor.includes(kind));
  }, [activeProject?.projectKind]);

  const currentStage = visibleStages[Math.min(stageIdx, visibleStages.length - 1)] ?? visibleStages[0];

  useEffect(() => {
    if (activeProject) {
      setStageMap(activeProject.stageData ?? {});
      setAiHint(null);
      apiFetch<CollabData>(`/api/projects/${activeProject.id}/collab`, { requireToken: true })
        .then(setCollab)
        .catch(() => setCollab(null));
    }
  }, [activeProject?.id]);

  const computeProgress = (map: Record<string, StageEntry>) => {
    const filled = visibleStages.filter((s) => {
      const entry = map[s.key];
      return entry && (entry.content.trim().length >= 15 || entry.status === 'tamamlandi' || entry.status === 'onaylandi');
    }).length;
    return Math.round((filled / Math.max(1, visibleStages.length)) * 100);
  };

  const persistStageMap = async (nextMap: Record<string, StageEntry>) => {
    if (!activeProject || !user) return;
    setSaveState('saving');
    try {
      const progress = computeProgress(nextMap);
      const summary = nextMap['s26_rapor']?.content || nextMap['s05_problem_tanim']?.content || activeProject.summary;
      await apiFetch(`/api/projects/${activeProject.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          stageData: nextMap,
          progress,
          summary: summary.slice(0, 500),
          status: progress >= 95 ? 'tamamlandi' : progress > 0 ? 'devam_ediyor' : 'taslak',
        }),
        requireToken: true,
      });
      setSaveState('saved');
      await onProjectsChanged();
    } catch {
      setSaveState('error');
    }
  };

  const updateCurrentStage = (patch: Partial<StageEntry>, immediate = false) => {
    if (!currentStage) return;
    const prev: StageEntry = stageMap[currentStage.key] ?? {
      content: '',
      status: 'devam_ediyor',
      checklist: currentStage.checklist.map(() => false),
      updatedAt: new Date().toISOString(),
    };
    const nextEntry: StageEntry = {
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    const nextMap = { ...stageMap, [currentStage.key]: nextEntry };
    setStageMap(nextMap);

    if (autoSaveTimer.current) window.clearTimeout(autoSaveTimer.current);
    if (immediate) {
      persistStageMap(nextMap);
    } else {
      autoSaveTimer.current = window.setTimeout(() => {
        persistStageMap(nextMap);
      }, 900);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth('student');
      return;
    }
    try {
      const res = await apiFetch<{ project: ProjectRecord }>('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle,
          programType: newProgram,
          projectKind: newKind,
          category: newCategory,
          thematicArea: newThematic,
        }),
        requireToken: true,
      });
      setNewTitle('');
      setCreating(false);
      await onProjectsChanged();
      onSelectProject(res.project.id);
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Proje oluşturulamadı.');
    }
  };

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth('student');
      return;
    }
    try {
      const res = await apiFetch<{ project: ProjectRecord }>('/api/projects/join', {
        method: 'POST',
        body: JSON.stringify({ inviteCode: joinCode }),
        requireToken: true,
      });
      setJoinCode('');
      setActionMsg(`"${res.project.title}" projesine başarıyla katıldınız.`);
      await onProjectsChanged();
      onSelectProject(res.project.id);
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Davet kodu geçersiz.');
    }
  };

  const handleAskStageHint = async () => {
    if (!activeProject || !currentStage) return;
    setAiLoading(true);
    setAiHint(null);
    try {
      const entry = stageMap[currentStage.key];
      const res = await apiFetch<{ reply: string }>('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          assistantType: 'student_assistant',
          ageGroup,
          programContext: activeProject.programType,
          stageContext: currentStage.title,
          message: `Proje başlığım: "${activeProject.title}" (${activeProject.category} / ${activeProject.thematicArea}). Şu an "${currentStage.title}" aşamasındayım. Yazdığım taslak: "${entry?.content || 'Henüz yazmadım'}". Bana projeyi benim yerime yazmadan bu aşamayı geliştirmem için 2–3 düşündürücü soru ve kısa ipucu verir misin?`,
        }),
      });
      setAiHint(res.reply);
    } catch (err) {
      setAiHint(err instanceof Error ? err.message : 'Yapay zekâ ipucu alınamadı.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleRunVirtualJury = async (withAnswer = false) => {
    if (!activeProject) return;
    setJuryLoading(true);
    try {
      const compiled = visibleStages
        .map((s) => `${s.order}. ${s.title}: ${stageMap[s.key]?.content || '(Henüz doldurulmadı)'}`)
        .join('\n\n');
      const res = await apiFetch<{ evaluation: string }>('/api/ai/evaluate', {
        method: 'POST',
        body: JSON.stringify({
          evalMode: 'student_jury',
          title: activeProject.title,
          program: activeProject.programType,
          content: compiled.slice(0, 12000),
          studentAnswer: withAnswer ? juryAnswer : '',
        }),
      });
      setJuryOutput(res.evaluation);
    } catch (err) {
      setJuryOutput(err instanceof Error ? err.message : 'Sanal jüri çalıştırılamadı.');
    } finally {
      setJuryLoading(false);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !newTaskTitle.trim()) return;
    await apiFetch(`/api/projects/${activeProject.id}/tasks`, {
      method: 'POST',
      body: JSON.stringify({
        title: newTaskTitle,
        assigneeName: newTaskAssignee || user?.displayName || 'Üye',
        dueDate: newTaskDue || null,
      }),
      requireToken: true,
    });
    setNewTaskTitle('');
    setNewTaskDue('');
    const next = await apiFetch<CollabData>(`/api/projects/${activeProject.id}/collab`, { requireToken: true });
    setCollab(next);
  };

  const handleToggleTask = async (taskId: number, currentStatus: string) => {
    if (!activeProject) return;
    const nextStatus = currentStatus === 'done' ? 'todo' : 'done';
    await apiFetch(`/api/projects/${activeProject.id}/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
      requireToken: true,
    });
    const next = await apiFetch<CollabData>(`/api/projects/${activeProject.id}/collab`, { requireToken: true });
    setCollab(next);
  };

  const handleAddFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !currentStage || !fbComment.trim()) return;
    await apiFetch(`/api/projects/${activeProject.id}/feedback`, {
      method: 'POST',
      body: JSON.stringify({
        stageKey: currentStage.key,
        comment: fbComment,
        suggestedText: fbSuggestion.trim() || null,
        statusDecision: user?.role === 'teacher' || user?.role === 'admin' ? fbDecision : null,
      }),
      requireToken: true,
    });
    setFbComment('');
    setFbSuggestion('');
    const next = await apiFetch<CollabData>(`/api/projects/${activeProject.id}/collab`, { requireToken: true });
    setCollab(next);
    await onProjectsChanged();
  };

  const handleAcceptSuggestion = (stageKey: string, suggestedText: string) => {
    const prev = stageMap[stageKey];
    const history = [
      ...(prev?.history ?? []),
      { content: prev?.content ?? '', at: new Date().toISOString(), by: user?.displayName ?? 'Öğrenci' },
    ];
    const nextMap: Record<string, StageEntry> = {
      ...stageMap,
      [stageKey]: {
        content: suggestedText,
        status: 'devam_ediyor',
        checklist: prev?.checklist ?? [],
        updatedAt: new Date().toISOString(),
        history,
      },
    };
    setStageMap(nextMap);
    persistStageMap(nextMap);
  };

  const missingReportStages = useMemo(() => {
    return visibleStages.filter((s) => !(stageMap[s.key]?.content?.trim()?.length >= 15));
  }, [visibleStages, stageMap]);

  const buildReportSections = () =>
    visibleStages.map((s) => ({
      heading: `${s.order}. ${s.title}`,
      body: stageMap[s.key]?.content?.trim() || 'Bu aşama henüz tamamlanmadı.',
    }));

  const handleToggleConsents = async (field: 'student' | 'parent' | 'teacher' | 'isPublic', val: boolean) => {
    if (!activeProject) return;
    const nextConsents = {
      ...(activeProject.publishConsents ?? { student: false, parent: false, teacher: false }),
    };
    let nextPublic = activeProject.isPublic;
    if (field === 'isPublic') {
      nextPublic = val;
    } else {
      nextConsents[field] = val;
    }
    await apiFetch(`/api/projects/${activeProject.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ publishConsents: nextConsents, isPublic: nextPublic }),
      requireToken: true,
    });
    await onProjectsChanged();
  };

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            29 Aşamalı Proje Geliştirme Atölyesi
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Çalışmalarının otomatik olarak güvenli veri tabanına kaydedilmesi ve farklı cihazlardan kaldığın yerden devam edebilmen için giriş yapmalısın.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenAuth('student')}
              className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
            >
              Öğrenci Girişi / Kayıt
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('teacher')}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold cursor-pointer"
            >
              Danışman Öğretmen Girişi
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Bar: Project Switcher + Create / Join */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
            Adım Adım Proje Geliştirme Sihirbazı · Yaş Modu: {ageGroup}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {studentProjects.length > 0 ? (
              <select
                value={activeProject?.id ?? ''}
                onChange={(e) => {
                  onSelectProject(Number(e.target.value));
                  setStageIdx(0);
                }}
                className="font-display font-bold text-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-slate-900 dark:text-white"
              >
                {studentProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.progress}%)
                  </option>
                ))}
              </select>
            ) : (
              <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Henüz Bir Projen Yok
              </h1>
            )}
            {activeProject && (
              <span className="text-xs text-slate-500">
                {activeProject.programType.toUpperCase()} · {activeProject.projectKind} ·{' '}
                {saveState === 'saving'
                  ? 'Kaydediliyor...'
                  : saveState === 'saved'
                    ? 'Otomatik kaydedildi'
                    : saveState === 'error'
                      ? 'Kaydetme hatası'
                      : `İlerleme %${activeProject.progress}`}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Yeni Proje
          </button>
          <form onSubmit={handleJoinByCode} className="flex items-center gap-1.5">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              placeholder="Davet kodu (PLB-...)"
              className="w-36 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono-tabular"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Katıl
            </button>
          </form>
        </div>
      </div>

      {actionMsg && (
        <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-sm text-blue-900 dark:text-blue-200 flex items-center justify-between">
          <span>{actionMsg}</span>
          <button type="button" onClick={() => setActionMsg(null)} className="text-xs underline cursor-pointer">
            Kapat
          </button>
        </div>
      )}

      {/* New Project Drawer */}
      {(creating || !activeProject) && (
        <form
          onSubmit={handleCreateProject}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Yeni Öğrenci Projesi Başlat
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium mb-1">Proje Başlığı (Taslak olabilir, sonra değiştirebilirsin)</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Örn: Okul Bahçesi İçin Güneş Enerjili Akıllı Damla Sulama Sistemi"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Hedef Yarışma</label>
              <select
                value={newProgram}
                onChange={(e) => setNewProgram(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                <option value="tubitak_2204b">TÜBİTAK 2204-B (Ortaokul)</option>
                <option value="tubitak_2204a">TÜBİTAK 2204-A (Lise)</option>
                <option value="teknofest">TEKNOFEST (İlkokul / Ortaokul / Lise)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Proje Türü (Aşamaları Dinamik Uyarlar)</label>
              <select
                value={newKind}
                onChange={(e) => setNewKind(e.target.value as ProjectKind)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                <option value="arastirma">Bilimsel Araştırma (Hipotez dahil 29 aşama)</option>
                <option value="muhendislik">Mühendislik ve Prototip (28 aşama)</option>
                <option value="yazilim">Yazılım / Yapay Zekâ (28 aşama)</option>
                <option value="tasarim">Teknolojik Tasarım (28 aşama)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Ana Alan</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                {COMPETITIONS[0].mainAreas.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">Tematik Alan</label>
              <select
                value={newThematic}
                onChange={(e) => setNewThematic(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                {COMPETITIONS[0].thematicAreas.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
            >
              Projeyi Oluştur ve Başla
            </button>
            {activeProject && (
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm cursor-pointer"
              >
                Vazgeç
              </button>
            )}
          </div>
        </form>
      )}

      {/* Workspace Tabs */}
      {activeProject && (
        <>
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl w-fit text-sm font-medium">
            {(
              [
                ['wizard', `Sihirbaz (${visibleStages.length} Aşama)`],
                ['report', 'Rapor & Dışa Aktarma'],
                ['jury', 'Sanal Jüri Değerlendirmesi'],
                ['team', 'Takım, Görevler & İzinler'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSubTab(id)}
                className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  subTab === id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* SUBTAB 1: 29-STAGE WIZARD */}
          {subTab === 'wizard' && currentStage && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              {/* Stage Rail */}
              <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 max-h-[75vh] overflow-y-auto">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-slate-500">Proje Aşamaları</span>
                  <span className="font-mono-tabular text-xs font-bold text-blue-700 dark:text-blue-400">
                    %{computeProgress(stageMap)}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all"
                    style={{ width: `${computeProgress(stageMap)}%` }}
                  />
                </div>
                <div className="space-y-1">
                  {visibleStages.map((s, idx) => {
                    const entry = stageMap[s.key];
                    const done = Boolean(
                      entry && (entry.content.trim().length >= 15 || entry.status === 'tamamlandi' || entry.status === 'onaylandi'),
                    );
                    return (
                      <button
                        key={s.key}
                        type="button"
                        onClick={() => {
                          setStageIdx(idx);
                          setAiHint(null);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          idx === stageIdx
                            ? 'bg-blue-700 text-white font-semibold'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <span className="truncate">
                          {s.order}. {s.shortTitle}
                        </span>
                        {done && (
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              idx === stageIdx ? 'text-white' : 'text-emerald-600'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* Active Stage Workspace */}
              <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500">
                      Aşama {currentStage.order} / {visibleStages.length} · Durum:{' '}
                      <strong>
                        {STAGE_STATUS_LABELS[stageMap[currentStage.key]?.status ?? 'baslanmadi']}
                      </strong>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                      {currentStage.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{currentStage.description}</p>
                  </div>

                  <select
                    aria-label="Aşama durumu"
                    value={stageMap[currentStage.key]?.status ?? 'devam_ediyor'}
                    onChange={(e) =>
                      updateCurrentStage({ status: e.target.value as StageEntry['status'] }, true)
                    }
                    className="text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  >
                    {Object.entries(STAGE_STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Age-Adapted Explanation & Guiding Questions */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 space-y-1.5">
                    <div className="text-xs font-semibold text-blue-800 dark:text-blue-300">
                      {ageGroup} Yaş Rehber İpucu
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {currentStage.ageTips[ageGroup]}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Yönlendirici Sorular
                    </div>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc list-inside">
                      {currentStage.guidingQuestions.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Student Own Writing Area */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-slate-900 dark:text-white">
                      Senin Proje Metnin
                    </label>
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={handleAskStageHint}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {aiLoading ? 'İpucu hazırlanıyor...' : 'Yapay Zekâdan İpucu Al'}
                    </button>
                  </div>
                  <textarea
                    rows={7}
                    value={stageMap[currentStage.key]?.content ?? ''}
                    onChange={(e) => updateCurrentStage({ content: e.target.value })}
                    placeholder="Bu aşama için kendi gözlemlerini, araştırmalarını ve çözüm cümlelerini yaz. Değişiklikler otomatik kaydedilir..."
                    className="w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm leading-relaxed"
                  />
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono-tabular">
                      {(stageMap[currentStage.key]?.content ?? '').length} karakter
                    </span>
                    <span>Öğrencinin özgün metni otomatik yedeklenir.</span>
                  </div>
                </div>

                {/* AI Stage Hint Result */}
                {aiHint && (
                  <div className="p-4 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 space-y-2">
                    <div className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                      Proje Asistanım – Aşama Rehberliği
                    </div>
                    <div className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                      {aiHint}
                    </div>
                  </div>
                )}

                {/* Stage Checklist */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-500">Aşama Kontrol Listesi</div>
                  <div className="space-y-1.5">
                    {currentStage.checklist.map((item, cIdx) => {
                      const checked = Boolean(stageMap[currentStage.key]?.checklist?.[cIdx]);
                      return (
                        <label
                          key={cIdx}
                          className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const arr = currentStage.checklist.map(
                                (_, idx) => stageMap[currentStage.key]?.checklist?.[idx] ?? false,
                              );
                              arr[cIdx] = e.target.checked;
                              updateCurrentStage({ checklist: arr }, true);
                            }}
                          />
                          <span className={checked ? 'line-through text-slate-400' : ''}>{item}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Stage Teacher Feedback & Non-Destructive Suggested Edits */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                    Öğretmen Geri Bildirimleri ve Düzenleme Önerileri
                  </div>
                  {(collab?.feedback ?? [])
                    .filter((f) => f.stageKey === currentStage.key)
                    .map((f) => (
                      <div
                        key={f.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-sm"
                      >
                        <div className="text-xs text-slate-500">
                          <strong>{f.authorName}</strong> ({f.authorRole === 'teacher' ? 'Danışman' : 'Üye'})
                          {f.statusDecision && ` · Karar: ${STAGE_STATUS_LABELS[f.statusDecision as StageEntry['status']] ?? f.statusDecision}`}
                        </div>
                        <p className="text-slate-700 dark:text-slate-200">{f.comment}</p>
                        {f.suggestedText && (
                          <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 space-y-2">
                            <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                              Düzenleme Önerisi (Özgün metnin korunur, onaylarsan uygulanır)
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                              {f.suggestedText}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleAcceptSuggestion(currentStage.key, f.suggestedText!)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Öneriyi Onayla ve Metne Uygula
                            </button>
                          </div>
                        )}
                      </div>
                    ))}

                  <form onSubmit={handleAddFeedback} className="space-y-2">
                    <input
                      type="text"
                      value={fbComment}
                      onChange={(e) => setFbComment(e.target.value)}
                      placeholder="Bu aşama hakkında not veya danışman geri bildirimi yaz..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                    />
                    {(user.role === 'teacher' || user.role === 'admin') && (
                      <div className="grid sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={fbSuggestion}
                          onChange={(e) => setFbSuggestion(e.target.value)}
                          placeholder="İsteğe bağlı metin düzenleme önerisi..."
                          className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                        />
                        <select
                          value={fbDecision}
                          onChange={(e) => setFbDecision(e.target.value)}
                          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                        >
                          <option value="onaylandi">Aşamayı Onayla</option>
                          <option value="duzenleme_gerekiyor">Düzenleme İste</option>
                          <option value="tamamlandi">Tamamlandı İşaretle</option>
                        </select>
                      </div>
                    )}
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Geri Bildirim Ekle
                    </button>
                  </form>

                  {/* Version History if present */}
                  {(stageMap[currentStage.key]?.history?.length ?? 0) > 0 && (
                    <div className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                      <History className="w-3.5 h-3.5" />
                      <span>
                        Bu aşamada {stageMap[currentStage.key]?.history?.length} önceki sürüm korundu.
                      </span>
                    </div>
                  )}
                </div>

                {/* Clear Previous / Save & Next Navigation Buttons */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={stageIdx === 0}
                    onClick={() => {
                      setStageIdx((i) => Math.max(0, i - 1));
                      setAiHint(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Önceki Aşama
                  </button>

                  <button
                    type="button"
                    onClick={() => persistStageMap(stageMap)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-sm font-semibold cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Kaydet
                  </button>

                  <button
                    type="button"
                    disabled={stageIdx >= visibleStages.length - 1}
                    onClick={() => {
                      persistStageMap(stageMap);
                      setStageIdx((i) => Math.min(visibleStages.length - 1, i + 1));
                      setAiHint(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    Kaydet ve Sonraki Aşama
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SUBTAB 2: REPORT BUILDER & MULTI-FORMAT EXPORTER */}
          {subTab === 'report' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    Proje Raporu Oluşturma ve Dışa Aktarma
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Tüm aşamalarda kendi yazdığın içerikler tek raporda birleştirilir. Gerçek kimlik bilgilerini rapora eklemeden resmî portaldan başvurunu tamamla.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      exportToDocx(
                        activeProject.title,
                        `${activeProject.programType.toUpperCase()} · ${activeProject.category} · ${activeProject.thematicArea}`,
                        buildReportSections(),
                        `${activeProject.title.slice(0, 28)}.docx`,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Word (.docx)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportToPdf(
                        activeProject.title,
                        `${activeProject.programType.toUpperCase()} · ${activeProject.category}`,
                        buildReportSections(),
                        `${activeProject.title.slice(0, 28)}.pdf`,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PDF (.pdf)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportToPptx(
                        activeProject.title,
                        `${activeProject.programType.toUpperCase()} · ${activeProject.category}`,
                        visibleStages
                          .filter((s) => stageMap[s.key]?.content?.trim())
                          .slice(0, 12)
                          .map((s) => ({
                            title: `${s.order}. ${s.title}`,
                            bullets: (stageMap[s.key]?.content || '').split('\n').filter(Boolean),
                          })),
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    PowerPoint (.pptx)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportToExcel(
                        visibleStages.map((s) => ({
                          Asama: `${s.order}. ${s.title}`,
                          Durum: STAGE_STATUS_LABELS[stageMap[s.key]?.status ?? 'baslanmadi'],
                          Icerik: stageMap[s.key]?.content ?? '',
                        })),
                        'ProjeRaporu',
                        'projelab-asama-tablosu.xlsx',
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Excel (.xlsx)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportToCsv(
                        visibleStages.map((s) => ({
                          Asama: `${s.order}. ${s.title}`,
                          Durum: STAGE_STATUS_LABELS[stageMap[s.key]?.status ?? 'baslanmadi'],
                          Icerik: stageMap[s.key]?.content ?? '',
                        })),
                        'projelab-veri.csv',
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    CSV (.csv)
                  </button>
                </div>
              </div>

              {/* Pre-Export Missing Section Check */}
              {missingReportStages.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2">
                  <div className="text-sm font-semibold text-amber-900 dark:text-amber-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Dışa Aktarma Öncesi Eksik Bölüm Uyarısı ({missingReportStages.length} aşama henüz boş veya çok kısa)
                  </div>
                  <p className="text-xs text-amber-800 dark:text-amber-300">
                    Eksik bölümler: {missingReportStages.slice(0, 8).map((s) => `${s.order}. ${s.shortTitle}`).join(' · ')}
                    {missingReportStages.length > 8 ? ` ve ${missingReportStages.length - 8} aşama daha...` : ''}
                  </p>
                </div>
              )}

              <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800">
                {visibleStages.map((s, idx) => (
                  <div key={s.key} className="pt-4 first:pt-0 space-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {s.order}. {s.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setStageIdx(idx);
                          setSubTab('wizard');
                        }}
                        className="text-xs text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        Düzenle
                      </button>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                      {stageMap[s.key]?.content?.trim() || 'Henüz içerik yazılmadı.'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUBTAB 3: VIRTUAL JURY */}
          {subTab === 'jury' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-orange-600" />
                    Proje Değerlendirme ve Sanal Jüri
                  </h2>
                  <p className="text-xs text-slate-500">
                    Önemli Not: Yapay zekâ sanal jüri değerlendirmesi eğitsel hazırlık amaçlıdır; resmî TÜBİTAK veya TEKNOFEST sonucu değildir.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={juryLoading}
                  onClick={() => handleRunVirtualJury(false)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  {juryLoading ? 'Sanal Jüri İnceliyor...' : 'Projemi Sanal Jüriye Sun'}
                </button>
              </div>

              {juryOutput && (
                <div className="space-y-4">
                  <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {juryOutput}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-900 dark:text-white">
                      Jüri Sorularına Yanıtını Yaz ve Geri Bildirim Al
                    </label>
                    <textarea
                      rows={4}
                      value={juryAnswer}
                      onChange={(e) => setJuryAnswer(e.target.value)}
                      placeholder="Jürinin sorduğu sorulara kendi bilimsel savunmanı yaz..."
                      className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                    />
                    <button
                      type="button"
                      disabled={juryLoading || !juryAnswer.trim()}
                      onClick={() => handleRunVirtualJury(true)}
                      className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Yanıtımı Değerlendir
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SUBTAB 4: TEAM COLLABORATION & PRIVACY CONSENTS */}
          {subTab === 'team' && (
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    Takım ve Güvenli Davet Kodu
                  </h2>
                  {activeProject.inviteCode && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(activeProject.inviteCode!);
                        setActionMsg(`Davet kodu kopyalandı: ${activeProject.inviteCode}`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono-tabular text-xs font-bold cursor-pointer"
                    >
                      {activeProject.inviteCode}
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-500">
                  Öğrenciler arası denetimsiz özel mesajlaşma bulunmaz. Takım çalışması öğretmen gözetimindeki bu proje alanında görevlerle yürütülür.
                </p>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-500">Takım Üyeleri</div>
                  {(collab?.members ?? []).map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm"
                    >
                      <span className="font-medium text-slate-900 dark:text-white">{m.displayName}</span>
                      <span className="text-xs text-slate-500">
                        {m.memberRole === 'advisor' ? 'Danışman Öğretmen' : m.memberRole === 'owner' ? 'Proje Sahibi' : 'Takım Üyesi'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Gallery Publishing Consent Gate */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Proje Galerisi Gizlilik ve Yayın İzinleri
                  </div>
                  <p className="text-xs text-slate-500">
                    Projeler varsayılan olarak gizlidir. Yarışma öncesi özgünlüğü korumak için yalnızca öğrenci, veli ve öğretmen izni tamamlandıktan sonra yayımlanabilir.
                  </p>
                  <div className="space-y-2 text-xs">
                    {(
                      [
                        ['student', 'Öğrenci yayın izni verildi'],
                        ['parent', 'Veli / vasi yayın izni alındı'],
                        ['teacher', 'Danışman öğretmen onayı verildi'],
                      ] as const
                    ).map(([key, label]) => (
                      <label key={key} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(activeProject.publishConsents?.[key])}
                          onChange={(e) => handleToggleConsents(key, e.target.checked)}
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                    <label className="flex items-center gap-2 pt-2 font-semibold text-blue-700 dark:text-blue-400 cursor-pointer">
                      <input
                        type="checkbox"
                        disabled={
                          !(
                            activeProject.publishConsents?.student &&
                            activeProject.publishConsents?.parent &&
                            activeProject.publishConsents?.teacher
                          )
                        }
                        checked={activeProject.isPublic}
                        onChange={(e) => handleToggleConsents('isPublic', e.target.checked)}
                      />
                      <span>Proje Galerisinde Anonim Takma Adla Yayımla</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Team Tasks */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Görev Dağılımı ve Teslim Takibi
                </h2>
                <form onSubmit={handleAddTask} className="space-y-2.5">
                  <input
                    type="text"
                    required
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Yeni görev (örn. 3 günlük toprak nem ölçümü)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newTaskAssignee}
                      onChange={(e) => setNewTaskAssignee(e.target.value)}
                      placeholder="Sorumlu (takma ad)"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                    />
                    <input
                      type="date"
                      value={newTaskDue}
                      onChange={(e) => setNewTaskDue(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Görev Ekle
                  </button>
                </form>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(collab?.tasks ?? []).length === 0 ? (
                    <p className="text-xs text-slate-500 py-4">Henüz tanımlanmış takım görevi bulunmuyor.</p>
                  ) : (
                    (collab?.tasks ?? []).map((t) => (
                      <div key={t.id} className="py-2.5 flex items-center justify-between gap-3">
                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={t.status === 'done'}
                            onChange={() => handleToggleTask(t.id, t.status)}
                            className="mt-1"
                          />
                          <div>
                            <div
                              className={`text-sm font-medium ${
                                t.status === 'done'
                                  ? 'line-through text-slate-400'
                                  : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {t.title}
                            </div>
                            <div className="text-xs text-slate-500">
                              {t.assigneeName} {t.dueDate ? `· Son tarih: ${t.dueDate}` : ''}
                            </div>
                          </div>
                        </label>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
