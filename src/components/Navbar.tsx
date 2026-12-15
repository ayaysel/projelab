import { useState } from 'react';
import {
  ChevronDown,
  Contrast,
  Menu,
  Moon,
  Sparkles,
  Sun,
  Type,
  Volume2,
  X,
  ZapOff,
} from 'lucide-react';
import type { AccessibilityState, PageId, UserProfile } from '../types/app.ts';

interface NavbarProps {
  platformName: string;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  user: UserProfile | null;
  onOpenAuth: (tab?: 'student' | 'teacher' | 'admin') => void;
  onLogout: () => void;
  a11y: AccessibilityState;
  onUpdateA11y: (next: Partial<AccessibilityState>) => void;
  onReadAloud: () => void;
}

export function Navbar({
  platformName,
  activePage,
  onNavigate,
  user,
  onOpenAuth,
  onLogout,
  a11y,
  onUpdateA11y,
  onReadAloud,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'academies' | 'discover' | null>(null);
  const [a11yOpen, setA11yOpen] = useState(false);

  const shortBrand = platformName.split('–')[0]?.trim() || 'ProjeLab';

  const go = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
    setOpenMenu(null);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      {/* 3-Zone Top Bar Contract */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => go('home')}
          className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
        >
          {shortBrand}
        </button>

        {/* Zone 2: 5 concise single-line navigation links with clean dropdowns */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <div
            className="relative"
            onMouseLeave={() => setOpenMenu((m) => (m === 'academies' ? null : m))}
          >
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'academies' ? null : 'academies'))}
              className={`inline-flex items-center gap-1 py-1 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                ['student_academy', 'teacher_academy', 'wizard', 'education'].includes(activePage)
                  ? 'text-blue-700 dark:text-blue-400 font-semibold'
                  : ''
              }`}
            >
              Akademiler
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {openMenu === 'academies' && (
              <div className="absolute left-0 top-full pt-2 w-64">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-2 space-y-1">
                  <button
                    type="button"
                    onClick={() => go('student_academy')}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Öğrenci Akademisi</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">7–19 yaş panel, TÜBİTAK & TEKNOFEST</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => go('teacher_academy')}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Öğretmen Akademisi</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Erasmus+, eTwinning & Danışmanlık</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => go('wizard')}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Proje Atölyesi</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">29 aşamalı sihirbaz ve raporlama</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => go('education')}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Eğitim Akademisi</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Öğrenci ve öğretmen ders modülleri</div>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => go('competitions')}
            className={`py-1 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'competitions' ? 'text-blue-700 dark:text-blue-400 font-semibold' : ''
            }`}
          >
            Programlar
          </button>

          <button
            type="button"
            onClick={() => go('ai_center')}
            className={`py-1 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'ai_center' || activePage === 'ideas' ? 'text-blue-700 dark:text-blue-400 font-semibold' : ''
            }`}
          >
            Yapay Zekâ
          </button>

          <button
            type="button"
            onClick={() => go('tools')}
            className={`py-1 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'tools' ? 'text-blue-700 dark:text-blue-400 font-semibold' : ''
            }`}
          >
            Dijital Araçlar
          </button>

          <div
            className="relative"
            onMouseLeave={() => setOpenMenu((m) => (m === 'discover' ? null : m))}
          >
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'discover' ? null : 'discover'))}
              className={`inline-flex items-center gap-1 py-1 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                ['resources', 'events', 'gallery', 'about', 'faq', 'contact', 'admin'].includes(activePage)
                  ? 'text-blue-700 dark:text-blue-400 font-semibold'
                  : ''
              }`}
            >
              Keşfet
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {openMenu === 'discover' && (
              <div className="absolute right-0 top-full pt-2 w-56">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-2 space-y-0.5 text-sm">
                  {(
                    [
                      ['resources', 'Kaynak Kütüphanesi'],
                      ['events', 'Etkinlikler ve Takvim'],
                      ['gallery', 'Proje Galerisi'],
                      ['ideas', 'Proje Fikirleri'],
                      ['about', 'Hakkımızda'],
                      ['faq', 'Sıkça Sorulan Sorular'],
                      ['contact', 'İletişim ve Destek'],
                    ] as Array<[PageId, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => go(id)}
                      className="w-full text-left px-3 py-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      {label}
                    </button>
                  ))}
                  {user?.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => go('admin')}
                      className="w-full text-left px-3 py-2 rounded-lg font-semibold text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors cursor-pointer"
                    >
                      Yönetici Paneli
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => go(user.role === 'admin' ? 'admin' : user.role === 'student' ? 'student_academy' : 'teacher_academy')}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user.displayName}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('student')}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Giriş Yap
            </button>
          )}

          <button
            type="button"
            aria-label="Menüyü aç"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-3 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2 text-sm">
            {(
              [
                ['home', 'Ana Sayfa'],
                ['student_academy', 'Öğrenci Akademisi'],
                ['teacher_academy', 'Öğretmen Akademisi'],
                ['competitions', 'Proje Programları'],
                ['wizard', 'Proje Atölyesi'],
                ['ai_center', 'Yapay Zekâ Merkezi'],
                ['ideas', 'Proje Fikirleri'],
                ['education', 'Eğitim Akademisi'],
                ['tools', 'Dijital Araçlar'],
                ['resources', 'Kaynak Kütüphanesi'],
                ['events', 'Etkinlik & Takvim'],
                ['gallery', 'Proje Galerisi'],
                ['about', 'Hakkımızda'],
                ['faq', 'SSS'],
                ['contact', 'İletişim'],
              ] as Array<[PageId, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => go(id)}
                className={`text-left px-3 py-2.5 rounded-lg border transition-colors ${
                  activePage === id
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => go('admin')}
                className="text-left px-3 py-2.5 rounded-lg border border-blue-600 text-blue-700 dark:text-blue-300 font-semibold"
              >
                Yönetici Paneli
              </button>
            )}
          </div>
          {user && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => go('profile')}
                className="text-sm font-medium text-blue-700 dark:text-blue-400"
              >
                Hesap Ayarları
              </button>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  setMobileOpen(false);
                }}
                className="text-sm font-medium text-rose-600 dark:text-rose-400"
              >
                Oturumu Kapat
              </button>
            </div>
          )}
        </div>
      )}

      {/* Compact Floating Accessibility Launcher (bottom-right, unobtrusive) */}
      <div className="fixed bottom-4 right-4 z-40">
        {a11yOpen && (
          <div className="mb-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-200 dark:border-slate-800">
              <span className="font-semibold text-slate-900 dark:text-white">Erişilebilirlik & Görünüm</span>
              <button
                type="button"
                onClick={() => setA11yOpen(false)}
                className="text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                aria-label="Kapat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onUpdateA11y({ darkMode: !a11y.darkMode })}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                {a11y.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {a11y.darkMode ? 'Açık Tema' : 'Koyu Tema'}
              </span>
              <span className="text-slate-500">{a11y.darkMode ? 'Koyu' : 'Açık'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateA11y({
                  textScale: a11y.textScale === 'normal' ? 'lg' : a11y.textScale === 'lg' ? 'xl' : 'normal',
                })
              }
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Type className="w-4 h-4" />
                Yazı Boyutu
              </span>
              <span className="font-mono-tabular text-slate-500">
                {a11y.textScale === 'normal' ? '100%' : a11y.textScale === 'lg' ? '115%' : '125%'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateA11y({ highContrast: !a11y.highContrast })}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Contrast className="w-4 h-4" />
                Yüksek Kontrast
              </span>
              <span className="text-slate-500">{a11y.highContrast ? 'Açık' : 'Kapalı'}</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateA11y({ reduceMotion: !a11y.reduceMotion })}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ZapOff className="w-4 h-4" />
                Animasyonları Azalt
              </span>
              <span className="text-slate-500">{a11y.reduceMotion ? 'Açık' : 'Kapalı'}</span>
            </button>
            <button
              type="button"
              onClick={onReadAloud}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 font-medium cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Volume2 className="w-4 h-4" />
                Sayfayı Sesli Oku
              </span>
              <span>TR</span>
            </button>
            {user && (
              <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    go('profile');
                    setA11yOpen(false);
                  }}
                  className="text-blue-700 dark:text-blue-400 font-medium hover:underline cursor-pointer"
                >
                  Hesap Ayarları
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setA11yOpen(false);
                  }}
                  className="text-rose-600 dark:text-rose-400 font-medium hover:underline cursor-pointer"
                >
                  Çıkış Yap
                </button>
              </div>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={() => setA11yOpen((v) => !v)}
          aria-label="Erişilebilirlik ve tema ayarları"
          className="h-11 px-3.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg flex items-center gap-2 text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Tema & Ses</span>
        </button>
      </div>
    </header>
  );
}
