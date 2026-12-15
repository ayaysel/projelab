import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookMarked,
  CalendarRange,
  Code2,
  Copy,
  Download,
  FileSpreadsheet,
  GitBranch,
  Image,
  Lightbulb,
  NotebookPen,
  Play,
  Plus,
  Presentation,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiFetch } from '../lib/api.ts';
import {
  exportPosterPng,
  exportToCsv,
  exportToDocx,
  exportToExcel,
  exportToPptx,
} from '../lib/exporters.ts';
import type { ProjectRecord, UserProfile } from '../types/app.ts';

interface DigitalToolsHubProps {
  user: UserProfile | null;
  projects: ProjectRecord[];
  onOpenAuth: (tab?: 'student' | 'teacher' | 'admin') => void;
}

type ToolId =
  | 'brainstorm'
  | 'mindmap'
  | 'problem_tree'
  | 'swot'
  | 'five_whys'
  | 'fishbone'
  | 'scamper'
  | 'budget'
  | 'gantt'
  | 'risk'
  | 'data_stats'
  | 'apa7'
  | 'journal'
  | 'poster'
  | 'slides'
  | 'code_sandbox';

interface SavedArtifact {
  id: number;
  toolType: string;
  title: string;
  projectId: number | null;
  data: Record<string, unknown>;
  updatedAt: string;
}

const TOOL_CATALOG: Array<{ id: ToolId; label: string; group: string; icon: typeof Lightbulb }> = [
  { id: 'brainstorm', label: 'Beyin Fırtınası', group: 'Fikir & Analiz', icon: Lightbulb },
  { id: 'mindmap', label: 'Zihin Haritası', group: 'Fikir & Analiz', icon: GitBranch },
  { id: 'problem_tree', label: 'Sorun & Amaç Ağacı', group: 'Fikir & Analiz', icon: GitBranch },
  { id: 'swot', label: 'SWOT Analizi', group: 'Fikir & Analiz', icon: Sparkles },
  { id: 'five_whys', label: '5 Neden Analizi', group: 'Fikir & Analiz', icon: Sparkles },
  { id: 'fishbone', label: 'Balık Kılçığı', group: 'Fikir & Analiz', icon: GitBranch },
  { id: 'scamper', label: 'SCAMPER', group: 'Fikir & Analiz', icon: Lightbulb },
  { id: 'budget', label: 'Proje Bütçesi', group: 'Planlama & Risk', icon: FileSpreadsheet },
  { id: 'gantt', label: 'Gantt Takvimi', group: 'Planlama & Risk', icon: CalendarRange },
  { id: 'risk', label: 'Risk Matrisi', group: 'Planlama & Risk', icon: ShieldAlert },
  { id: 'data_stats', label: 'Veri, İstatistik & Grafik', group: 'Veri & Kaynakça', icon: BarChart3 },
  { id: 'apa7', label: 'APA 7 Kaynakça', group: 'Veri & Kaynakça', icon: BookMarked },
  { id: 'journal', label: 'Proje Günlüğü', group: 'Veri & Kaynakça', icon: NotebookPen },
  { id: 'poster', label: 'Poster Tasarım', group: 'Sunum & Kodlama', icon: Image },
  { id: 'slides', label: 'Sunum (PPTX)', group: 'Sunum & Kodlama', icon: Presentation },
  { id: 'code_sandbox', label: 'Kod Deneme Alanı', group: 'Sunum & Kodlama', icon: Code2 },
];

const STARTER_CODE = `// Akıllı Sulama Sensör Eşik Algoritması (Örnek)
const olcumler = [28, 34, 41, 25, 39, 31];
const esik = 35;

let sulamaSayisi = 0;
for (let i = 0; i < olcumler.length; i++) {
  const nem = olcumler[i];
  if (nem < esik) {
    sulamaSayisi++;
    yazdir("Saat " + (i + 1) + ": Nem %" + nem + " -> Sulama AÇILDI");
  } else {
    yazdir("Saat " + (i + 1) + ": Nem %" + nem + " -> Beklemede");
  }
}
yazdir("Toplam sulama tetiklemesi: " + sulamaSayisi);`;

