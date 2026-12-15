import { useEffect, useState } from 'react';
import {
  Compass,
  FileSearch,
  Lightbulb,
  Send,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import { ERASMUS_PROMPT_BUTTONS } from '../data/erasmus.ts';
import { ETWINNING_THEMES } from '../data/etwinning.ts';
import { STUDENT_PROMPT_BUTTONS, type AgeGroup } from '../data/programs.ts';
import { apiFetch } from '../lib/api.ts';
import { parseSpreadsheetFile } from '../lib/exporters.ts';
import type { UserProfile } from '../types/app.ts';

interface AiMentorHubProps {
  user: UserProfile | null;
  ageGroup: AgeGroup;
  defaultMode?: 'student' | 'ideas' | 'erasmus' | 'etwinning' | 'teacher_compare';
}

interface ChatMsg {
  role: 'user' | 'model';
  text: string;
}

const ETWINNING_PROMPTS = [
  'Yaş grubuma uygun özgün bir eTwinning proje konusu öner.',
  'Projem için uluslararası karma öğrenci takımı etkinliği planla.',
  'Proje etkinliklerimi Türkiye Yüzyılı Maarif Modeli becerileriyle nasıl eşleştiririm?',
  'Ulusal Kalite Etiketi için hangi kanıt türlerini hazırlamalıyım?',
  'Ortak arama ilanımı Türkçe ve İngilizce düzenle.',
  'Projem için e-güvenlik ve veli onamı kontrol listesi oluştur.',
];

export function AiMentorHub({ user, ageGroup, defaultMode = 'student' }: AiMentorHubProps) {
  const [mode, setMode] = useState<'student' | 'ideas' | 'erasmus' | 'etwinning' | 'teacher_compare'>(defaultMode);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [programContext, setProgramContext] = useState('TÜBİTAK 2204-A / 2204-B');

  // Idea Explorer State (Section 12 & 58)
  const [ideaMode, setIdeaMode] = useState<'student' | 'etwinning'>('student');
  const [ideaParams, setIdeaParams] = useState({
    level: 'Ortaokul',
    interest: 'Çevre ve Yenilenebilir Enerji',
    problem: '',
    competition: 'TÜBİTAK 2204-B',
    category: 'Teknolojik Tasarım',
    materials: 'Arduino, nem sensörü, geri dönüştürülmüş malzemeler',
    budget: 'Düşük (0 – 500 TL)',
    duration: '8 Hafta',
    workMode: 'Takım Çalışması',
    techLevel: 'Başlangıç / Orta',
  });
  const [ideaResult, setIdeaResult] = useState<string | null>(null);

  // Teacher 6-Program Comparator & Document Analyzer (Section 70 & 71)
  const [compareIdea, setCompareIdea] = useState('');
  const [compareTarget, setCompareTarget] = useState('Ortaokul öğrencileri ve öğretmenler');
  const [comparePartners, setComparePartners] = useState('Henüz yabancı ortak yok');
  const [compareResult, setCompareResult] = useState<string | null>(null);
  const [uploadedDocSummary, setUploadedDocSummary] = useState<string>('');

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  const assistantType =
    mode === 'erasmus'
      ? 'erasmus_mentor'
      : mode === 'etwinning'
        ? 'etwinning_mentor'
        : mode === 'teacher_compare'
          ? 'teacher_mentor'
          : 'student_assistant';

  const quickButtons =
    mode === 'erasmus'
      ? ERASMUS_PROMPT_BUTTONS
      : mode === 'etwinning'
        ? ETWINNING_PROMPTS
        : STUDENT_PROMPT_BUTTONS;

  const sendMessage = async (textToSend?: string) => {
    const msg = (textToSend ?? input).trim();
    if (!msg || loading) return;
    setError(null);
    const nextHistory: ChatMsg[] = [...messages, { role: 'user', text: msg }];
    setMessages(nextHistory);
    if (!textToSend) setInput('');
    setLoading(true);
    try {
      const res = await apiFetch<{ reply: string; conversationId?: number }>('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          assistantType,
          ageGroup,
          programContext,
          message: msg,
          history: messages,
          conversationId,
        }),
      });
      setMessages([...nextHistory, { role: 'model', text: res.reply }]);
      if (res.conversationId) setConversationId(res.conversationId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Yanıt alınamadı.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateIdeas = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setIdeaResult(null);
    try {
      const res = await apiFetch<{ result: string }>('/api/ai/ideas', {
        method: 'POST',
        body: JSON.stringify({ mode: ideaMode, params: ideaParams }),
      });
      setIdeaResult(res.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fikir üretilemedi.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecommendProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setCompareResult(null);
    try {
      const res = await apiFetch<{ recommendation: string }>('/api/ai/recommend-program', {
        method: 'POST',
        body: JSON.stringify({
          idea: uploadedDocSummary ? `${compareIdea}\n\nYüklenen Belge Özeti:\n${uploadedDocSummary}` : compareIdea,
          targetGroup: compareTarget,
          hasPartners: comparePartners,
        }),
      });
      setCompareResult(res.recommendation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Program uygunluğu analiz edilemedi.');
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (file.name.endsWith('.xlsx') || file.name.endsWith('.csv')) {
        const rows = await parseSpreadsheetFile(file);
        setUploadedDocSummary(JSON.stringify(rows.slice(0, 30), null, 2));
      } else {
        const txt = await file.text();
        setUploadedDocSummary(txt.slice(0, 8000));
      }
    } catch {
      setError('Dosya okunamadı. Lütfen .txt, .csv veya .xlsx dosyası seçin.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            Eğitsel, Güvenli ve Kaynak Odaklı Yapay Zekâ Rehberliği
          </div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Yapay Zekâ Proje Rehberi Merkezi
          </h1>
        </div>
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold">
          {(
            [
              ['student', 'Proje Asistanım'],
              ['ideas', 'Proje Fikri Keşfet'],
              ['erasmus', 'Erasmus+ Mentorü'],
              ['etwinning', 'eTwinning Danışmanı'],
              ['teacher_compare', 'Program Uygunluk & Belge'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMode(id);
                setMessages([]);
                setConversationId(null);
                setError(null);
              }}
              className={`px-3 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                mode === id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Safety & Ethics Banner */}
      <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <strong>Güvenlik ve Bilimsel Etik İlkesi:</strong> Kişisel verilerinizi (T.C. kimlik, telefon, açık adres) paylaşmayınız. Yapay zekâ rehberleri projenizi sizin yerinize yazmaz; sahte makale, DOI veya deney verisi üretmez.
        </span>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-200">
          {error}
        </div>
      )}

      {/* MODE: IDEA EXPLORER */}
      {mode === 'ideas' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleGenerateIdeas}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-orange-500" />
                Akıllı Fikir Keşfetme
              </h2>
              <div className="flex gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => setIdeaMode('student')}
                  className={`px-2.5 py-1 rounded-md cursor-pointer ${
                    ideaMode === 'student' ? 'bg-white dark:bg-slate-900 font-semibold' : 'text-slate-500'
                  }`}
                >
                  Öğrenci
                </button>
                <button
                  type="button"
                  onClick={() => setIdeaMode('etwinning')}
                  className={`px-2.5 py-1 rounded-md cursor-pointer ${
                    ideaMode === 'etwinning' ? 'bg-white dark:bg-slate-900 font-semibold' : 'text-slate-500'
                  }`}
                >
                  eTwinning
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-medium mb-1">Eğitim Kademesi</label>
                <select
                  value={ideaParams.level}
                  onChange={(e) => setIdeaParams({ ...ideaParams, level: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                >
                  <option>İlkokul (7–10 Yaş)</option>
                  <option>Ortaokul (11–13 Yaş)</option>
                  <option>Lise (14–16 Yaş)</option>
                  <option>İleri Düzey (17–19 Yaş)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Yarışma / Program</label>
                <select
                  value={ideaParams.competition}
                  onChange={(e) => setIdeaParams({ ...ideaParams, competition: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                >
                  <option>TÜBİTAK 2204-A</option>
                  <option>TÜBİTAK 2204-B</option>
                  <option>TEKNOFEST</option>
                  <option>eTwinning Uluslararası</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium mb-1">İlgi Alanı / Tema</label>
                <select
                  value={ideaParams.interest}
                  onChange={(e) => setIdeaParams({ ...ideaParams, interest: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                >
                  {ETWINNING_THEMES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium mb-1">Çözmek İstediğin Problem (İsteğe bağlı)</label>
                <input
                  type="text"
                  value={ideaParams.problem}
                  onChange={(e) => setIdeaParams({ ...ideaParams, problem: e.target.value })}
                  placeholder="Örn: Okul bahçesinde su israfı veya görme engelli erişimi..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium mb-1">Kullanılabilir Malzemeler / Dijital Araçlar</label>
                <input
                  type="text"
                  value={ideaParams.materials}
                  onChange={(e) => setIdeaParams({ ...ideaParams, materials: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Tahmini Bütçe</label>
                <select
                  value={ideaParams.budget}
                  onChange={(e) => setIdeaParams({ ...ideaParams, budget: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                >
                  <option>Düşük (0 – 500 TL)</option>
                  <option>Orta (500 – 2.500 TL)</option>
                  <option>Yüksek (2.500 TL+)</option>
                  <option>Sadece Yazılım / Ücretsiz</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Hazırlama Süresi</label>
                <select
                  value={ideaParams.duration}
                  onChange={(e) => setIdeaParams({ ...ideaParams, duration: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                >
                  <option>4 Hafta</option>
                  <option>8 Hafta</option>
                  <option>1 Dönem (4 Ay)</option>
                  <option>1 Eğitim Yılı</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Çalışma Şekli</label>
                <select
                  value={ideaParams.workMode}
                  onChange={(e) => setIdeaParams({ ...ideaParams, workMode: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                >
                  <option>Bireysel</option>
                  <option>Takım Çalışması</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Teknik Bilgi Düzeyi</label>
                <select
                  value={ideaParams.techLevel}
                  onChange={(e) => setIdeaParams({ ...ideaParams, techLevel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                >
                  <option>Başlangıç</option>
                  <option>Başlangıç / Orta</option>
                  <option>İleri</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Araştırma yönleri hazırlanıyor...' : 'Proje Fikirleri ve Araştırma Yönleri Öner'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 min-h-[420px]">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-3">
              Önerilen Araştırma Yönleri
            </h3>
            {ideaResult ? (
              <div className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                {ideaResult}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Soldaki tercihleri doldurup butona tıkladığınızda problem, hedef kitle, olası çözüm, teknoloji, maliyet, risk ve araştırılacak kaynak yönleriyle birlikte 3 başlangıç fikri üretilir. Önerilen fikirlerin özgünlüğü garanti edilmez; benzer projeleri araştırıp kendi özgün katkınızı eklemelisiniz.
              </p>
            )}
          </div>
        </div>
      )}

      {/* MODE: TEACHER 6-PROGRAM COMPARATOR & DOCUMENT ANALYZER */}
      {mode === 'teacher_compare' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleRecommendProgram}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-blue-600" />
              Akıllı 6 Program Karşılaştırıcı
            </h2>
            <p className="text-xs text-slate-500">
              Proje fikrinizi TÜBİTAK 2204-A, 2204-B, TEKNOFEST, Erasmus+ KA122-SCH, KA210-SCH ve eTwinning ölçütlerine göre karşılaştırın.
            </p>
            <div>
              <label className="block text-xs font-medium mb-1">Proje Fikri veya Çözmek İstediğiniz Kurumsal/Eğitsel Sorun</label>
              <textarea
                rows={4}
                required
                value={compareIdea}
                onChange={(e) => setCompareIdea(e.target.value)}
                placeholder="Örn: Öğrencilerin iklim değişikliği konusunda veri toplayıp Avrupa’daki okullarla karşılaştırmalı dijital rehber hazırlaması..."
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Hedef Kitle</label>
              <input
                type="text"
                value={compareTarget}
                onChange={(e) => setCompareTarget(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Uluslararası Ortak Durumu</label>
              <select
                value={comparePartners}
                onChange={(e) => setComparePartners(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              >
                <option>Henüz yabancı ortak yok</option>
                <option>1–2 Avrupa okuluyla iletişimimiz var</option>
                <option>Ulusal öğrenci takımı olarak çalışacağız</option>
              </select>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                İsteğe Bağlı Belge Analizi (.txt, .csv, .xlsx — KVKK için kişisel verileri çıkarın)
              </label>
              <input type="file" accept=".txt,.csv,.xlsx" onChange={handleDocumentUpload} className="text-xs w-full" />
              {uploadedDocSummary && (
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  Belge içeriği okundu ({uploadedDocSummary.length} karakter) ve anonimleştirilerek analize eklenecek.
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-blue-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Programlar karşılaştırılıyor...' : '6 Programı Karşılaştır ve Uygunluk Öner'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 min-h-[420px]">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <FileSearch className="w-5 h-5 text-teal-600" />
              Program Karşılaştırma ve Uyarlama Raporu
            </h3>
            {compareResult ? (
              <div className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                {compareResult}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Fikrinizi yazdığınızda sistem TÜBİTAK 2204-A/B, TEKNOFEST, Erasmus+ KA122-SCH, KA210-SCH ve eTwinning programlarını amaç, hedef kitle, araştırma/teknik gereksinim, uluslararası iş birliği, çifte finansman kuralları ve uyarlama önerileriyle karşılaştırır.
              </p>
            )}
          </div>
        </div>
      )}

      {/* MODE: CHAT ASSISTANTS (Proje Asistanım / Erasmus+ Mentorü / eTwinning Danışmanı) */}
      {(mode === 'student' || mode === 'erasmus' || mode === 'etwinning') && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Guide Persona + Quick Commands */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={
                  mode === 'student'
                    ? './src/assets/images/guide_student_mentor_1797270542958.jpg'
                    : './src/assets/images/guide_erasmus_mentor_1797270542401.jpg'
                }
                alt="Dijital proje rehberi"
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
              <div>
                <h2 className="font-display font-bold text-slate-900 dark:text-white">
                  {mode === 'student'
                    ? 'Proje Asistanım'
                    : mode === 'erasmus'
                      ? 'Erasmus+ Proje Mentorü'
                      : 'eTwinning Danışmanı'}
                </h2>
                <div className="text-xs text-slate-500">
                  {mode === 'student'
                    ? `Yaş düzeyi: ${ageGroup} yaş · Sokratik rehber`
                    : mode === 'erasmus'
                      ? 'KA122-SCH & KA210-SCH · TR/EN'
                      : 'TwinSpace · Maarif Modeli · Kalite Etiketi'}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Program Bağlamı</label>
              <select
                value={programContext}
                onChange={(e) => setProgramContext(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              >
                <option>TÜBİTAK 2204-A</option>
                <option>TÜBİTAK 2204-B</option>
                <option>TEKNOFEST</option>
                <option>Erasmus+ KA122-SCH</option>
                <option>Erasmus+ KA210-SCH</option>
                <option>eTwinning</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-500">Hazır Komutlar</div>
              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {quickButtons.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={loading}
                    onClick={() => sendMessage(q)}
                    className="w-full text-left px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-blue-50/70 dark:hover:bg-blue-950/30 hover:border-blue-300 text-xs text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Chat Thread */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col h-[600px]">
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-3">
                  <Sparkles className="w-8 h-8 text-blue-600" />
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Nasıl Yardımcı Olabilirim?
                  </h3>
                  <p className="text-sm text-slate-500">
                    Soldaki hazır komutlardan birini seçebilir veya kendi sorunuzu yazabilirsiniz.
                    {user ? ' Görüşmeleriniz hesabınıza kaydedilir.' : ' Sohbet geçmişinizi saklamak için giriş yapabilirsiniz.'}
                  </p>
                </div>
              ) : (
                messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))
              )}
              {loading && (
                <div className="text-xs text-slate-500">Yanıt hazırlanıyor...</div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Sorunuzu veya geliştirmek istediğiniz proje metnini yazın..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                Gönder
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
