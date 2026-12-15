import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { AiMentorHub } from './components/AiMentorHub.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { CompetitionsPage } from './components/CompetitionsPage.tsx';
import { DigitalToolsHub } from './components/DigitalToolsHub.tsx';
import {
  AboutPage,
  AdminPanelPage,
  ContactPage,
  EducationAcademyPage,
  EventsCalendarPage,
  FaqPage,
  ProjectGalleryPage,
  ResourceLibraryPage,
} from './components/EcosystemPages.tsx';
import { HomePage } from './components/HomePage.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ProjectWizard } from './components/ProjectWizard.tsx';
import { StudentDashboard } from './components/StudentDashboard.tsx';
import { TeacherAcademy } from './components/TeacherAcademy.tsx';
import type { AgeGroup, ProgramType } from './data/programs.ts';
import { apiFetch, getSessionToken, setSessionToken } from './lib/api.ts';
import { auth, logOutFirebase } from './lib/firebase.ts';
import { isStandaloneMode } from './lib/standalone-api.ts';
import type {
  AccessibilityState,
  PageId,
  ProgramCallRecord,
  ProjectRecord,
  PublicGalleryProject,
  SiteSettingsRecord,
  UserProfile,
} from './types/app.ts';

interface BootstrapResponse {
  settings: SiteSettingsRecord;
  calls: ProgramCallRecord[];
  stats: { totalVisitors: number; todayVisitors: number; totalProjects: number };
  publicProjects: PublicGalleryProject[];
  adminSetupRequired: boolean;
}