export function DigitalToolsHub({ user, projects, onOpenAuth }: DigitalToolsHubProps) {
  const [activeTool, setActiveTool] = useState<ToolId>('brainstorm');
  const [workTitle, setWorkTitle] = useState('Yeni Proje Çalışması');
  const [linkedProjectId, setLinkedProjectId] = useState<string>('');
  const [artifacts, setArtifacts] = useState<SavedArtifact[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // 1. Brainstorm
  const [brainItems, setBrainItems] = useState<Array<{ id: string; text: string; tag: string }>>([
    { id: 'b1', text: 'Okul çatısında yağmur suyu biriktirme tankı', tag: 'Çevre' },
    { id: 'b2', text: 'Sınıflarda CO2 ve havalandırma uyarısı', tag: 'Sağlık' },
  ]);
  const [brainInput, setBrainInput] = useState('');
  const [brainTag, setBrainTag] = useState('Çözüm');

  // 2. Mind map
  const [mindCenter, setMindCenter] = useState('Sürdürülebilir Akıllı Okul');
  const [mindBranches, setMindBranches] = useState<Array<{ title: string; items: string }>>([
    { title: 'Enerji', items: 'Güneş paneli, hareket sensörlü aydınlatma' },
    { title: 'Su', items: 'Yağmur suyu hasadı, damla sulama' },
    { title: 'Atık', items: 'Kompost kutusu, akıllı geri dönüşüm' },
    { title: 'Farkındalık', items: 'Öğrenci kulübü, dijital pano' },
  ]);

  // 3. Problem & Objective tree
  const [treeData, setTreeData] = useState({
    coreProblem: 'Okul bahçesinde yüksek su tüketimi ve düzensiz sulama',
    causes: 'Toprak neminin ölçülmemesi\nSıcak saatlerde buharlaşma kaybı\nZamanlayıcı eksikliği',
    effects: 'Artan su faturası\nBitki kuruması\nKaynak israfı',
    goal: 'Sensör destekli zamanlı sulama ile su tüketimini ölçülebilir düzeyde azaltmak',
  });

  // 4. SWOT
  const [swot, setSwot] = useState({
    strengths: 'Düşük maliyetli yerli malzeme\nTakım içi yazılım ve elektronik bilgisi',
    weaknesses: 'İlk prototipte su geçirmezlik koruması geliştirilmeli',
    opportunities: 'Okul bahçesinde gerçek ortamda test edilebilir',
    threats: 'Açık havada sensör oksitlenmesi ve pil ömrü',
  });

  // 5. Five Whys
  const [fiveWhys, setFiveWhys] = useState({
    problem: 'Okul geri dönüşüm kutularında atıklar karışıyor.',
    whys: [
      'Öğrenciler hangi atığın hangi kutuya atılacağını hızlıca ayırt edemiyor.',
      'Kutuların üzerindeki etiketler küçük ve renksiz.',
      'Görsel simge ve atık örnekleri yer almıyor.',
      'Sınıf başında kısa bir bilgilendirme etkinliği yapılmamış.',
      'Sürdürülebilirlik takibi için etkileşimli bir rehber bulunmuyor.',
    ],
  });

  // 6. Fishbone
  const [fishbone, setFishbone] = useState({
    effect: 'Deney ölçümlerinde sapma oluşması',
    people: 'Ölçüm okuma açısı farklılığı',
    method: 'Tekrar sayısının az olması',
    material: 'Farklı marka sensör kullanımı',
    environment: 'Ortam sıcaklığının gün içinde değişmesi',
    measurement: 'Kalibrasyon yapılmadan ölçüm alınması',
  });

  // 7. SCAMPER
  const [scamper, setScamper] = useState({
    substitute: 'Tek kullanımlık pil yerine güneş enerjili şarj devresi kullanmak',
    combine: 'Nem sensörünü sıcaklık ölçer ile birleştirmek',
    adapt: 'Tarımsal damla sulama mantığını okul saksılarına uyarlamak',
    modify: 'Ekranı ilkokul öğrencilerinin anlayacağı simgelerle büyütmek',
    putToOtherUse: 'Toplanan verileri fen bilimleri dersinde grafik örneği yapmak',
    eliminate: 'Gereksiz kabloları tek devre kartında sadeleştirmek',
    reverse: 'Sabit saatte sulamak yerine bitki ihtiyaç duyduğunda sulamak',
  });

  // 8. Budget
  const [budgetRows, setBudgetRows] = useState<Array<{ item: string; qty: number; unitPrice: number; note: string }>>([
    { item: 'Mikrodenetleyici Kartı', qty: 1, unitPrice: 280, note: 'Prototip kontrol birimi' },
    { item: 'Kapasitif Nem Sensörü', qty: 2, unitPrice: 85, note: 'Korozyona dayanıklı' },
    { item: 'Bağlantı Kabloları ve Kutu', qty: 1, unitPrice: 120, note: 'Koruyucu montaj' },
  ]);

  // 9. Gantt
  const [ganttRows, setGanttRows] = useState<Array<{ task: string; owner: string; startWeek: number; duration: number }>>([
    { task: 'Literatür Taraması ve Problem Tanımı', owner: 'Tüm Takım', startWeek: 1, duration: 2 },
    { task: 'Malzeme Temini ve Devre Tasarımı', owner: 'Donanım', startWeek: 3, duration: 2 },
    { task: 'Yazılım ve Sensör Kalibrasyonu', owner: 'Yazılım', startWeek: 4, duration: 3 },
    { task: 'Deney Ölçümleri ve Veri Analizi', owner: 'Araştırma', startWeek: 7, duration: 2 },
    { task: 'Rapor, Poster ve Jüri Provası', owner: 'Tüm Takım', startWeek: 9, duration: 2 },
  ]);

  // 10. Risk Matrix
  const [risks, setRisks] = useState<Array<{ title: string; likelihood: number; impact: number; mitigation: string }>>([
    { title: 'Kısa devre / bağlantı hatası', likelihood: 2, impact: 4, mitigation: 'Güç vermeden önce danışman öğretmenle devre kontrolü yapmak' },
    { title: 'Veri kaybı', likelihood: 2, impact: 3, mitigation: 'Ölçümleri haftalık olarak ProjeLab ve Excel’e yedeklemek' },
  ]);

  // 11. Data Table, Stats & Recharts
  const [dataRows, setDataRows] = useState<Array<{ label: string; value: number; control: number }>>([
    { label: 'Gün 1', value: 42, control: 58 },
    { label: 'Gün 2', value: 39, control: 61 },
    { label: 'Gün 3', value: 36, control: 59 },
    { label: 'Gün 4', value: 35, control: 62 },
    { label: 'Gün 5', value: 33, control: 60 },
  ]);
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');

  // 12. APA 7 Citation
  const [apaForm, setApaForm] = useState({
    type: 'article' as 'article' | 'book' | 'web',
    author: 'Yılmaz, A.',
    year: '2025',
    title: 'Ortaokul öğrencilerinde su okuryazarlığının geliştirilmesi',
    source: 'Eğitim Bilimleri Dergisi',
    volume: '14(2)',
    pages: '45–62',
    url: 'https://dergipark.org.tr/',
  });
  const [apaList, setApaList] = useState<string[]>([]);

  // 13. Project Journal
  const [journalEntries, setJournalEntries] = useState<Array<{ date: string; summary: string; nextStep: string }>>([
    { date: new Date().toISOString().slice(0, 10), summary: 'İlk sensör testi gerçekleştirildi ve ölçüm tablosu oluşturuldu.', nextStep: '3 farklı toprak türünde tekrar ölçüm alınacak.' },
  ]);
  const [journalDraft, setJournalDraft] = useState({ summary: '', nextStep: '' });

  // 14. Poster Designer
  const [poster, setPoster] = useState({
    title: 'Akıllı Okul Bahçesi Sulama Modeli',
    subtitle: 'TÜBİTAK 2204-B · Teknolojik Tasarım Projesi',
    problem: 'Okul bahçesindeki manuel sulama su israfına ve bitkilerin düzensiz nem almasına yol açmaktadır.',
    method: 'Kapasitif toprak nem sensörü ve düşük gerilimli kontrol devresiyle 5 günlük kontrollü deney yürütüldü.',
    findings: 'Sensör kontrollü grupta kontrol grubuna göre su tüketiminde ölçülebilir azalma ve dengeli toprak nemi gözlendi.',
    conclusion: 'Düşük maliyetli yerli bileşenlerle okul bahçelerinde sürdürülebilir su yönetimi sağlanabilir.',
    themeColor: '#1D4ED8',
  });

  // 15. Slides (PPTX)
  const [slides, setSlides] = useState<Array<{ title: string; bullets: string }>>([
    { title: '1. Problem ve Amaç', bullets: 'Okul bahçelerinde su israfı gözlemlendi\nAmaç: Sensör destekli verimli sulama modeli geliştirmek' },
    { title: '2. Yöntem ve Prototip', bullets: 'Bağımsız değişken: Otomatik vs manuel sulama\nDüşük voltajlı (5V) güvenli prototip düzeneği' },
    { title: '3. Bulgular ve Sonuç', bullets: '5 günlük deney verileri karşılaştırıldı\nSürdürülebilir ve ölçeklenebilir okul uygulaması önerildi' },
  ]);

  // 16. Code Sandbox
  const [code, setCode] = useState(STARTER_CODE);
  const [codeOutput, setCodeOutput] = useState<string[]>([]);
  const [codeError, setCodeError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ artifacts: SavedArtifact[] }>('/api/tools', { requireToken: true })
      .then((res) => setArtifacts(res.artifacts))
      .catch(() => {});
  }, [user]);

  const statsSummary = useMemo(() => {
    const vals = dataRows.map((d) => Number(d.value)).filter((n) => !Number.isNaN(n));
    if (!vals.length) return { count: 0, mean: 0, median: 0, stdDev: 0, min: 0, max: 0 };
    const sorted = [...vals].sort((a, b) => a - b);
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    const variance = vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / vals.length;
    return {
      count: vals.length,
      mean: Number(mean.toFixed(2)),
      median: Number(median.toFixed(2)),
      stdDev: Number(Math.sqrt(variance).toFixed(2)),
      min: sorted[0],
      max: sorted[sorted.length - 1],
    };
  }, [dataRows]);

  const budgetTotal = useMemo(
    () => budgetRows.reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.unitPrice) || 0), 0),
    [budgetRows],
  );

  const generatedApa = useMemo(() => {
    const { type, author, year, title, source, volume, pages, url } = apaForm;
    if (type === 'book') {
      return `${author} (${year}). ${title}. ${source}.`;
    }
    if (type === 'web') {
      return `${author} (${year}). ${title}. ${source}. ${url}`;
    }
    return `${author} (${year}). ${title}. ${source}, ${volume}, ${pages}.${url ? ` ${url}` : ''}`;
  }, [apaForm]);

  const getCurrentToolPayload = (): Record<string, unknown> => {
    switch (activeTool) {
      case 'brainstorm': return { brainItems };
      case 'mindmap': return { mindCenter, mindBranches };
      case 'problem_tree': return { treeData };
      case 'swot': return { swot };
      case 'five_whys': return { fiveWhys };
      case 'fishbone': return { fishbone };
      case 'scamper': return { scamper };
      case 'budget': return { budgetRows };
      case 'gantt': return { ganttRows };
      case 'risk': return { risks };
      case 'data_stats': return { dataRows, chartType };
      case 'apa7': return { apaList };
      case 'journal': return { journalEntries };
      case 'poster': return { poster };
      case 'slides': return { slides };
      case 'code_sandbox': return { code };
    }
  };

  const handleSaveArtifact = async () => {
    if (!user) {
      onOpenAuth('student');
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const res = await apiFetch<{ artifact: SavedArtifact }>('/api/tools', {
        method: 'POST',
        requireToken: true,
        body: JSON.stringify({
          toolType: activeTool,
          title: workTitle.trim() || TOOL_CATALOG.find((t) => t.id === activeTool)?.label || 'Araç Çalışması',
          projectId: linkedProjectId ? Number(linkedProjectId) : null,
          data: getCurrentToolPayload(),
        }),
      });
      setArtifacts((prev) => [res.artifact, ...prev.filter((a) => a.id !== res.artifact.id)]);
      setNotice('Çalışmanız hesabınıza kaydedildi.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  };

  const handleLoadArtifact = (art: SavedArtifact) => {
    setActiveTool(art.toolType as ToolId);
    setWorkTitle(art.title);
    const d = art.data ?? {};
    if (art.toolType === 'brainstorm' && Array.isArray(d['brainItems'])) setBrainItems(d['brainItems'] as typeof brainItems);
    if (art.toolType === 'mindmap') {
      if (typeof d['mindCenter'] === 'string') setMindCenter(d['mindCenter']);
      if (Array.isArray(d['mindBranches'])) setMindBranches(d['mindBranches'] as typeof mindBranches);
    }
    if (art.toolType === 'problem_tree' && d['treeData']) setTreeData(d['treeData'] as typeof treeData);
    if (art.toolType === 'swot' && d['swot']) setSwot(d['swot'] as typeof swot);
    if (art.toolType === 'five_whys' && d['fiveWhys']) setFiveWhys(d['fiveWhys'] as typeof fiveWhys);
    if (art.toolType === 'fishbone' && d['fishbone']) setFishbone(d['fishbone'] as typeof fishbone);
    if (art.toolType === 'scamper' && d['scamper']) setScamper(d['scamper'] as typeof scamper);
    if (art.toolType === 'budget' && Array.isArray(d['budgetRows'])) setBudgetRows(d['budgetRows'] as typeof budgetRows);
    if (art.toolType === 'gantt' && Array.isArray(d['ganttRows'])) setGanttRows(d['ganttRows'] as typeof ganttRows);
    if (art.toolType === 'risk' && Array.isArray(d['risks'])) setRisks(d['risks'] as typeof risks);
    if (art.toolType === 'data_stats' && Array.isArray(d['dataRows'])) setDataRows(d['dataRows'] as typeof dataRows);
    if (art.toolType === 'apa7' && Array.isArray(d['apaList'])) setApaList(d['apaList'] as string[]);
    if (art.toolType === 'journal' && Array.isArray(d['journalEntries'])) setJournalEntries(d['journalEntries'] as typeof journalEntries);
    if (art.toolType === 'poster' && d['poster']) setPoster(d['poster'] as typeof poster);
    if (art.toolType === 'slides' && Array.isArray(d['slides'])) setSlides(d['slides'] as typeof slides);
    if (art.toolType === 'code_sandbox' && typeof d['code'] === 'string') setCode(d['code']);
    setNotice(`"${art.title}" yüklendi.`);
  };

  const handleDeleteArtifact = async (id: number) => {
    try {
      await apiFetch(`/api/tools/${id}`, { method: 'DELETE', requireToken: true });
      setArtifacts((prev) => prev.filter((a) => a.id !== id));
    } catch {
      // ignore
    }
  };

  const runSandboxedCode = () => {
    setCodeError(null);
    const logs: string[] = [];
    const forbidden = /\b(window|document|fetch|XMLHttpRequest|localStorage|sessionStorage|cookie|eval|Function|import|globalThis|constructor|__proto__|prototype|while\s*\(\s*true\s*\))\b/;
    if (forbidden.test(code)) {
      setCodeError('Güvenlik kuralı: Bu eğitim kod alanında yalnızca temel algoritma ifadeleri, döngüler, diziler, Math ve yazdir(...) komutu desteklenir.');
      return;
    }
    try {
      const yazdir = (...args: unknown[]) => {
        if (logs.length >= 100) throw new Error('Çıktı satır sınırına (100) ulaşıldı.');
        logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' '));
      };
      // eslint-disable-next-line no-new-func
      const runner = new Function(
        'yazdir',
        'window',
        'document',
        'fetch',
        'localStorage',
        'sessionStorage',
        'globalThis',
        `"use strict";\n${code}`,
      );
      runner(yazdir, undefined, undefined, undefined, undefined, undefined, undefined);
      setCodeOutput(logs.length ? logs : ['Kod hatasız çalıştı (yazdir çıktısı yok).']);
    } catch (err) {
      setCodeError(err instanceof Error ? err.message : 'Kod çalıştırılırken hata oluştu.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
            Etkileşimli Proje Geliştirme Araç Kutusu (16 Çalışan Araç)
          </div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Dijital Proje Araçları
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Fikir analizi, bütçe, Gantt takvimi, veri istatistiği, APA 7 kaynakça, poster, sunum ve algoritma deneme araçlarıyla çalışıp projene kaydet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={workTitle}
            onChange={(e) => setWorkTitle(e.target.value)}
            placeholder="Çalışma başlığı"
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
          />
          {projects.length > 0 && (
            <select
              value={linkedProjectId}
              onChange={(e) => setLinkedProjectId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            >
              <option value="">Projeye Bağla (İsteğe Bağlı)</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveArtifact}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Kaydediliyor...' : 'Hesaba Kaydet'}
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-200 flex justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="underline cursor-pointer">Kapat</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left tool picker + Saved artifacts */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-1">
            {TOOL_CATALOG.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTool(t.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                    activeTool === t.id
                      ? 'bg-blue-700 text-white font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>

          {user && artifacts.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
              <div className="text-xs font-bold text-slate-900 dark:text-white">Kayıtlı Çalışmalarım ({artifacts.length})</div>
              <div className="max-h-60 overflow-y-auto space-y-1.5">
                {artifacts.map((art) => (
                  <div key={art.id} className="flex items-center justify-between gap-2 text-xs p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                    <button
                      type="button"
                      onClick={() => handleLoadArtifact(art)}
                      className="text-left truncate font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      {art.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteArtifact(art.id)}
                      className="text-slate-400 hover:text-rose-600 shrink-0 cursor-pointer"
                      aria-label="Sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right active tool canvas */}
        <div className="lg:col-span-9 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          {activeTool === 'brainstorm' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Beyin Fırtınası Panosu</h2>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={brainInput}
                  onChange={(e) => setBrainInput(e.target.value)}
                  placeholder="Yeni bir proje fikri veya gözlem yaz..."
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={brainTag}
                  onChange={(e) => setBrainTag(e.target.value)}
                  placeholder="Tema"
                  className="w-32 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!brainInput.trim()) return;
                    setBrainItems((prev) => [{ id: `b${Date.now()}`, text: brainInput.trim(), tag: brainTag || 'Genel' }, ...prev]);
                    setBrainInput('');
                  }}
                  className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Ekle
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {brainItems.map((item) => (
                  <div key={item.id} className="p-4 rounded-xl bg-amber-50/70 dark:bg-slate-800 border border-amber-200/80 dark:border-slate-700 flex flex-col justify-between gap-3">
                    <p className="text-sm text-slate-900 dark:text-white">{item.text}</p>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{item.tag}</span>
                      <button type="button" onClick={() => setBrainItems((prev) => prev.filter((x) => x.id !== item.id))} className="hover:text-rose-600 cursor-pointer">
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTool === 'mindmap' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Zihin Haritası Oluşturucu</h2>
              <input
                type="text"
                value={mindCenter}
                onChange={(e) => setMindCenter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-blue-400 bg-blue-50/40 dark:bg-blue-950/30 font-display font-bold text-slate-900 dark:text-white"
                placeholder="Merkez Kavram"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mindBranches.map((br, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <input
                      type="text"
                      value={br.title}
                      onChange={(e) => setMindBranches((prev) => prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))}
                      className="w-full font-semibold text-sm bg-transparent border-b border-slate-200 dark:border-slate-700 pb-1 text-slate-900 dark:text-white"
                    />
                    <textarea
                      rows={2}
                      value={br.items}
                      onChange={(e) => setMindBranches((prev) => prev.map((x, i) => (i === idx ? { ...x, items: e.target.value } : x)))}
                      className="w-full text-xs p-2 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200"
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setMindBranches((prev) => [...prev, { title: `Yeni Dal ${prev.length + 1}`, items: 'Alt kavramlar...' }])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Yeni Dal Ekle
              </button>
            </div>
          )}

          {activeTool === 'problem_tree' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Sorun Ağacı & Amaç Ağacı</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {(
                  [
                    ['coreProblem', 'Gövde: Temel Problem'],
                    ['goal', 'Amaç Ağacı: Ana Hedef'],
                    ['causes', 'Kökler: Temel Nedenler'],
                    ['effects', 'Dallar: Sonuçlar ve Etkiler'],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k} className="space-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{label}</span>
                    <textarea
                      rows={4}
                      value={treeData[k]}
                      onChange={(e) => setTreeData((prev) => ({ ...prev, [k]: e.target.value }))}
                      className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {activeTool === 'swot' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">SWOT Analizi</h2>
                <button
                  type="button"
                  onClick={() =>
                    exportToDocx('SWOT Analizi', workTitle, [
                      { heading: 'Güçlü Yönler', body: swot.strengths },
                      { heading: 'Zayıf Yönler', body: swot.weaknesses },
                      { heading: 'Fırsatlar', body: swot.opportunities },
                      { heading: 'Tehditler', body: swot.threats },
                    ], 'swot-analizi.docx')
                  }
                  className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Word İndir
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {(
                  [
                    ['strengths', 'Güçlü Yönler (Strengths)', 'border-emerald-300 dark:border-emerald-800'],
                    ['weaknesses', 'Zayıf Yönler (Weaknesses)', 'border-amber-300 dark:border-amber-800'],
                    ['opportunities', 'Fırsatlar (Opportunities)', 'border-blue-300 dark:border-blue-800'],
                    ['threats', 'Tehditler (Threats)', 'border-rose-300 dark:border-rose-800'],
                  ] as const
                ).map(([k, label, cls]) => (
                  <div key={k} className={`p-4 rounded-xl border ${cls} space-y-2`}>
                    <div className="font-bold text-slate-900 dark:text-white">{label}</div>
                    <textarea
                      rows={4}
                      value={swot[k]}
                      onChange={(e) => setSwot((prev) => ({ ...prev, [k]: e.target.value }))}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTool === 'five_whys' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">5 Neden (Kök Neden) Analizi</h2>
              <input
                type="text"
                value={fiveWhys.problem}
                onChange={(e) => setFiveWhys((prev) => ({ ...prev, problem: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold text-slate-900 dark:text-white"
                placeholder="Gözlemlenen problem"
              />
              <div className="space-y-2.5">
                {fiveWhys.whys.map((w, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <span className="font-mono-tabular text-xs font-bold text-blue-700 dark:text-blue-400 w-20 shrink-0">
                      {idx + 1}. Neden?
                    </span>
                    <input
                      type="text"
                      value={w}
                      onChange={(e) =>
                        setFiveWhys((prev) => ({
                          ...prev,
                          whys: prev.whys.map((x, i) => (i === idx ? e.target.value : x)),
                        }))
                      }
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTool === 'fishbone' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Balık Kılçığı (Ishikawa) Diyagramı</h2>
              <input
                type="text"
                value={fishbone.effect}
                onChange={(e) => setFishbone((prev) => ({ ...prev, effect: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-lg border border-blue-400 bg-blue-50/40 dark:bg-blue-950/30 text-sm font-bold text-slate-900 dark:text-white"
                placeholder="Ana Sonuç / Problem"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {(
                  [
                    ['people', 'İnsan / Kullanıcı'],
                    ['method', 'Yöntem / Süreç'],
                    ['material', 'Malzeme / Donanım'],
                    ['environment', 'Ortam / Çevre'],
                    ['measurement', 'Ölçüm / Veri'],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k} className="space-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{label}</span>
                    <input
                      type="text"
                      value={fishbone[k]}
                      onChange={(e) => setFishbone((prev) => ({ ...prev, [k]: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {activeTool === 'scamper' && (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">SCAMPER Yaratıcı Fikir Geliştirme</h2>
              {(
                [
                  ['substitute', 'S — Yer Değiştir (Substitute)'],
                  ['combine', 'C — Birleştir (Combine)'],
                  ['adapt', 'A — Uyarla (Adapt)'],
                  ['modify', 'M — Değiştir / Büyüt (Modify)'],
                  ['putToOtherUse', 'P — Başka Amaçla Kullan (Put to another use)'],
                  ['eliminate', 'E — Çıkar / Sadeleştir (Eliminate)'],
                  ['reverse', 'R — Tersine Çevir / Yeniden Düzenle (Reverse)'],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="block space-y-1 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{label}</span>
                  <input
                    type="text"
                    value={scamper[k]}
                    onChange={(e) => setScamper((prev) => ({ ...prev, [k]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                </label>
              ))}
            </div>
          )}

          {activeTool === 'budget' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Proje Bütçesi Hesaplayıcı</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setBudgetRows((prev) => [...prev, { item: 'Yeni Malzeme', qty: 1, unitPrice: 50, note: '' }])}
                    className="px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    + Kalem Ekle
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportToExcel(
                        budgetRows.map((r) => ({ Kalem: r.item, Adet: r.qty, BirimFiyatTL: r.unitPrice, ToplamTL: r.qty * r.unitPrice, Not: r.note })),
                        'Proje_Butcesi',
                        'proje-butcesi.xlsx',
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Excel İndir
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportToCsv(
                        budgetRows.map((r) => ({ Kalem: r.item, Adet: r.qty, BirimFiyatTL: r.unitPrice, ToplamTL: r.qty * r.unitPrice })),
                        'proje-butcesi.csv',
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    CSV
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <tr>
                      <th className="py-2 pr-2">Malzeme / Hizmet</th>
                      <th className="py-2 pr-2 w-20">Adet</th>
                      <th className="py-2 pr-2 w-28">Birim (TL)</th>
                      <th className="py-2 pr-2 w-28">Tutar</th>
                      <th className="py-2 pr-2">Açıklama</th>
                      <th className="py-2 w-8"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {budgetRows.map((r, idx) => (
                      <tr key={idx}>
                        <td className="py-2 pr-2">
                          <input
                            type="text"
                            value={r.item}
                            onChange={(e) => setBudgetRows((prev) => prev.map((x, i) => (i === idx ? { ...x, item: e.target.value } : x)))}
                            className="w-full px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                          />
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="number"
                            min={1}
                            value={r.qty}
                            onChange={(e) => setBudgetRows((prev) => prev.map((x, i) => (i === idx ? { ...x, qty: Number(e.target.value) || 0 } : x)))}
                            className="w-16 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-slate-900 dark:text-white"
                          />
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="number"
                            min={0}
                            value={r.unitPrice}
                            onChange={(e) => setBudgetRows((prev) => prev.map((x, i) => (i === idx ? { ...x, unitPrice: Number(e.target.value) || 0 } : x)))}
                            className="w-24 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-slate-900 dark:text-white"
                          />
                        </td>
                        <td className="py-2 pr-2 font-mono-tabular font-semibold text-slate-900 dark:text-white">
                          {(r.qty * r.unitPrice).toLocaleString('tr-TR')} TL
                        </td>
                        <td className="py-2 pr-2">
                          <input
                            type="text"
                            value={r.note}
                            onChange={(e) => setBudgetRows((prev) => prev.map((x, i) => (i === idx ? { ...x, note: e.target.value } : x)))}
                            className="w-full px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                          />
                        </td>
                        <td className="py-2">
                          <button type="button" onClick={() => setBudgetRows((prev) => prev.filter((_, i) => i !== idx))} className="text-slate-400 hover:text-rose-600 cursor-pointer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="text-right font-mono-tabular text-lg font-extrabold text-blue-700 dark:text-blue-400">
                Toplam Tahmini Maliyet: {budgetTotal.toLocaleString('tr-TR')} TL
              </div>
            </div>
          )}

          {activeTool === 'gantt' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Gantt Şeması & Çalışma Takvimi (12 Hafta)</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setGanttRows((prev) => [...prev, { task: 'Yeni Görev', owner: 'Takım', startWeek: 1, duration: 2 }])}
                    className="px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    + Görev Ekle
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportToExcel(
                        ganttRows.map((g) => ({ Gorev: g.task, Sorumlu: g.owner, BaslangicHafta: g.startWeek, SureHafta: g.duration })),
                        'Gantt_Takvimi',
                        'gantt-takvimi.xlsx',
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Excel İndir
                  </button>
                </div>
              </div>
              <div className="space-y-2.5">
                {ganttRows.map((g, idx) => (
                  <div key={idx} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                      <input
                        type="text"
                        value={g.task}
                        onChange={(e) => setGanttRows((prev) => prev.map((x, i) => (i === idx ? { ...x, task: e.target.value } : x)))}
                        className="sm:col-span-5 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-semibold"
                      />
                      <input
                        type="text"
                        value={g.owner}
                        onChange={(e) => setGanttRows((prev) => prev.map((x, i) => (i === idx ? { ...x, owner: e.target.value } : x)))}
                        className="sm:col-span-3 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                      <label className="sm:col-span-2 flex items-center gap-1">
                        <span>Hafta:</span>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={g.startWeek}
                          onChange={(e) => setGanttRows((prev) => prev.map((x, i) => (i === idx ? { ...x, startWeek: Math.min(12, Math.max(1, Number(e.target.value) || 1)) } : x)))}
                          className="w-12 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-slate-900 dark:text-white"
                        />
                      </label>
                      <label className="sm:col-span-2 flex items-center gap-1">
                        <span>Süre:</span>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={g.duration}
                          onChange={(e) => setGanttRows((prev) => prev.map((x, i) => (i === idx ? { ...x, duration: Math.min(12, Math.max(1, Number(e.target.value) || 1)) } : x)))}
                          className="w-12 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-slate-900 dark:text-white"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-12 gap-1">
                      {Array.from({ length: 12 }, (_, w) => {
                        const active = w + 1 >= g.startWeek && w + 1 < g.startWeek + g.duration;
                        return (
                          <div
                            key={w}
                            className={`h-5 rounded text-[10px] font-mono-tabular flex items-center justify-center ${
                              active ? 'bg-blue-600 text-white font-semibold' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                            }`}
                          >
                            H{w + 1}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTool === 'risk' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Risk Analizi Matrisi</h2>
                <button
                  type="button"
                  onClick={() => setRisks((prev) => [...prev, { title: 'Yeni Risk', likelihood: 2, impact: 3, mitigation: 'Önlem yazın' }])}
                  className="px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  + Risk Ekle
                </button>
              </div>
              <div className="space-y-3">
                {risks.map((r, idx) => {
                  const score = r.likelihood * r.impact;
                  return (
                    <div key={idx} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center text-xs">
                      <input
                        type="text"
                        value={r.title}
                        onChange={(e) => setRisks((prev) => prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))}
                        className="md:col-span-3 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-semibold text-slate-900 dark:text-white"
                      />
                      <label className="md:col-span-2 flex items-center gap-1">
                        <span>Olasılık:</span>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={r.likelihood}
                          onChange={(e) => setRisks((prev) => prev.map((x, i) => (i === idx ? { ...x, likelihood: Math.min(5, Math.max(1, Number(e.target.value) || 1)) } : x)))}
                          className="w-12 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-slate-900 dark:text-white"
                        />
                      </label>
                      <label className="md:col-span-2 flex items-center gap-1">
                        <span>Etki:</span>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={r.impact}
                          onChange={(e) => setRisks((prev) => prev.map((x, i) => (i === idx ? { ...x, impact: Math.min(5, Math.max(1, Number(e.target.value) || 1)) } : x)))}
                          className="w-12 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-slate-900 dark:text-white"
                        />
                      </label>
                      <div className={`md:col-span-1 font-mono-tabular font-bold ${score >= 12 ? 'text-rose-600' : score >= 6 ? 'text-amber-600' : 'text-emerald-600'}`}>
                        Skor: {score}
                      </div>
                      <input
                        type="text"
                        value={r.mitigation}
                        onChange={(e) => setRisks((prev) => prev.map((x, i) => (i === idx ? { ...x, mitigation: e.target.value } : x)))}
                        className="md:col-span-4 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTool === 'data_stats' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Deney Veri Tablosu, İstatistik & Grafik Oluşturucu
                </h2>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setChartType((c) => (c === 'bar' ? 'line' : 'bar'))}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    Grafik: {chartType === 'bar' ? 'Sütun' : 'Çizgi'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDataRows((prev) => [...prev, { label: `Gün ${prev.length + 1}`, value: 35, control: 60 }])}
                    className="px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    + Ölçüm Ekle
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportToExcel(
                        dataRows.map((d) => ({ Olcum: d.label, DeneyGrubu: d.value, KontrolGrubu: d.control })),
                        'Deney_Verileri',
                        'deney-verileri.xlsx',
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Excel
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                {[
                  ['Ortalama', statsSummary.mean],
                  ['Medyan', statsSummary.median],
                  ['Std. Sapma', statsSummary.stdDev],
                  ['Minimum', statsSummary.min],
                  ['Maksimum', statsSummary.max],
                ].map(([label, val]) => (
                  <div key={String(label)} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                    <div className="text-[11px] text-slate-500">{label}</div>
                    <div className="font-mono-tabular text-lg font-extrabold text-slate-900 dark:text-white">{val}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-2">
                  {dataRows.map((row, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 text-xs items-center">
                      <input
                        type="text"
                        value={row.label}
                        onChange={(e) => setDataRows((prev) => prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))}
                        className="col-span-4 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                      <input
                        type="number"
                        value={row.value}
                        onChange={(e) => setDataRows((prev) => prev.map((x, i) => (i === idx ? { ...x, value: Number(e.target.value) } : x)))}
                        className="col-span-3 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-slate-900 dark:text-white"
                        placeholder="Deney"
                      />
                      <input
                        type="number"
                        value={row.control}
                        onChange={(e) => setDataRows((prev) => prev.map((x, i) => (i === idx ? { ...x, control: Number(e.target.value) } : x)))}
                        className="col-span-3 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-slate-900 dark:text-white"
                        placeholder="Kontrol"
                      />
                      <button
                        type="button"
                        onClick={() => setDataRows((prev) => prev.filter((_, i) => i !== idx))}
                        className="col-span-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        Sil
                      </button>
                    </div>
                  ))}
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {chartType === 'bar' ? (
                      <BarChart data={dataRows}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="value" name="Deney Grubu" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="control" name="Kontrol Grubu" fill="#0d9488" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    ) : (
                      <LineChart data={dataRows}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="value" name="Deney Grubu" stroke="#1d4ed8" strokeWidth={2.5} />
                        <Line type="monotone" dataKey="control" name="Kontrol Grubu" stroke="#0d9488" strokeWidth={2.5} />
                      </LineChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {activeTool === 'apa7' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">APA 7 Kaynakça Oluşturucu</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <select
                  value={apaForm.type}
                  onChange={(e) => setApaForm((p) => ({ ...p, type: e.target.value as 'article' | 'book' | 'web' }))}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  <option value="article">Bilimsel Makale</option>
                  <option value="book">Kitap</option>
                  <option value="web">Resmî Web Sayfası</option>
                </select>
                <input
                  type="text"
                  value={apaForm.author}
                  onChange={(e) => setApaForm((p) => ({ ...p, author: e.target.value }))}
                  placeholder="Yazar (ör. Yılmaz, A.)"
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={apaForm.year}
                  onChange={(e) => setApaForm((p) => ({ ...p, year: e.target.value }))}
                  placeholder="Yıl"
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono-tabular"
                />
                <input
                  type="text"
                  value={apaForm.title}
                  onChange={(e) => setApaForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Eser / Makale Başlığı"
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={apaForm.source}
                  onChange={(e) => setApaForm((p) => ({ ...p, source: e.target.value }))}
                  placeholder="Dergi / Yayınevi / Kurum"
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={apaForm.volume}
                  onChange={(e) => setApaForm((p) => ({ ...p, volume: e.target.value }))}
                  placeholder="Cilt(Sayı)"
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={apaForm.pages}
                  onChange={(e) => setApaForm((p) => ({ ...p, pages: e.target.value }))}
                  placeholder="Sayfa Aralığı"
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={apaForm.url}
                  onChange={(e) => setApaForm((p) => ({ ...p, url: e.target.value }))}
                  placeholder="DOI veya URL"
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-2">
                <div className="text-xs font-semibold text-slate-500">APA 7 Önizleme</div>
                <p className="text-sm text-slate-900 dark:text-white">{generatedApa}</p>
                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setApaList((prev) => [...prev, generatedApa])}
                    className="px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Listeye Ekle
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(generatedApa);
                      setNotice('APA 7 kaynak künyesi kopyalandı.');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Kopyala
                  </button>
                </div>
              </div>
              {apaList.length > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">Kaynakça Listem ({apaList.length})</span>
                    <button
                      type="button"
                      onClick={() =>
                        exportToDocx('APA 7 Kaynakça', workTitle, [{ heading: 'Kaynaklar', body: [...apaList].sort().join('\n') }], 'apa7-kaynakca.docx')
                      }
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 cursor-pointer"
                    >
                      Word İndir
                    </button>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {[...apaList].sort().map((item, i) => (
                      <li key={i} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTool === 'journal' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Dijital Proje Günlüğü</h2>
                <button
                  type="button"
                  onClick={() =>
                    exportToDocx(
                      'Dijital Proje Günlüğü',
                      workTitle,
                      journalEntries.map((j) => ({ heading: j.date, body: `Yapılanlar: ${j.summary}\nSonraki Adım: ${j.nextStep}` })),
                      'proje-gunlugu.docx',
                    )
                  }
                  className="text-xs font-semibold text-blue-700 dark:text-blue-400 cursor-pointer"
                >
                  Word İndir
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <textarea
                  rows={3}
                  value={journalDraft.summary}
                  onChange={(e) => setJournalDraft((p) => ({ ...p, summary: e.target.value }))}
                  placeholder="Bugün projede hangi deney, gözlem veya tasarımı yaptın?"
                  className="p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                />
                <textarea
                  rows={3}
                  value={journalDraft.nextStep}
                  onChange={(e) => setJournalDraft((p) => ({ ...p, nextStep: e.target.value }))}
                  placeholder="Bir sonraki toplantı veya deney adımı nedir?"
                  className="p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!journalDraft.summary.trim()) return;
                  setJournalEntries((prev) => [
                    { date: new Date().toISOString().slice(0, 10), summary: journalDraft.summary.trim(), nextStep: journalDraft.nextStep.trim() },
                    ...prev,
                  ]);
                  setJournalDraft({ summary: '', nextStep: '' });
                }}
                className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Günlük Kaydı Ekle
              </button>
              <div className="space-y-2.5">
                {journalEntries.map((j, i) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 text-sm">
                    <div className="font-mono-tabular text-xs font-semibold text-blue-700 dark:text-blue-400">{j.date}</div>
                    <p className="text-slate-800 dark:text-slate-200">{j.summary}</p>
                    {j.nextStep && <p className="text-xs text-slate-500">Sonraki Adım: {j.nextStep}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTool === 'poster' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Proje Posteri Tasarım Aracı (PNG)</h2>
                <button
                  type="button"
                  onClick={() => exportPosterPng(poster, 'projelab-poster.png')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Yüksek Çözünürlüklü PNG İndir
                </button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3 text-xs">
                  <input
                    type="text"
                    value={poster.title}
                    onChange={(e) => setPoster((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Poster Başlığı"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={poster.subtitle}
                    onChange={(e) => setPoster((p) => ({ ...p, subtitle: e.target.value }))}
                    placeholder="Alt Başlık / Yarışma"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Tema Rengi:</span>
                    {['#1D4ED8', '#0F766E', '#6D28D9', '#C2410C', '#0F172A'].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setPoster((p) => ({ ...p, themeColor: hex }))}
                        className="w-6 h-6 rounded-full border-2 border-white shadow cursor-pointer"
                        style={{ backgroundColor: hex }}
                        aria-label={hex}
                      />
                    ))}
                  </div>
                  {(
                    [
                      ['problem', '1. Problem ve Amaç'],
                      ['method', '2. Yöntem / Tasarım'],
                      ['findings', '3. Bulgular ve Veriler'],
                      ['conclusion', '4. Sonuç ve Öneriler'],
                    ] as const
                  ).map(([k, label]) => (
                    <label key={k} className="block space-y-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{label}</span>
                      <textarea
                        rows={2}
                        value={poster[k]}
                        onChange={(e) => setPoster((p) => ({ ...p, [k]: e.target.value }))}
                        className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </label>
                  ))}
                </div>

                {/* Live Poster Preview */}
                <div className="border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 text-slate-900 shadow-sm">
                  <div className="p-5 text-white" style={{ backgroundColor: poster.themeColor }}>
                    <div className="font-display font-extrabold text-lg leading-tight">{poster.title}</div>
                    <div className="text-xs opacity-90 mt-1">{poster.subtitle}</div>
                  </div>
                  <div className="p-4 grid grid-cols-2 gap-3 text-[11px]">
                    {[
                      ['1. Problem ve Amaç', poster.problem],
                      ['2. Yöntem / Tasarım', poster.method],
                      ['3. Bulgular ve Veriler', poster.findings],
                      ['4. Sonuç ve Öneriler', poster.conclusion],
                    ].map(([h, b]) => (
                      <div key={h} className="bg-white p-3 rounded-lg border border-slate-200 space-y-1">
                        <div className="font-bold" style={{ color: poster.themeColor }}>{h}</div>
                        <p className="text-slate-700 leading-relaxed">{b}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTool === 'slides' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Sunum Hazırlama Aracı (PowerPoint .pptx)</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSlides((prev) => [...prev, { title: `${prev.length + 1}. Yeni Slayt`, bullets: 'Ana madde 1\nAna madde 2' }])}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    + Slayt Ekle
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await exportToPptx(
                          workTitle || 'ProjeLab Sunumu',
                          'ProjeLab – Fikirden Geleceğe',
                          slides.map((s) => ({
                            title: s.title,
                            bullets: s.bullets.split('\n').map((b) => b.trim()).filter(Boolean),
                          })),
                          'projelab-sunum.pptx',
                        );
                      } catch (err) {
                        setNotice(err instanceof Error ? err.message : 'Sunum indirilemedi.');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    PPTX İndir
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                {slides.map((s, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={s.title}
                        onChange={(e) => setSlides((prev) => prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))}
                        className="flex-1 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-semibold text-sm text-slate-900 dark:text-white"
                      />
                      <button type="button" onClick={() => setSlides((prev) => prev.filter((_, i) => i !== idx))} className="text-slate-400 hover:text-rose-600 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={s.bullets}
                      onChange={(e) => setSlides((prev) => prev.map((x, i) => (i === idx ? { ...x, bullets: e.target.value } : x)))}
                      placeholder="Her satıra bir slayt maddesi yazın"
                      className="w-full p-2.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTool === 'code_sandbox' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    Güvenli Algoritma ve JavaScript Kod Deneme Alanı
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Sonuçları ekrana basmak için <code className="font-mono-tabular">yazdir(...)</code> fonksiyonunu kullanabilirsin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={runSandboxedCode}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Kodu Çalıştır
                </button>
              </div>
              <textarea
                rows={12}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                className="w-full p-4 rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs leading-relaxed border border-slate-800"
              />
              {codeError && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                  {codeError}
                </div>
              )}
              <div className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs space-y-1 min-h-[96px]">
                <div className="text-slate-400 text-[11px] pb-1 border-b border-slate-800">Çıktı Konsolu</div>
                {codeOutput.length === 0 ? (
                  <div className="text-slate-500">Çıktıyı görmek için “Kodu Çalıştır” butonuna tıkla.</div>
                ) : (
                  codeOutput.map((line, i) => <div key={i}>{line}</div>)
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
