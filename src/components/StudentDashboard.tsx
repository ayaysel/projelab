import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Download,
  FolderKanban,
  Globe,
  Plus,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { BADGE_CATALOG } from '../data/academy.ts';
import { STUDENT_AVATARS, type AgeGroup } from '../data/programs.ts';
import { apiFetch } from '../lib/api.ts';
import type { PageId, ProjectRecord, UserProfile } from '../types/app.ts';

interface StudentDashboardProps {
  user: UserProfile | null;
  ageGroup: AgeGroup;
  onChangeAgeGroup: (age: AgeGroup) => void;
  projects: ProjectRecord[];
  onOpenProject: (id: number) => void;
  onNavigate: (page: PageId) => void;
  onOpenAuth: (tab?: 'student' | 'teacher' | 'admin') => void;
  onUserUpdated: (user: UserProfile) => void;
  onLogout: () => void;
  onProjectsChanged: () => Promise<void>;
}

const STATUS_LABELS: Record<string, string> = {
  taslak: 'Taslak',
  devam_ediyor: 'Devam Ediyor',
  inceleme_bekliyor: 'İnceleme Bekliyor',
  tamamlandi: 'Tamamlandı',
  arsivlendi: 'Arşivlendi',
};

export function StudentDashboard({
  user,
  ageGroup,
  onChangeAgeGroup,
  projects,
  onOpenProject,
  onNavigate,
  onOpenAuth,
  onUserUpdated,
  onLogout,
  onProjectsChanged,
}: StudentDashboardProps) {
  const [statusFilter, setStatusFilter] = useState('tumu');
  const [showSettings, setShowSettings] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [academyCompleted, setAcademyCompleted] = useState(0);

  // Account settings state
  const [editName, setEditName] = useState(user?.displayName ?? '');
  const [editAge, setEditAge] = useState<AgeGroup>((user?.ageGroup as AgeGroup) || ageGroup);
  const [editAvatar, setEditAvatar] = useState(user?.avatar ?? 'owl');

  useEffect(() => {
    if (!user) return;
    setEditName(user.displayName);
    setEditAge((user.ageGroup as AgeGroup) || '11-13');
    setEditAvatar(user.avatar);
    apiFetch<{ progress: Array<{ completed: boolean }> }>('/api/academy/progress', { requireToken: true })
      .then((d) => setAcademyCompleted(d.progress.filter((p) => p.completed).length))
      .catch(() => {});
  }, [user]);

  const myProjects = projects.filter(
    (p) => p.workspaceScope !== 'teacher_erasmus' && (statusFilter === 'tumu' || p.status === statusFilter),
  );
  const etwinningJoined = projects.filter((p) => p.programType === 'etwinning');

  const handleJoinCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    try {
      const res = await apiFetch<{ project: ProjectRecord }>('/api/projects/join', {
        method: 'POST',
        body: JSON.stringify({ inviteCode: joinCode }),
        requireToken: true,
      });
      setJoinCode('');
      setNotice(`"${res.project.title}" çalışma alanına katıldın!`);
      await onProjectsChanged();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Davet kodu bulunamadı.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ user: UserProfile }>('/api/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({ displayName: editName, ageGroup: editAge, avatar: editAvatar }),
        requireToken: true,
      });
      onUserUpdated(res.user);
      onChangeAgeGroup(editAge);
      setNotice('Hesap ayarların güncellendi.');
      setShowSettings(false);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Güncelleme başarısız.');
    }
  };

  const handleExportMyData = async () => {
    try {
      const data = await apiFetch<Record<string, unknown>>('/api/auth/export-data', { requireToken: true });
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `projelab-verilerim-${user?.displayName || 'ogrenci'}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setNotice('Veriler indirilemedi.');
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Hesabınızı ve tüm proje verilerinizi kalıcı olarak silmek istediğinize emin misiniz?')) {
      return;
    }
    try {
      await apiFetch('/api/auth/me', { method: 'DELETE', requireToken: true });
      onLogout();
    } catch {
      setNotice('Hesap silinemedi.');
    }
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4">
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Öğrenci Proje Akademisi
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            7–19 yaş öğrencilere özel kişisel çalışma paneli, 29 aşamalı proje sihirbazı, eTwinning öğrenci görevleri ve kişisel gelişim rozetleri için takma adınla giriş yap.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenAuth('student')}
              className="px-5 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
            >
              Takma Adla Giriş Yap / Kayıt Ol
            </button>
            <button
              type="button"
              onClick={() => onNavigate('competitions')}
              className="px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold cursor-pointer"
            >
              Yarışmaları İncele
            </button>
          </div>
        </div>
      </div>
    );
  }

  const avatarInfo = STUDENT_AVATARS.find((a) => a.id === user.avatar) ?? STUDENT_AVATARS[0];
  const levelNum = Math.floor((user.xp ?? 0) / 150) + 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Student Identity & XP Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-display text-2xl font-extrabold ${avatarInfo.color}`}>
            {avatarInfo.symbol}
          </div>
          <div>
            <div className="text-xs text-slate-500">
              Öğrenci Akademisi · {user.ageGroup} Yaş · {user.educationLevel}
            </div>
            <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              Hoş geldin, {user.displayName}
            </h1>
            <div className="text-xs text-slate-600 dark:text-slate-300 font-mono-tabular mt-1">
              Kişisel Gelişim Seviyesi {levelNum} · {user.xp} Deneyim Puanı · {(user.badges ?? []).length} Rozet · {academyCompleted} Eğitim Tamamlandı
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('wizard')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Yeni Proje / Atölye
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ai_center')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-teal-600" />
            Proje Asistanım
          </button>
          <button
            type="button"
            onClick={() => setShowSettings((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            Ayarlar
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-sm text-blue-900 dark:text-blue-200">
          {notice}
        </div>
      )}

      {/* Account Settings + KVKK Export & Delete */}
      {showSettings && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Hesap Ayarları ve Veri Güvenliği
          </h2>
          <form onSubmit={handleSaveProfile} className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Takma Ad</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Yaş Grubu (Arayüzü Uyarlar)</label>
              <select
                value={editAge}
                onChange={(e) => setEditAge(e.target.value as AgeGroup)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                <option value="7-10">7–10 Yaş</option>
                <option value="11-13">11–13 Yaş</option>
                <option value="14-16">14–16 Yaş</option>
                <option value="17-19">17–19 Yaş</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Avatar</label>
              <select
                value={editAvatar}
                onChange={(e) => setEditAvatar(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                {STUDENT_AVATARS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Değişiklikleri Kaydet
              </button>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExportMyData}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Verilerimi İndir (JSON)
                </button>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-300 text-rose-700 dark:text-rose-400 text-xs font-medium cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hesabımı Sil
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Projects & Join Team */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-blue-600" />
              Projelerim
            </h2>
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
              {(['tumu', 'taslak', 'devam_ediyor', 'inceleme_bekliyor', 'tamamlandi', 'arsivlendi'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      statusFilter === st
                        ? 'bg-white dark:bg-slate-900 font-semibold text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {st === 'tumu' ? 'Tümü' : STATUS_LABELS[st]}
                  </button>
                ),
              )}
            </div>
          </div>

          {myProjects.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-slate-500">Bu kategoride henüz projen bulunmuyor.</p>
              <button
                type="button"
                onClick={() => onNavigate('wizard')}
                className="px-4 py-2 rounded-xl bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                İlk Projeni Başlat
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {myProjects.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="text-xs text-slate-500">
                      {p.programType.toUpperCase()} · {STATUS_LABELS[p.status] ?? p.status}
                    </div>
                    <h3 className="font-display font-bold text-slate-900 dark:text-white">{p.title}</h3>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-blue-600" style={{ width: `${p.progress}%` }} />
                    </div>
                    <div className="text-xs font-mono-tabular text-slate-500">
                      Tamamlanma: %{p.progress} · Davet Kodu: {p.inviteCode}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenProject(p.id);
                      onNavigate('wizard');
                    }}
                    className="w-full py-2 rounded-xl bg-slate-900 dark:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Atölyede Devam Et
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* eTwinning Student Workspace (Section 66) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-teal-600" />
                Öğretmen Davet Koduyla Takıma veya eTwinning Projesine Katıl
              </h3>
            </div>
            <form onSubmit={handleJoinCode} className="flex gap-2">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Öğretmeninin verdiği güvenli davet kodunu gir (örn. PLB-8F2A1C)"
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono-tabular"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
              >
                Katıl
              </button>
            </form>
            {etwinningJoined.length > 0 && (
              <div className="pt-2 space-y-1.5">
                <div className="text-xs font-semibold text-slate-500">Katıldığın eTwinning Projeleri</div>
                {etwinningJoined.map((ep) => (
                  <div key={ep.id} className="text-sm text-slate-800 dark:text-slate-200 flex justify-between">
                    <span>{ep.title}</span>
                    <span className="text-xs text-slate-500">İlerleme %{ep.progress}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Non-Competitive Personal Badges & Quick Links (Section 18) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-orange-500" />
                Kişisel Gelişim Rozetlerin
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Rozetler yalnızca kendi gelişimini destekler; öğrenciler arası rekabetçi sıralama yapılmaz.
              </p>
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {BADGE_CATALOG.map((b) => {
                const earned = (user.badges ?? []).includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`p-3 rounded-xl border text-xs ${
                      earned
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                        : 'bg-slate-50/50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-white">
                      <span>{b.id}</span>
                      <span className="font-mono-tabular text-[11px] text-emerald-700 dark:text-emerald-400">
                        {earned ? 'Kazanıldı' : `+${b.xp} XP`}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 mt-0.5">{b.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5">
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" />
              Hızlı Kısayollar
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('education')}
              className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium cursor-pointer"
            >
              Eğitim Akademisi Modüllerine Devam Et
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tools')}
              className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium cursor-pointer"
            >
              Dijital Araçlar (Grafik, Poster, Kodlama, APA 7)
            </button>
            <button
              type="button"
              onClick={() => onNavigate('resources')}
              className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium cursor-pointer"
            >
              Kaynak Kütüphanesi (DergiPark, NASA, TÜBİTAK)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
