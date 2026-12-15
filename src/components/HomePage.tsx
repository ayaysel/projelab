import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  CloudSun,
  Compass,
  FolderKanban,
  GraduationCap,
  Lightbulb,
  MessageSquare,
  Save,
  Search,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import {
  CALENDAR_EVENTS,
  DAILY_FACTS,
  MOTIVATION_QUOTES,
  STUDENT_ACADEMY_MODULES,
  WEEKLY_SCIENCE_CHALLENGE,
  WEEKLY_SCIENTIST,
} from '../data/academy.ts';
import { COMPETITIONS, SAMPLE_GALLERY_PROJECTS, TURKISH_CITIES, type AgeGroup } from '../data/programs.ts';
import { apiFetch } from '../lib/api.ts';
import type {
  PageId,
  ProgramCallRecord,
  PublicGalleryProject,
  SiteSettingsRecord,
  UserProfile,
} from '../types/app.ts';

interface HomePageProps {
  settings: SiteSettingsRecord;
  calls: ProgramCallRecord[];
  stats: { totalVisitors: number; todayVisitors: number; totalProjects: number };
  publicProjects: PublicGalleryProject[];
  user: UserProfile | null;
  ageGroup: AgeGroup;
  onChangeAgeGroup: (age: AgeGroup) => void;
  onNavigate: (page: PageId) => void;
  onOpenAuth: (tab?: 'student' | 'teacher' | 'admin') => void;
  onStartNewProject: () => void;
}

interface WeatherData {
  city: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  source: string;
}