const DEFAULT_SETTINGS: SiteSettingsRecord = {
  platformName: 'ProjeLab – Fikirden Geleceğe',
  slogan: 'Hayal Et, Araştır, Tasarla, Üret!',
  aiDailyLimit: 40,
  widgetsConfig: {
    clock: true,
    weather: true,
    search: true,
    visitorStats: true,
    countdown: true,
    dailyFact: true,
    quickNotes: true,
  },
  announcements: [],
};

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [settings, setSettings] = useState<SiteSettingsRecord>(DEFAULT_SETTINGS);
  const [calls, setCalls] = useState<ProgramCallRecord[]>([]);
  const [stats, setStats] = useState({ totalVisitors: 0, todayVisitors: 0, totalProjects: 0 });
  const [publicProjects, setPublicProjects] = useState<PublicGalleryProject[]>([]);
  const [adminSetupRequired, setAdminSetupRequired] = useState(false);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<number | null>(null);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('11-13');

  const [authModalTab, setAuthModalTab] = useState<'student' | 'teacher' | 'admin' | null>(null);

  const [a11y, setA11y] = useState<AccessibilityState>({
    darkMode: false,
    textScale: 'normal',
    highContrast: false,
    reduceMotion: false,
  });

  const loadBootstrap = useCallback(async () => {
    try {
      const data = await apiFetch<BootstrapResponse>('/api/public/bootstrap');
      if (data.settings) setSettings(data.settings);
      if (Array.isArray(data.calls)) setCalls(data.calls);
      if (data.stats) setStats(data.stats);
      if (Array.isArray(data.publicProjects)) setPublicProjects(data.publicProjects);
      setAdminSetupRequired(Boolean(data.adminSetupRequired));
    } catch {
      // Keep graceful defaults if server is starting up
    }
  }, []);

  const loadProjects = useCallback(async () => {
    try {
      const res = await apiFetch<{ projects: ProjectRecord[] }>('/api/projects', { requireToken: true });
      setProjects(res.projects ?? []);
      setActiveProjectId((prev) => {
        if (prev && res.projects?.some((p) => p.id === prev)) return prev;
        return res.projects?.[0]?.id ?? null;
      });
    } catch {
      setProjects([]);
    }
  }, []);

  // Initial bootstrap + real visitor log
  useEffect(() => {
    loadBootstrap();
    apiFetch('/api/stats/visit', { method: 'POST', body: JSON.stringify({ path: '/' }) }).catch(() => {});
  }, [loadBootstrap]);

  // Observe Firebase Google authentication state (full-stack mode only)
  useEffect(() => {
    if (isStandaloneMode() || !auth) return;
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser && !getSessionToken()) {
        try {
          const res = await apiFetch<{ user: UserProfile }>('/api/auth/me', { requireToken: true });
          setUser(res.user);
          if (['7-10', '11-13', '14-16', '17-19'].includes(res.user.ageGroup)) {
            setAgeGroup(res.user.ageGroup as AgeGroup);
          }
        } catch {
          // ignore
        }
      }
    });
    return () => unsub();
  }, []);

  // Load user's projects when signed in
  useEffect(() => {
    if (user) {
      loadProjects();
    } else {
      setProjects([]);
      setActiveProjectId(null);
    }
  }, [user, loadProjects]);

  // Apply accessibility classes to root HTML element
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', a11y.darkMode);
    root.classList.toggle('text-scale-lg', a11y.textScale === 'lg');
    root.classList.toggle('text-scale-xl', a11y.textScale === 'xl');
    root.classList.toggle('high-contrast', a11y.highContrast);
    root.classList.toggle('reduce-motion', a11y.reduceMotion);
  }, [a11y]);

  // Keep page title synced with admin branding
  useEffect(() => {
    if (settings.platformName) {
      document.title = settings.platformName;
    }
  }, [settings.platformName]);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: a11y.reduceMotion ? 'auto' : 'smooth' });
  };

  const handleReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      return;
    }
    const mainEl = document.querySelector('main');
    const text = (mainEl?.textContent || settings.platformName).replace(/\s+/g, ' ').trim().slice(0, 1200);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'tr-TR';
    utterance.rate = ageGroup === '7-10' ? 0.9 : 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const handleAuthSuccess = (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    if (['7-10', '11-13', '14-16', '17-19'].includes(loggedInUser.ageGroup)) {
      setAgeGroup(loggedInUser.ageGroup as AgeGroup);
    }
    setAuthModalTab(null);
    loadBootstrap();
    if (loggedInUser.role === 'admin') {
      handleNavigate('admin');
    } else if (loggedInUser.role === 'teacher' || loggedInUser.role === 'institution_admin') {
      handleNavigate('teacher_academy');
    } else {
      handleNavigate('student_academy');
    }
  };

  const handleLogout = async () => {
    setSessionToken(null);
    await logOutFirebase();
    setUser(null);
    setProjects([]);
    setActiveProjectId(null);
    handleNavigate('home');
  };

  const handleStartProjectForProgram = async (programType: ProgramType, category?: string) => {
    if (!user) {
      setAuthModalTab(programType.startsWith('erasmus') || programType === 'etwinning' ? 'teacher' : 'student');
      return;
    }
    try {
      const res = await apiFetch<{ project: ProjectRecord }>('/api/projects', {
        method: 'POST',
        requireToken: true,
        body: JSON.stringify({
          programType,
          workspaceScope: programType.startsWith('erasmus') || programType === 'etwinning' ? 'teacher' : 'student',
          title: `${category || programType} Yeni Proje Taslağı`,
          category: category || '',
          projectKind: 'Araştırma',
        }),
      });
      await loadProjects();
      setActiveProjectId(res.project.id);
      if (programType.startsWith('erasmus') || programType === 'etwinning') {
        handleNavigate('teacher_academy');
      } else {
        handleNavigate('wizard');
      }
    } catch {
      handleNavigate('wizard');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar
        platformName={settings.platformName}
        activePage={activePage}
        onNavigate={handleNavigate}
        user={user}
        onOpenAuth={(tab = 'student') => setAuthModalTab(tab)}
        onLogout={handleLogout}
        a11y={a11y}
        onUpdateA11y={(next) => setA11y((prev) => ({ ...prev, ...next }))}
        onReadAloud={handleReadAloud}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            settings={settings}
            calls={calls}
            stats={stats}
            publicProjects={publicProjects}
            user={user}
            ageGroup={ageGroup}
            onChangeAgeGroup={setAgeGroup}
            onNavigate={handleNavigate}
            onOpenAuth={(tab = 'student') => setAuthModalTab(tab)}
            onStartNewProject={() => handleNavigate('wizard')}
          />
        )}

        {activePage === 'competitions' && (
          <CompetitionsPage
            onStartProjectForProgram={handleStartProjectForProgram}
            onOpenTeacherAcademy={() => handleNavigate('teacher_academy')}
          />
        )}

        {activePage === 'wizard' && (
          <ProjectWizard
            user={user}
            ageGroup={ageGroup}
            projects={projects}
            activeProjectId={activeProjectId}
            onSelectProject={setActiveProjectId}
            onProjectsChanged={loadProjects}
            onOpenAuth={(tab = 'student') => setAuthModalTab(tab)}
          />
        )}

        {(activePage === 'student_academy' || activePage === 'profile') && (
          <StudentDashboard
            user={user}
            ageGroup={ageGroup}
            onChangeAgeGroup={setAgeGroup}
            projects={projects}
            onOpenProject={(id) => {
              setActiveProjectId(id);
              handleNavigate('wizard');
            }}
            onNavigate={handleNavigate}
            onOpenAuth={(tab = 'student') => setAuthModalTab(tab)}
            onUserUpdated={setUser}
            onLogout={handleLogout}
            onProjectsChanged={loadProjects}
          />
        )}

        {activePage === 'teacher_academy' && (
          <TeacherAcademy
            user={user}
            projects={projects}
            calls={calls}
            onProjectsChanged={loadProjects}
            onOpenStudentProject={(id) => {
              setActiveProjectId(id);
              handleNavigate('wizard');
            }}
            onNavigate={handleNavigate}
            onOpenAuth={(tab = 'teacher') => setAuthModalTab(tab)}
          />
        )}

        {(activePage === 'ai_center' || activePage === 'ideas') && (
          <AiMentorHub
            user={user}
            ageGroup={ageGroup}
            defaultMode={activePage === 'ideas' ? 'ideas' : 'student'}
          />
        )}

        {activePage === 'tools' && (
          <DigitalToolsHub
            user={user}
            projects={projects}
            onOpenAuth={(tab = 'student') => setAuthModalTab(tab)}
          />
        )}

        {activePage === 'education' && (
          <EducationAcademyPage
            user={user}
            onOpenAuth={(tab = 'student') => setAuthModalTab(tab)}
          />
        )}

        {activePage === 'resources' && <ResourceLibraryPage />}

        {activePage === 'events' && (
          <EventsCalendarPage
            user={user}
            calls={calls}
            onOpenAuth={(tab = 'student') => setAuthModalTab(tab)}
          />
        )}

        {activePage === 'gallery' && <ProjectGalleryPage publicProjects={publicProjects} />}

        {activePage === 'about' && (
          <AboutPage platformName={settings.platformName} slogan={settings.slogan} />
        )}

        {activePage === 'faq' && <FaqPage />}

        {activePage === 'contact' && <ContactPage user={user} />}

        {activePage === 'admin' && (
          <AdminPanelPage
            user={user}
            onSettingsUpdated={setSettings}
            onBootstrapReload={loadBootstrap}
            onOpenAuth={(tab = 'admin') => setAuthModalTab(tab)}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="space-y-1">
            <div className="font-display font-bold text-sm text-slate-900 dark:text-white">
              {settings.platformName}
            </div>
            <div>{settings.slogan} · KVKK ve çocuk veri güvenliği ilkelerine uygun proje geliştirme ekosistemi.</div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => handleNavigate('about')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
              Hakkımızda & KVKK
            </button>
            <button type="button" onClick={() => handleNavigate('resources')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
              Resmî Kaynaklar
            </button>
            <button type="button" onClick={() => handleNavigate('faq')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
              SSS
            </button>
            <button type="button" onClick={() => handleNavigate('contact')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
              İletişim
            </button>
            <button type="button" onClick={() => setAuthModalTab('admin')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">
              Yönetici
            </button>
            {!isStandaloneMode() && (
              <a
                href="/api/export/standalone-html"
                download="index.html"
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                GitHub Pages için index.html İndir
              </a>
            )}
          </div>
        </div>
      </footer>

      {authModalTab && (
        <AuthModal
          initialTab={authModalTab}
          adminSetupRequired={adminSetupRequired}
          onClose={() => setAuthModalTab(null)}
          onSuccess={handleAuthSuccess}
        />
      )}
    </div>
  );
}