export function HomePage({
  settings,
  calls,
  stats,
  publicProjects,
  user,
  ageGroup,
  onChangeAgeGroup,
  onNavigate,
  onOpenAuth,
  onStartNewProject,
}: HomePageProps) {
  const [now, setNow] = useState(() => new Date());
  const [selectedCity, setSelectedCity] = useState('Afyonkarahisar');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickNote, setQuickNote] = useState('');
  const [noteStatus, setNoteStatus] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const widgets = settings.widgetsConfig ?? {};

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    setWeatherError(null);
    fetch(`/api/weather?city=${encodeURIComponent(selectedCity)}`)
      .then(async (res) => {
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(body.error || 'Hava durumu alınamadı.');
        }
        return res.json() as Promise<WeatherData>;
      })
      .then((data) => {
        if (active) setWeather(data);
      })
      .catch((err) => {
        if (active) {
          setWeather(null);
          setWeatherError(err instanceof Error ? err.message : 'Bağlantı kurulamadı.');
        }
      });
    return () => {
      active = false;
    };
  }, [selectedCity]);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ content: string }>('/api/notes')
      .then((d) => setQuickNote(d.content ?? ''))
      .catch(() => {});
  }, [user]);

  const handleSaveNote = async () => {
    if (!user) {
      onOpenAuth('student');
      return;
    }
    setNoteStatus('Kaydediliyor...');
    try {
      await apiFetch('/api/notes', {
        method: 'PUT',
        body: JSON.stringify({ content: quickNote }),
        requireToken: true,
      });
      setNoteStatus('Kaydedildi');
      setTimeout(() => setNoteStatus(null), 2000);
    } catch {
      setNoteStatus('Kaydedilemedi');
    }
  };

  const dayIndex = now.getDate() % DAILY_FACTS.length;
  const nextDeadlineCall = useMemo(() => {
    const sorted = [...calls].sort((a, b) => a.deadline.localeCompare(b.deadline));
    return sorted[0] ?? null;
  }, [calls]);

  const daysUntilDeadline = useMemo(() => {
    if (!nextDeadlineCall) return null;
    const diff = new Date(nextDeadlineCall.deadline).getTime() - now.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [nextDeadlineCall, now]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const items: Array<{ label: string; category: string; page: PageId }> = [];
    for (const c of COMPETITIONS) {
      if (c.name.toLowerCase().includes(q) || c.mainAreas.some((a) => a.toLowerCase().includes(q))) {
        items.push({ label: c.shortName, category: 'Yarışma', page: 'competitions' });
      }
    }
    for (const m of STUDENT_ACADEMY_MODULES) {
      if (m.title.toLowerCase().includes(q) || m.summary.toLowerCase().includes(q)) {
        items.push({ label: m.title, category: 'Eğitim Akademisi', page: 'education' });
      }
    }
    if ('erasmus ka122 ka210 etwinning öğretmen bütçe ortak'.split(' ').some((k) => q.includes(k))) {
      items.push({ label: 'Öğretmen Proje Akademisi (Erasmus+ & eTwinning)', category: 'Akademi', page: 'teacher_academy' });
    }
    if ('swot gantt apa7 grafik poster kodlama araç'.split(' ').some((k) => q.includes(k))) {
      items.push({ label: 'Etkileşimli Dijital Proje Araçları', category: 'Araçlar', page: 'tools' });
    }
    return items.slice(0, 6);
  }, [searchQuery]);

  const ageWelcome: Record<AgeGroup, string> = {
    '7-10': 'Merhaba Genç Kâşif! Merak ettiğin soruları eğlenceli deneylere ve icatlara dönüştürmeye hazır mısın?',
    '11-13': 'Günlük yaşam problemlerini bilimsel adımlarla çöz, kendi TÜBİTAK veya TEKNOFEST projeni üret.',
    '14-16': 'Bilimsel araştırma yöntemleri, mühendislik tasarımı ve veri analiziyle güçlü projeler geliştir.',
    '17-19': 'Akademik literatür, özgün teknik tasarım ve uluslararası proje standartlarıyla geleceğe hazırlan.',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* HERO SPLIT SECTION */}
      <section className="grid lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                {settings.slogan}
              </span>
              {/* Age Group Adaptive Selector */}
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
                {(['7-10', '11-13', '14-16', '17-19'] as AgeGroup[]).map((ag) => (
                  <button
                    key={ag}
                    type="button"
                    onClick={() => onChangeAgeGroup(ag)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      ageGroup === ag
                        ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {ag} yaş
                  </button>
                ))}
              </div>
            </div>

            <h1
              className={`font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight ${
                ageGroup === '7-10' ? 'text-3xl sm:text-5xl' : 'text-3xl sm:text-4xl lg:text-[2.75rem]'
              }`}
            >
              {settings.platformName}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              {ageWelcome[ageGroup]}
            </p>
          </div>

          {/* 4 Required Hero Actions with Clear Visual Hierarchy (1 Primary + 3 Secondary) */}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onStartNewProject}
              className={`inline-flex items-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                ageGroup === '7-10' ? 'px-6 py-3.5 text-base' : 'px-5 py-3 text-sm'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Yeni Proje Başlat
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai_center')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              Yapay Zekâya Sor
            </button>
            <button
              type="button"
              onClick={() => onNavigate('competitions')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              Yarışmaları Keşfet
            </button>
            <button
              type="button"
              onClick={() =>
                user
                  ? onNavigate(user.role === 'student' ? 'wizard' : 'teacher_academy')
                  : onOpenAuth('student')
              }
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Kaldığın Yerden Devam Et
            </button>
          </div>
        </div>

        {/* Hero Editorial Studio Illustration */}
        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 min-h-[260px]">
          <img
            src="./src/assets/images/hero_projelab_studio_1797270540437.jpg"
            alt="ProjeLab bilim ve teknoloji proje atölyesi illüstrasyonu"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* DUAL ACADEMY ENTRY CARDS (Section 46 & 73) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              İki Özel Çalışma Akademisi
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Öğrenciler için renkli ve yaşa uyarlanabilir atölye; öğretmenler ve kurumlar için profesyonel uluslararası proje merkezi.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Student Academy Entry */}
          <div className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
            <div className="h-52 overflow-hidden bg-blue-50 dark:bg-slate-800">
              <img
                src="./src/assets/images/student_academy_card_1797270540809.jpg"
                alt="Öğrenci Proje Akademisi illüstrasyonu"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
                  7–19 Yaş · TÜBİTAK 2204-A / 2204-B · TEKNOFEST
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Öğrenci Proje Akademisi
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  29 aşamalı proje geliştirme sihirbazı, Proje Asistanım yapay zekâ rehberi, eğitim akademisi, dijital araçlar, rozetler ve sanal jüri.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('student_academy')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4" />
                  Öğrenci Akademisine Gir
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={() => onOpenAuth('student')}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Takma Adla Kayıt Ol
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Teacher Academy Entry */}
          <div className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
            <div className="h-52 overflow-hidden bg-slate-100 dark:bg-slate-800">
              <img
                src="./src/assets/images/teacher_academy_card_1797270541752.jpg"
                alt="Öğretmen Proje Akademisi Erasmus ve eTwinning illüstrasyonu"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-teal-700 dark:text-teal-400">
                  Öğretmen & Koordinatörler · Erasmus+ KA122 / KA210 · eTwinning · Danışmanlık
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Öğretmen Proje Akademisi
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Erasmus+ çift dilli başvuru editörü ve bütçe planlayıcı, eTwinning kalite etiketi merkezi, TÜBİTAK/TEKNOFEST danışmanlığı ve kurumsal raporlama.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('teacher_academy')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-teal-700 hover:opacity-95 text-white text-sm font-semibold cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  Öğretmen Akademisine Gir
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={() => onOpenAuth('teacher')}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Öğretmen Girişi
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONFIGURABLE SMART WIDGETS STRIP (Section 8) */}
      <section className="space-y-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Smart Site Search */}
          {widgets['search'] !== false && (
            <div className="sm:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" />
                Site İçi Akıllı Arama
              </label>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="TÜBİTAK, TEKNOFEST, Erasmus+, SWOT, APA 7, eTwinning ara..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
              {searchResults.length > 0 && (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 pt-1">
                  {searchResults.map((r, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => onNavigate(r.page)}
                      className="w-full py-1.5 flex items-center justify-between text-left text-xs hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                    >
                      <span className="font-medium text-slate-800 dark:text-slate-200">{r.label}</span>
                      <span className="text-slate-500">{r.category}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Real-Time Clock & Date */}
          {widgets['clock'] !== false && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Anlık Tarih ve Saat</div>
              <div className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {now.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
            </div>
          )}

          {/* Live Weather Widget (Default: Afyonkarahisar, no GPS permission needed) */}
          {widgets['weather'] !== false && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                  <CloudSun className="w-3.5 h-3.5" />
                  Hava Durumu
                </span>
                <select
                  aria-label="Şehir seçin"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="text-xs border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-0.5 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                >
                  {TURKISH_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              {weather ? (
                <div className="mt-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
                      {weather.temperature}°C
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-300">{weather.condition}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Nem %{weather.humidity} · Rüzgâr {weather.windSpeed} km/sa · {weather.source}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-500 mt-2">
                  {weatherError ?? 'Hava durumu yükleniyor...'}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Real DB Counters + Countdown + Quick Notes */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {widgets['visitors'] !== false && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                Gerçek Platform İstatistikleri
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div>
                  <div className="font-mono-tabular text-xl font-bold text-slate-900 dark:text-white">
                    {stats.totalVisitors}
                  </div>
                  <div className="text-[11px] text-slate-500">Toplam Ziyaret</div>
                </div>
                <div>
                  <div className="font-mono-tabular text-xl font-bold text-teal-700 dark:text-teal-400">
                    {stats.todayVisitors}
                  </div>
                  <div className="text-[11px] text-slate-500">Bugün</div>
                </div>
                <div>
                  <div className="font-mono-tabular text-xl font-bold text-blue-700 dark:text-blue-400">
                    {stats.totalProjects}
                  </div>
                  <div className="text-[11px] text-slate-500">Proje</div>
                </div>
              </div>
            </div>
          )}

          {widgets['countdown'] !== false && nextDeadlineCall && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Yaklaşan Başvuru Geri Sayımı
              </div>
              <div className="mt-1">
                <div className="font-mono-tabular text-2xl font-bold text-orange-600 dark:text-orange-400">
                  {daysUntilDeadline} Gün
                </div>
                <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                  {nextDeadlineCall.programName}
                </div>
                <div className="text-[11px] text-slate-500">Hedef tarih: {nextDeadlineCall.deadline}</div>
              </div>
            </div>
          )}

          {widgets['dailyFact'] !== false && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1.5">
              <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">Günün Bilimsel Bilgisi</div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {DAILY_FACTS[dayIndex]}
              </p>
              {widgets['motivation'] !== false && (
                <p className="text-[11px] italic text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                  {MOTIVATION_QUOTES[dayIndex]}
                </p>
              )}
            </div>
          )}

          {widgets['quickNotes'] !== false && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Hızlı Not Alanı</span>
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {noteStatus ?? 'Kaydet'}
                </button>
              </div>
              <textarea
                rows={2}
                value={quickNote}
                onChange={(e) => setQuickNote(e.target.value)}
                placeholder={user ? 'Aklına gelen proje fikrini hemen not al...' : 'Notlarını kaydetmek için giriş yap...'}
                className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 resize-none"
              />
            </div>
          )}
        </div>
      </section>

      {/* WEEKLY SCIENCE SPOTLIGHT + ANNOUNCEMENTS + MINI CALENDAR */}
      <section className="grid lg:grid-cols-3 gap-6">
        {/* Weekly Science Question & Idea */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="text-xs font-semibold text-orange-600 dark:text-orange-400 inline-flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4" />
            Haftanın Bilimsel Sorusu & Günün Fikri
          </div>
          <p className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
            {WEEKLY_SCIENCE_CHALLENGE.question}
          </p>
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
          >
            {showHint ? 'İpucunu Gizle' : 'Bilimsel İpucunu Göster'}
          </button>
          {showHint && (
            <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              {WEEKLY_SCIENCE_CHALLENGE.hint}
            </p>
          )}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1">
            <div className="text-xs font-semibold text-slate-500">Haftanın Bilim İnsanı</div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">{WEEKLY_SCIENTIST.name}</div>
            <div className="text-xs text-slate-500">{WEEKLY_SCIENTIST.field}</div>
            <p className="text-xs text-slate-600 dark:text-slate-300">{WEEKLY_SCIENTIST.highlight}</p>
          </div>
        </div>

        {/* Upcoming Events / Mini Calendar */}
        {widgets['miniCalendar'] !== false && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                Yaklaşan Tarihler & Etkinlikler
              </span>
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Tüm Takvim
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {CALENDAR_EVENTS.slice(0, 4).map((ev) => (
                <div key={ev.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="text-xs text-slate-500 font-mono-tabular">
                    {ev.date} · {ev.program}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{ev.title}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Announcements & Notifications */}
        {widgets['notifications'] !== false && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 inline-flex items-center gap-1.5">
                <Bell className="w-4 h-4" />
                Güncel Duyurular & Bilim Haberleri
              </span>
            </div>
            <div className="space-y-3">
              {(settings.announcements ?? []).map((ann) => (
                <div key={ann.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
                  <div className="text-[11px] text-slate-500">
                    {ann.date} · {ann.audience}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{ann.title}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{ann.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* FEATURED EDUCATION + APPROVED/EXAMPLE PROJECTS */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              Öne Çıkan Eğitimler
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('education')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Eğitim Akademisi
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {STUDENT_ACADEMY_MODULES.slice(0, 4).map((m) => (
              <div key={m.id} className="py-3 first:pt-0 last:pb-0">
                <div className="text-xs text-slate-500">
                  {m.category} · {m.duration} · {m.level}
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{m.title}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{m.summary}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-teal-600" />
              İzinli Öğrenci ve Örnek Projeler
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Proje Galerisine Git
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {publicProjects.slice(0, 2).map((p) => (
              <div
                key={`pub-${p.id}`}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
              >
                <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                  İzinli Öğrenci Projesi · {p.programType.toUpperCase()}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{p.title}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {p.summary || 'Öğrenci, veli ve öğretmen izniyle yayımlanmıştır.'}
                </p>
                <div className="text-[11px] text-slate-500">
                  {p.authorAlias} · {p.educationLevel}
                </div>
              </div>
            ))}
            {SAMPLE_GALLERY_PROJECTS.slice(0, publicProjects.length >= 2 ? 2 : 4 - publicProjects.length).map((ex) => (
              <div
                key={ex.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
              >
                <div className="text-xs text-slate-500 font-medium">
                  Örnek Proje · {ex.program} · {ex.educationLevel}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{ex.title}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{ex.summary}</p>
                <div className="text-[11px] text-slate-500">{ex.authorAlias}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
