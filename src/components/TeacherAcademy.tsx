import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Languages,
  Layers,
  Plus,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ERASMUS_GLOSSARY,
  ERASMUS_OFFICIAL_RESOURCES,
  ERASMUS_PRIORITIES,
  ERASMUS_SAMPLE_PROJECTS,
  KA122_MOBILITY_TYPES,
  KA122_STAGES,
  KA210_STAGES,
  type ErasmusStage,
} from '../data/erasmus.ts';
import {
  COLLABORATION_TYPES,
  ETWINNING_BEGINNER_MODULES,
  ETWINNING_QUALITY_CRITERIA,
  ETWINNING_THEMES,
  ETWINNING_WIZARD_STAGES,
  MAARIF_SKILLS,
  WEB2_TOOLS_LIBRARY,
} from '../data/etwinning.ts';
import { apiFetch } from '../lib/api.ts';
import {
  exportToDocx,
  exportToExcel,
  exportToPdf,
  parseSpreadsheetFile,
} from '../lib/exporters.ts';
import type {
  PageId,
  ProgramCallRecord,
  ProjectRecord,
  UserProfile,
} from '../types/app.ts';

interface TeacherAcademyProps {
  user: UserProfile | null;
  projects: ProjectRecord[];
  calls: ProgramCallRecord[];
  onProjectsChanged: () => Promise<void>;
  onOpenStudentProject: (projectId: number) => void;
  onNavigate: (page: PageId) => void;
  onOpenAuth: (tab?: 'student' | 'teacher' | 'admin') => void;
}

type MainSection = 'overview' | 'erasmus' | 'etwinning' | 'counseling' | 'institution';
type ErasmusSubTab =
  | 'decision'
  | 'ka122'
  | 'ka210'
  | 'editor'
  | 'needs'
  | 'evaluator'
  | 'partners'
  | 'resources';
type ETwinningSubTab =
  | 'guide'
  | 'wizard'
  | 'planner'
  | 'maarif'
  | 'web2'
  | 'quality';

interface PartnerListingRow {
  id: number;
  programType: string;
  institutionName: string;
  country: string;
  educationLevel: string;
  topics: string[];
  description: string;
  experienceLevel: string;
  isSample: boolean;
}

interface InstitutionOverviewData {
  institutionName: string | null;
  projects: ProjectRecord[];
  advisors: UserProfile[];
  studentCount?: number;
}

interface Ka210Activity {
  id: string;
  title: string;
  location: string;
  period: string;
  lead: string;
  participants: number;
  budget: number;
  output: string;
}

interface MonthlyPlanItem {
  id: string;
  month: string;
  activity: string;
  collabType: string;
  tool: string;
  responsible: string;
  output: string;
}

interface RubricEntry {
  id: string;
  studentAlias: string;
  projectTitle: string;
  problem: number;
  method: number;
  originality: number;
  data: number;
  ethics: number;
  presentation: number;
  note: string;
}

const DECISION_QUESTIONS = [
  { id: 'q1', text: 'Öncelikli hedefiniz öğretmen ve/veya öğrencilerin yurt dışında kurs, işbaşı gözlem veya öğrenme hareketliliği yapması mı?', favors: 'ka122' as const },
  { id: 'q2', text: 'En az 2 farklı program ülkesinden ortakla birlikte açık erişimli rehber, e-kitap, müfredat modülü veya ortak ürün geliştirmek istiyor musunuz?', favors: 'ka210' as const },
  { id: 'q3', text: 'Kurumunuzda ilk kez Erasmus+ başvurusu yapıyorsunuz ve tek kurum olarak kendi personel/öğrenci gelişim planınızı yürütmek istiyor musunuz?', favors: 'ka122' as const },
  { id: 'q4', text: 'Götürü hibe (30.000 € veya 60.000 €) modeliyle faaliyet bazlı uluslararası iş birliği bütçesi yönetmek istiyor musunuz?', favors: 'ka210' as const },
  { id: 'q5', text: 'Yurt dışından bir eğitim uzmanını okulunuza davet etmek veya personel adayına ev sahipliği yapmak planlarınız arasında mı?', favors: 'ka122' as const },
  { id: 'q6', text: 'Ortak kurumlarla 12–24 ay boyunca ortak yerel ve uluslararası etkinlikler yürütüp Avrupa düzeyinde ortak çıktılar yayımlamak istiyor musunuz?', favors: 'ka210' as const },
  { id: 'q7', text: 'Okulunuzun mevcut Erasmus+ akreditasyonu yok ve 6–18 aylık kısa dönemli hareketlilikle kurumsal kapasiteyi başlatmak istiyor musunuz?', favors: 'ka122' as const },
  { id: 'q8', text: 'Farklı ülkelerdeki ortak okulların ortak bir eğitim sorununu karşılıklı uzmanlık paylaşımıyla çözmesi projenizin merkezinde mi?', favors: 'ka210' as const },
  { id: 'q9', text: 'Bireysel veya grup öğrenci hareketliliği ve yapılandırılmış öğretmen kursları projenizin ana faaliyetleri mi?', favors: 'ka122' as const },
  { id: 'q10', text: 'Her ortağın farklı bir iş paketine liderlik ettiği dengeli uluslararası ortaklık yapısı kurmak istiyor musunuz?', favors: 'ka210' as const },
];

const RESEARCH_METHODS_GUIDE = [
  {
    name: 'Nicel Deneysel Araştırma',
    purpose: 'Bağımsız değişkenin bağımlı değişken üzerindeki neden-sonuç etkisini kontrol grubuyla ölçmek.',
    tools: 'Ön test–son test, sensör ölçümleri, kontrollü laboratuvar düzeneği, istatistiksel analiz.',
    suitability: 'TÜBİTAK 2204-A/B Fen Bilimleri, Biyoloji, Fizik, Kimya ve Mühendislik testleri.',
  },
  {
    name: 'Nicel Tarama (Betimsel) Araştırma',
    purpose: 'Belirli bir grubun tutum, bilgi düzeyi veya alışkanlıklarını geçerli ve güvenilir ölçeklerle belirlemek.',
    tools: 'İzinli anket/ölçek, örnekleme planı, ortalama/standart sapma/frekans grafikleri.',
    suitability: 'TÜBİTAK Değerler Eğitimi, Sosyoloji, Psikoloji, Eğitim ve Erasmus+ İhtiyaç Analizi.',
  },
  {
    name: 'Nitel Araştırma (Durum Çalışması / Görüşme)',
    purpose: 'Bir olguyu derinlemesine anlamak, öğrenci/öğretmen deneyimlerini tematik olarak analiz etmek.',
    tools: 'Yarı yapılandırılmış görüşme formu, gözlem günlüğü, içerik ve tema analizi.',
    suitability: 'Tarih, Türk Dili ve Edebiyatı, Sosyoloji, Kapsayıcı Eğitim ve eTwinning yansıtmaları.',
  },
  {
    name: 'Mühendislik Tasarım ve Prototipleme',
    purpose: 'Gerçek bir soruna ölçülebilir performans kriterlerini sağlayan çalışan prototip/yazılım üretmek.',
    tools: 'Gereksinim tablosu, karar matrisi, CAD/devre şeması, iteratif test ve doğrulama kayıtları.',
    suitability: 'TEKNOFEST tüm kategoriler ve TÜBİTAK Teknolojik Tasarım / Yazılım projeleri.',
  },
];

const SIX_PROGRAMS = [
  { key: 'tubitak_2204a', title: 'TÜBİTAK 2204-A', subtitle: 'Lise Araştırma Projeleri', focus: 'Akademik araştırma, özgün bilimsel yöntem ve danışmanlık.' },
  { key: 'tubitak_2204b', title: 'TÜBİTAK 2204-B', subtitle: 'Ortaokul Araştırma Projeleri', focus: 'Bilimsel merak, kontrollü deney ve yapılandırılmış rapor.' },
  { key: 'teknofest', title: 'TEKNOFEST', subtitle: 'Teknoloji ve Mühendislik Yarışmaları', focus: 'Takım yönetimi, ÖTR/KTR tasarımı, prototip ve test doğrulama.' },
  { key: 'erasmus_ka122', title: 'Erasmus+ KA122-SCH', subtitle: 'Okul Eğitimi Kısa Dönemli Hareketlilik', focus: '30 aşamalı rehber, 9 hareketlilik türü ve birim maliyet bütçesi.' },
  { key: 'erasmus_ka210', title: 'Erasmus+ KA210-SCH', subtitle: 'Küçük Ölçekli Ortaklıklar', focus: '32 aşamalı rehber, 30.000 €/60.000 € götürü hibe ve ortak çıktı.' },
  { key: 'etwinning', title: 'eTwinning', subtitle: 'Avrupa Okul İş Birliği ve Kalite Etiketi', focus: '25 aşamalı rehber, aylık planlayıcı, Maarif Modeli ve TwinSpace.' },
];

export function TeacherAcademy({
  user,
  projects,
  calls,
  onProjectsChanged,
  onOpenStudentProject,
  onNavigate,
  onOpenAuth,
}: TeacherAcademyProps) {
  const isEducator = Boolean(user && ['teacher', 'institution_admin', 'admin'].includes(user.role));

  const [section, setSection] = useState<MainSection>('overview');
  const [lang, setLang] = useState<'tr' | 'en'>('tr');
  const [erasmusTab, setErasmusTab] = useState<ErasmusSubTab>('decision');
  const [etwinningTab, setEtwinningTab] = useState<ETwinningSubTab>('guide');
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Quick create project modal-less inline state
  const [newTitle, setNewTitle] = useState('');
  const [newProgram, setNewProgram] = useState('erasmus_ka122');
  const [newAcronym, setNewAcronym] = useState('');

  // Selected Erasmus / eTwinning active project IDs
  const ka122Projects = useMemo(() => projects.filter((p) => p.programType === 'erasmus_ka122'), [projects]);
  const ka210Projects = useMemo(() => projects.filter((p) => p.programType === 'erasmus_ka210'), [projects]);
  const etwinningProjects = useMemo(() => projects.filter((p) => p.programType === 'etwinning'), [projects]);
  const studentTrackedProjects = useMemo(
    () => projects.filter((p) => ['tubitak_2204a', 'tubitak_2204b', 'teknofest'].includes(p.programType)),
    [projects],
  );

  const [activeKa122Id, setActiveKa122Id] = useState<number | null>(null);
  const [activeKa210Id, setActiveKa210Id] = useState<number | null>(null);
  const [activeEtwId, setActiveEtwId] = useState<number | null>(null);

  useEffect(() => {
    if (!activeKa122Id && ka122Projects[0]) setActiveKa122Id(ka122Projects[0].id);
    if (!activeKa210Id && ka210Projects[0]) setActiveKa210Id(ka210Projects[0].id);
    if (!activeEtwId && etwinningProjects[0]) setActiveEtwId(etwinningProjects[0].id);
  }, [ka122Projects, ka210Projects, etwinningProjects, activeKa122Id, activeKa210Id, activeEtwId]);

  const activeKa122 = ka122Projects.find((p) => p.id === activeKa122Id) ?? ka122Projects[0] ?? null;
  const activeKa210 = ka210Projects.find((p) => p.id === activeKa210Id) ?? ka210Projects[0] ?? null;
  const activeEtw = etwinningProjects.find((p) => p.id === activeEtwId) ?? etwinningProjects[0] ?? null;

  // Decision Support Wizard state
  const [decisionAnswers, setDecisionAnswers] = useState<Record<string, 'yes' | 'no'>>({});

  // KA122 Stage & Budget Calculator state
  const [ka122StageIdx, setKa122StageIdx] = useState(0);
  const [ka122Draft, setKa122Draft] = useState('');
  const [selectedMobilityId, setSelectedMobilityId] = useState(KA122_MOBILITY_TYPES[0].id);
  const [budgetCountryGroup, setBudgetCountryGroup] = useState<'group1' | 'group2' | 'group3'>('group2');
  const [budgetDistanceBand, setBudgetDistanceBand] = useState<'100-499' | '500-1999' | '2000-2999'>('500-1999');
  const [budgetParticipants, setBudgetParticipants] = useState(6);
  const [budgetDays, setBudgetDays] = useState(5);
  const [budgetGreenTravel, setBudgetGreenTravel] = useState(false);
  const [budgetIncludeCourse, setBudgetIncludeCourse] = useState(true);
  const [budgetInclusionCount, setBudgetInclusionCount] = useState(0);

  // KA210 Stage & Lump Sum Activity Planner state
  const [ka210StageIdx, setKa210StageIdx] = useState(0);
  const [ka210Draft, setKa210Draft] = useState('');
  const [lumpSumTarget, setLumpSumTarget] = useState<30000 | 60000>(30000);
  const [ka210Activities, setKa210Activities] = useState<Ka210Activity[]>([
    { id: 'a1', title: 'A1: Proje Yönetimi ve Çevrim İçi Koordinasyon', location: 'Çevrim İçi / Ortak Kurumlar', period: 'Ay 1–12', lead: 'Koordinatör Okul', participants: 12, budget: 6000, output: 'Yönetim ve kalite planı' },
    { id: 'a2', title: 'A2: Ortak İhtiyaç Analizi ve Eğitim Modülü Tasarımı', location: 'Tüm Ortak Okullar', period: 'Ay 2–7', lead: 'Ortak 1', participants: 40, budget: 12000, output: 'Çok dilli uygulama rehberi' },
    { id: 'a3', title: 'A3: Uluslararası Karma Çalıştay ve Pilot Uygulama', location: 'Ev Sahibi Ortak', period: 'Ay 8–10', lead: 'Ortak 2', participants: 24, budget: 8000, output: 'Pilot değerlendirme raporu' },
    { id: 'a4', title: 'A4: Yaygınlaştırma ve Açık Erişim Paylaşımı', location: 'Yerel & ESEP', period: 'Ay 11–12', lead: 'Koordinatör Okul', participants: 100, budget: 4000, output: 'Açık eğitim kaynağı ve konferans' },
  ]);

  // Smart Bilingual Application Form Editor state
  const [editorProgram, setEditorProgram] = useState<'ka122' | 'ka210'>('ka122');
  const [editorFieldIdx, setEditorFieldIdx] = useState(5);
  const [editorTrText, setEditorTrText] = useState('');
  const [editorEnText, setEditorEnText] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [aiSuggestionTarget, setAiSuggestionTarget] = useState<'tr' | 'en'>('tr');
  const [editorHistory, setEditorHistory] = useState<Array<{ time: string; label: string; tr: string; en: string }>>([]);

  // Needs Analysis + Logical Framework state
  const [surveyRows, setSurveyRows] = useState<Array<{ label: string; score: number }>>([
    { label: 'Dijital Pedagoji', score: 42 },
    { label: 'Yabancı Dil Pratiği', score: 56 },
    { label: 'Kapsayıcı Sınıf', score: 38 },
    { label: 'Yeşil Okul Uygulaması', score: 48 },
  ]);
  const [surveyFileNote, setSurveyFileNote] = useState<string>('Örnek dağılım gösteriliyor; kendi kurum anket Excel/CSV dosyanızı yükleyerek gerçek grafiğinizi oluşturabilirsiniz.');
  const [logFrame, setLogFrame] = useState({
    need: 'Öğretmenlerin dijital ölçme ve kapsayıcı ders tasarımı alanındaki uygulama eksikliği',
    objective: '12 ay içinde en az 10 öğretmenin yenilikçi dijital pedagoji araçlarını derslere entegre etmesi',
    activity: 'İşbaşı gözlem hareketliliği, kurum içi paylaşım çalıştayları ve pilot dersler',
    indicator: 'Hazırlanan açık ders planı sayısı (>=15) ve ön/son yeterlilik anket artışı',
    verification: 'Öğrenme anlaşmaları, ders planı arşivi, zümre tutanakları ve anket analizi',
    sustainability: 'Ders modüllerinin okul dijital kütüphanesinde ve eTwinning ortaklıklarında 3 yıl kullanımı',
  });

  // Virtual Evaluator state
  const [evalMode, setEvalMode] = useState<'erasmus_ka122' | 'erasmus_ka210' | 'etwinning_ql'>('erasmus_ka122');
  const [evalInput, setEvalInput] = useState('');
  const [evalOutput, setEvalOutput] = useState<string | null>(null);

  // Partner Finder state
  const [partners, setPartners] = useState<PartnerListingRow[]>([]);
  const [partnerCountryFilter, setPartnerCountryFilter] = useState('Tümü');
  const [partnerProgramFilter, setPartnerProgramFilter] = useState('Tümü');
  const [newPartner, setNewPartner] = useState({
    programType: 'erasmus_ka210',
    institutionName: user?.institutionName ?? '',
    country: user?.country ?? 'Türkiye',
    educationLevel: user?.educationLevel ?? 'Ortaokul',
    topics: 'Dijital Dönüşüm, Yeşil Okullar',
    experienceLevel: 'Deneyimli',
    description: '',
  });
  const [inviteLetterLang, setInviteLetterLang] = useState<'tr' | 'en'>('en');

  // eTwinning state
  const [etwStageIdx, setEtwStageIdx] = useState(0);
  const [etwDraft, setEtwDraft] = useState('');
  const [monthlyPlan, setMonthlyPlan] = useState<MonthlyPlanItem[]>([
    { id: 'm1', month: 'Ekim', activity: 'Ortak öğretmen tanışma, veli izinleri ve e-güvenlik sözleşmesi', collabType: 'Çevrim içi öğrenci toplantıları', tool: 'Padlet', responsible: 'Tüm Ortaklar', output: 'E-güvenlik panosu' },
    { id: 'm2', month: 'Kasım', activity: 'Proje logosu ve afiş seçimi, uluslararası karma takımların kurulması', collabType: 'Uluslararası karma öğrenci takımları', tool: 'Canva for Education', responsible: 'Kurucu Ortaklar', output: 'Ortak proje kimliği' },
    { id: 'm3', month: 'Aralık', activity: 'Karma takımlarla tematik araştırma ve veri paylaşımı', collabType: 'Ortak anket ve veri analizi', tool: 'Mentimeter', responsible: 'Karma Takımlar', output: 'Karşılaştırmalı veri raporu' },
    { id: 'm4', month: 'Ocak', activity: 'Ortak dijital kitap / dergi bölümlerinin eş zamanlı yazımı', collabType: 'Ortak dijital kitap', tool: 'Book Creator', responsible: 'Tüm Ortaklar', output: 'Çok dilli ortak e-kitap' },
    { id: 'm5', month: 'Şubat', activity: 'Kapanış değerlendirmesi, sanal sergi ve yaygınlaştırma', collabType: 'Ortak sanat çalışması', tool: 'Artsteps', responsible: 'Tüm Ortaklar', output: '3B sanal sergi ve rapor' },
  ]);
  const [selectedMaarifSkills, setSelectedMaarifSkills] = useState<string[]>(['Dijital okuryazarlık', 'Problem çözme', 'İş birliği']);
  const [maarifSubject, setMaarifSubject] = useState('Fen Bilimleri / Bilişim Teknolojileri');
  const [maarifGrade, setMaarifGrade] = useState('6. Sınıf');
  const [web2CategoryFilter, setWeb2CategoryFilter] = useState('Tümü');
  const [qlChecklist, setQlChecklist] = useState<Record<string, boolean>>({});

  // Counseling & TEKNOFEST Engineering Workshop & Rubric Tracker state
  const [engData, setEngData] = useState({
    requirements: '1) 5V düşük gerilimle güvenli çalışma\n2) Nem eşiğinde 2 saniye içinde uyarı üretme\n3) Düşük maliyetli sensör modülü (< 600 TL)',
    decisionMatrix: 'Seçenek A (Arduino + Nem Sensörü): Maliyet 9/10, Kullanılabilirlik 9/10\nSeçenek B (ESP32 + Wi-Fi): Maliyet 7/10, Uzaktan İzleme 10/10',
    bom: 'ESP32 Geliştirme Kartı (1 adet), Kapasitif Toprak Nem Sensörü (2 adet), 5V Röle, Breadboard, Jumper Kablo',
    tests: 'Test 1: Kuru toprakta sensör okuma tutarlılığı (5 tekrar)\nTest 2: Islak toprakta eşik tetikleme gecikmesi',
    bugs: 'Hata #1: Sensör kablosu gevşemesi -> Çözüm: Lehimli soket ve öğretmen kontrolü.',
  });
  const [rubricEntries, setRubricEntries] = useState<RubricEntry[]>([
    { id: 'r1', studentAlias: 'Takım Yıldız (Örnek)', projectTitle: 'Akıllı Okul Bahçesi', problem: 4, method: 4, originality: 5, data: 3, ethics: 5, presentation: 4, note: 'Veri tekrar sayısı artırılmalı.' },
    { id: 'r2', studentAlias: 'Deniz_07 (Örnek)', projectTitle: 'Atık Yağ Farkındalık', problem: 5, method: 4, originality: 4, data: 4, ethics: 5, presentation: 4, note: 'Kaynakça APA 7 formatında güçlü.' },
  ]);
  const [newRubric, setNewRubric] = useState({
    studentAlias: '',
    projectTitle: '',
    problem: 4,
    method: 4,
    originality: 4,
    data: 4,
    ethics: 5,
    presentation: 4,
    note: '',
  });

  // Institution overview state
  const [institutionData, setInstitutionData] = useState<InstitutionOverviewData | null>(null);

  // Sync drafts when active projects or stage index change
  useEffect(() => {
    const stage = KA122_STAGES[ka122StageIdx];
    if (stage && activeKa122) {
      setKa122Draft(activeKa122.stageData?.[stage.key]?.content ?? '');
    } else {
      setKa122Draft('');
    }
  }, [activeKa122, ka122StageIdx]);

  useEffect(() => {
    const stage = KA210_STAGES[ka210StageIdx];
    if (stage && activeKa210) {
      setKa210Draft(activeKa210.stageData?.[stage.key]?.content ?? '');
    } else {
      setKa210Draft('');
    }
  }, [activeKa210, ka210StageIdx]);

  useEffect(() => {
    const stage = ETWINNING_WIZARD_STAGES[etwStageIdx];
    if (stage && activeEtw) {
      setEtwDraft(activeEtw.stageData?.[stage.key]?.content ?? '');
    } else {
      setEtwDraft('');
    }
  }, [activeEtw, etwStageIdx]);

  // Load partners when opening partners tab
  useEffect(() => {
    if (section === 'erasmus' && erasmusTab === 'partners') {
      apiFetch<{ partners: PartnerListingRow[] }>('/api/partners')
        .then((res) => setPartners(res.partners))
        .catch(() => {});
    }
  }, [section, erasmusTab]);

  // Load institution overview
  useEffect(() => {
    if (section === 'institution' && isEducator) {
      apiFetch<InstitutionOverviewData>('/api/institution/overview', { requireToken: true })
        .then((data) => setInstitutionData(data))
        .catch(() => {});
    }
  }, [section, isEducator]);

  const ka122Call = calls.find((c) => c.programKey === 'erasmus_ka122');

  // Dynamic DB-config-driven KA122 Budget Calculation
  const ka122Budget = useMemo(() => {
    const cfg = (ka122Call?.budgetConfig ?? {}) as {
      individualSupport?: Record<string, number>;
      travelStandard?: Record<string, number>;
      travelGreen?: Record<string, number>;
      courseFeePerDay?: number;
      courseFeeMaxDays?: number;
      orgSupportPerParticipant?: number;
      inclusionSupportPerParticipant?: number;
    };
    const dailyRate = cfg.individualSupport?.[budgetCountryGroup] ?? (budgetCountryGroup === 'group1' ? 180 : budgetCountryGroup === 'group2' ? 160 : 140);
    const travelTable = budgetGreenTravel
      ? cfg.travelGreen ?? { '100-499': 285, '500-1999': 417, '2000-2999': 535 }
      : cfg.travelStandard ?? { '100-499': 211, '500-1999': 309, '2000-2999': 395 };
    const travelPerPerson = travelTable[budgetDistanceBand] ?? 309;
    const courseRate = cfg.courseFeePerDay ?? 80;
    const courseDays = budgetIncludeCourse ? Math.min(budgetDays, cfg.courseFeeMaxDays ?? 10) : 0;
    const orgRate = cfg.orgSupportPerParticipant ?? 100;
    const inclusionRate = cfg.inclusionSupportPerParticipant ?? 125;

    const travelTotal = travelPerPerson * budgetParticipants;
    const individualTotal = dailyRate * (budgetDays + 2) * budgetParticipants;
    const courseTotal = courseRate * courseDays * budgetParticipants;
    const orgTotal = orgRate * budgetParticipants;
    const inclusionTotal = inclusionRate * budgetInclusionCount;
    const grandTotal = travelTotal + individualTotal + courseTotal + orgTotal + inclusionTotal;

    return {
      dailyRate,
      travelPerPerson,
      travelTotal,
      individualTotal,
      courseTotal,
      orgTotal,
      inclusionTotal,
      grandTotal,
    };
  }, [ka122Call, budgetCountryGroup, budgetDistanceBand, budgetParticipants, budgetDays, budgetGreenTravel, budgetIncludeCourse, budgetInclusionCount]);

  // Decision Support Result
  const decisionSummary = useMemo(() => {
    let ka122Score = 0;
    let ka210Score = 0;
    for (const q of DECISION_QUESTIONS) {
      if (decisionAnswers[q.id] === 'yes') {
        if (q.favors === 'ka122') ka122Score += 1;
        else ka210Score += 1;
      }
    }
    const answered = Object.keys(decisionAnswers).length;
    return { ka122Score, ka210Score, answered };
  }, [decisionAnswers]);

  const ka210BudgetSum = useMemo(
    () => ka210Activities.reduce((sum, a) => sum + (Number(a.budget) || 0), 0),
    [ka210Activities],
  );

  const handleCreateProject = async () => {
    if (!isEducator) {
      onOpenAuth('teacher');
      return;
    }
    if (!newTitle.trim()) {
      setNotice('Lütfen proje başlığını girin.');
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const res = await apiFetch<{ project: ProjectRecord }>('/api/projects', {
        method: 'POST',
        requireToken: true,
        body: JSON.stringify({
          programType: newProgram,
          workspaceScope: 'teacher',
          title: newTitle.trim(),
          acronym: newAcronym.trim() || undefined,
          callYear: '2026',
          category: SIX_PROGRAMS.find((p) => p.key === newProgram)?.title ?? newProgram,
          projectKind: newProgram.startsWith('erasmus') ? 'Uluslararası' : 'Araştırma',
        }),
      });
      await onProjectsChanged();
      setNewTitle('');
      setNewAcronym('');
      if (newProgram === 'erasmus_ka122') {
        setActiveKa122Id(res.project.id);
        setSection('erasmus');
        setErasmusTab('ka122');
      } else if (newProgram === 'erasmus_ka210') {
        setActiveKa210Id(res.project.id);
        setSection('erasmus');
        setErasmusTab('ka210');
      } else if (newProgram === 'etwinning') {
        setActiveEtwId(res.project.id);
        setSection('etwinning');
        setEtwinningTab('wizard');
      } else {
        onOpenStudentProject(res.project.id);
      }
      setNotice(`"${res.project.title}" çalışma alanı oluşturuldu.`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Proje oluşturulamadı.');
    } finally {
      setBusy(false);
    }
  };

  const saveStageToProject = async (project: ProjectRecord | null, stageKey: string, content: string, totalStages: number) => {
    if (!project) {
      setNotice('Önce bu program için bir proje oluşturun veya seçin.');
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const nextStageData = {
        ...(project.stageData ?? {}),
        [stageKey]: {
          content,
          status: content.trim().length > 15 ? 'tamamlandi' : 'devam_ediyor',
          checklist: project.stageData?.[stageKey]?.checklist ?? [],
          updatedAt: new Date().toISOString(),
        },
      };
      const doneCount = Object.values(nextStageData).filter((s) => (s.content ?? '').trim().length > 15).length;
      const progress = Math.min(100, Math.round((doneCount / totalStages) * 100));
      await apiFetch(`/api/projects/${project.id}`, {
        method: 'PATCH',
        requireToken: true,
        body: JSON.stringify({ stageData: nextStageData, progress }),
      });
      await onProjectsChanged();
      setNotice('Aşama içeriği veritabanına kaydedildi.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Kaydedilemedi.');
    } finally {
      setBusy(false);
    }
  };

  const handleFormAssist = async (action: 'improve' | 'translate_en' | 'translate_tr' | 'shorten' | 'grammar' | 'check_consistency') => {
    const stages = editorProgram === 'ka122' ? KA122_STAGES : KA210_STAGES;
    const field: ErasmusStage = stages[editorFieldIdx] ?? stages[0];
    const sourceText = action === 'translate_tr' ? editorEnText : editorTrText || editorEnText;
    if (!sourceText.trim()) {
      setNotice('Önce editörde düzenlenecek metni girin.');
      return;
    }
    setBusy(true);
    setNotice(null);
    setAiSuggestion(null);
    try {
      const res = await apiFetch<{ suggestion: string }>('/api/ai/form-assist', {
        method: 'POST',
        body: JSON.stringify({
          action,
          text: sourceText,
          charLimit: field.charLimit,
          fieldTitle: `${field.titleTr} (${field.titleEn})`,
        }),
      });
      setAiSuggestion(res.suggestion);
      setAiSuggestionTarget(action === 'translate_en' ? 'en' : 'tr');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Yapay zekâ önerisi alınamadı.');
    } finally {
      setBusy(false);
    }
  };

  const applyAiSuggestion = () => {
    if (!aiSuggestion) return;
    setEditorHistory((prev) => [
      {
        time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        label: 'Öneri uygulanmadan önceki sürüm',
        tr: editorTrText,
        en: editorEnText,
      },
      ...prev.slice(0, 7),
    ]);
    if (aiSuggestionTarget === 'en') setEditorEnText(aiSuggestion);
    else setEditorTrText(aiSuggestion);
    setAiSuggestion(null);
    setNotice('Öneri uygulandı; önceki sürüm geçmişe kaydedildi.');
  };

  const handleSurveyUpload = async (file: File) => {
    try {
      const rows = await parseSpreadsheetFile(file);
      if (!rows.length) {
        setNotice('Yüklenen tabloda geçerli satır bulunamadı.');
        return;
      }
      const keys = Object.keys(rows[0]);
      const labelKey = keys[0];
      const numericKey = keys.find((k) => k !== labelKey && !Number.isNaN(Number(rows[0][k]))) ?? keys[1];
      const parsed = rows
        .slice(0, 12)
        .map((r, idx) => ({
          label: String(r[labelKey] ?? `Madde ${idx + 1}`).slice(0, 24),
          score: Number(r[numericKey]) || 0,
        }));
      setSurveyRows(parsed);
      setSurveyFileNote(`"${file.name}" dosyasından ${rows.length} satır analiz edildi (ilk ${parsed.length} kategori grafikte gösteriliyor).`);
    } catch {
      setNotice('Excel veya CSV dosyası okunamadı. İlk sütun kategori adı, ikinci sütun sayısal değer olmalıdır.');
    }
  };

  const handleRunVirtualEvaluator = async () => {
    if (!evalInput.trim()) {
      setNotice('Değerlendirme için proje özetinizi veya başvuru taslağınızı girin.');
      return;
    }
    setBusy(true);
    setEvalOutput(null);
    setNotice(null);
    try {
      const res = await apiFetch<{ evaluation: string }>('/api/ai/evaluate', {
        method: 'POST',
        body: JSON.stringify({
          evalMode,
          title:
            evalMode === 'erasmus_ka122'
              ? activeKa122?.title ?? 'Erasmus+ KA122-SCH Taslağı'
              : evalMode === 'erasmus_ka210'
                ? activeKa210?.title ?? 'Erasmus+ KA210-SCH Taslağı'
                : activeEtw?.title ?? 'eTwinning Proje Taslağı',
          program: evalMode,
          content: evalInput,
        }),
      });
      setEvalOutput(res.evaluation);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Sanal değerlendirme çalıştırılamadı.');
    } finally {
      setBusy(false);
    }
  };

  const handlePublishPartner = async () => {
    if (!isEducator) {
      onOpenAuth('teacher');
      return;
    }
    if (!newPartner.institutionName.trim() || !newPartner.description.trim()) {
      setNotice('Kurum adı ve ortaklık açıklaması zorunludur.');
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const res = await apiFetch<{ partner: PartnerListingRow }>('/api/partners', {
        method: 'POST',
        requireToken: true,
        body: JSON.stringify({
          ...newPartner,
          topics: newPartner.topics.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      });
      setPartners((prev) => [res.partner, ...prev]);
      setNewPartner((p) => ({ ...p, description: '' }));
      setNotice('Ortak arama ilanınız yayımlandı.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'İlan yayımlanamadı.');
    } finally {
      setBusy(false);
    }
  };

  const moveMonthlyItem = (idx: number, dir: -1 | 1) => {
    const next = [...monthlyPlan];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setMonthlyPlan(next);
  };

  const filteredPartners = useMemo(() => {
    return partners.filter((p) => {
      if (partnerCountryFilter !== 'Tümü' && p.country !== partnerCountryFilter) return false;
      if (partnerProgramFilter !== 'Tümü' && p.programType !== partnerProgramFilter) return false;
      return true;
    });
  }, [partners, partnerCountryFilter, partnerProgramFilter]);

  const partnerCountries = useMemo(
    () => ['Tümü', ...Array.from(new Set(partners.map((p) => p.country)))],
    [partners],
  );

  const web2Categories = useMemo(
    () => ['Tümü', ...Array.from(new Set(WEB2_TOOLS_LIBRARY.map((w) => w.category)))],
    [],
  );

  const rubricChartData = useMemo(
    () =>
      rubricEntries.map((r) => ({
        name: r.studentAlias.slice(0, 18),
        Ortalama: Number(((r.problem + r.method + r.originality + r.data + r.ethics + r.presentation) / 6).toFixed(2)),
      })),
    [rubricEntries],
  );

  const invitationLetterText = useMemo(() => {
    const inst = user?.institutionName || newPartner.institutionName || '[Okul / Kurum Adı]';
    const country = user?.country || 'Türkiye';
    if (inviteLetterLang === 'en') {
      return `Dear Colleagues,\n\nWe are ${inst} from ${country}. We are preparing an Erasmus+ / eTwinning school education partnership focusing on ${newPartner.topics || 'Digital Transformation and Inclusion'}.\n\nWe would be delighted to collaborate with your institution as a partner school, sharing balanced responsibilities, student-centred collaborative activities, and open educational outputs. Please let us know if you would like to arrange a short online meeting and exchange Partner Information Forms (PIF).\n\nWarm regards,\n${user?.displayName || 'Project Coordinator'}`;
    }
    return `Sayın Meslektaşlarımız,\n\n${country}’den ${inst} olarak ${newPartner.topics || 'Dijital Dönüşüm ve Kapsayıcı Eğitim'} odağında bir Erasmus+ / eTwinning okul ortaklığı hazırlamaktayız.\n\nDengeli görev paylaşımı, öğrenci merkezli iş birlikçi etkinlikler ve açık erişimli ortak çıktılar üretmek üzere kurumunuzu ortaklık görüşmesine davet etmekten mutluluk duyarız. Uygun olduğunuz bir zaman diliminde kısa bir çevrim içi toplantı planlayabilir ve Kurum Tanıtım Formlarımızı (PIF) paylaşabiliriz.\n\nSaygılarımızla,\n${user?.displayName || 'Proje Koordinatörü'}`;
  }, [inviteLetterLang, user, newPartner.institutionName, newPartner.topics]);

  const activeKa122Stage = KA122_STAGES[ka122StageIdx] ?? KA122_STAGES[0];
  const activeKa210Stage = KA210_STAGES[ka210StageIdx] ?? KA210_STAGES[0];
  const activeEtwStage = ETWINNING_WIZARD_STAGES[etwStageIdx] ?? ETWINNING_WIZARD_STAGES[0];
  const editorStages = editorProgram === 'ka122' ? KA122_STAGES : KA210_STAGES;
  const activeEditorStage = editorStages[editorFieldIdx] ?? editorStages[0];
  const selectedMobility = KA122_MOBILITY_TYPES.find((m) => m.id === selectedMobilityId) ?? KA122_MOBILITY_TYPES[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Institutional Header */}
      <div className="bg-slate-900 dark:bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs font-semibold tracking-wide text-cyan-300 uppercase">
              {lang === 'tr' ? 'Öğretmen ve Eğitimci Çalışma Ekosistemi' : 'Educator & Institutional Project Ecosystem'}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              {lang === 'tr' ? 'Öğretmen Proje Akademisi' : 'Teacher Project Academy'}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {lang === 'tr'
                ? 'TÜBİTAK 2204-A/B, TEKNOFEST, Erasmus+ KA122-SCH, KA210-SCH ve eTwinning projelerini resmî başvuru standartlarına uygun, ayrıştırılmış iş akışlarıyla tek merkezden yönetin.'
                : 'Manage TÜBİTAK 2204-A/B, TEKNOFEST, Erasmus+ KA122-SCH, KA210-SCH and eTwinning workflows in one structured workspace.'}
            </p>
            {user && isEducator && (
              <div className="text-xs text-slate-400 pt-1">
                {user.displayName} · {user.branch || 'Eğitimci'} · {user.institutionName || 'Kurum belirtilmedi'} · {user.country}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'tr' ? 'en' : 'tr'))}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
            >
              <Languages className="w-4 h-4" />
              {lang === 'tr' ? 'TR / EN' : 'EN / TR'}
            </button>
            {!isEducator && (
              <button
                type="button"
                onClick={() => onOpenAuth('teacher')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white cursor-pointer"
              >
                <Briefcase className="w-4 h-4" />
                Öğretmen Girişi / Kayıt
              </button>
            )}
          </div>
        </div>

        {/* Main Section Navigation */}
        <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap gap-2">
          {(
            [
              ['overview', lang === 'tr' ? 'Genel Bakış & 6 Program' : 'Overview & 6 Programs', Layers],
              ['erasmus', 'Erasmus+ Akademisi (KA122 / KA210)', Globe],
              ['etwinning', 'eTwinning Akademisi', Users],
              ['counseling', 'TÜBİTAK & TEKNOFEST Danışmanlık', ClipboardCheck],
              ['institution', 'Kurumsal Proje Yönetimi', Building2],
            ] as Array<[MainSection, string, typeof Layers]>
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                section === id
                  ? 'bg-white text-slate-900'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {!isEducator && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-900 dark:text-amber-200">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              Öğretmen Proje Akademisi rehberlerini, bütçe hesaplayıcıyı ve karar destek sihirbazını inceleyebilirsiniz. Projelerinizi veritabanına kaydetmek, ortaklık ilanı yayımlamak ve kurumsal paneli kullanmak için öğretmen hesabı ile giriş yapın.
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenAuth('teacher')}
            className="px-4 py-2 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            Öğretmen Hesabı Aç
          </button>
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-sm text-blue-900 dark:text-blue-200 flex items-center justify-between gap-3">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-xs font-semibold underline cursor-pointer">
            Kapat
          </button>
        </div>
      )}

      {/* ==================== SECTION 1: OVERVIEW ==================== */}
      {section === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SIX_PROGRAMS.map((prog) => {
              const call = calls.find((c) => c.programKey === prog.key);
              return (
                <div
                  key={prog.key}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {prog.subtitle} {call ? `· ${call.callYear}` : ''}
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{prog.title}</h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{prog.focus}</p>
                    {call && (
                      <div className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400 pt-1">
                        Son tarih: {call.deadline} ({call.timezone})
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setNewProgram(prog.key);
                        if (prog.key === 'erasmus_ka122') {
                          setSection('erasmus');
                          setErasmusTab('ka122');
                        } else if (prog.key === 'erasmus_ka210') {
                          setSection('erasmus');
                          setErasmusTab('ka210');
                        } else if (prog.key === 'etwinning') {
                          setSection('etwinning');
                          setEtwinningTab('wizard');
                        } else {
                          setSection('counseling');
                        }
                      }}
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      Çalışma Alanını Aç
                    </button>
                    {call?.officialUrl && (
                      <a
                        href={call.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      >
                        Resmî Rehber
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Project Creator */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Yeni Kurumsal veya Uluslararası Proje Başlat
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Her program kendi resmî aşama yapısıyla (KA122: 30 aşama, KA210: 32 aşama, eTwinning: 25 aşama) açılır.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('ai_center')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                6 Program Uygunluk Karşılaştırıcısı
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <select
                value={newProgram}
                onChange={(e) => setNewProgram(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              >
                {SIX_PROGRAMS.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Proje başlığı (ör. Dijital Kapsayıcı Sınıflar)"
                className="md:col-span-2 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newAcronym}
                  onChange={(e) => setNewAcronym(e.target.value)}
                  placeholder="Akronim"
                  className="w-24 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCreateProject}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Oluştur
                </button>
              </div>
            </div>
          </div>

          {/* Teacher Active Projects Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Projelerim ve Danışmanlık Yaptığım Çalışmalar ({projects.length})
              </h2>
            </div>
            {projects.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Henüz kayıtlı projeniz yok. Yukarıdan yeni bir Erasmus+, eTwinning, TÜBİTAK veya TEKNOFEST çalışma alanı oluşturabilirsiniz.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="py-2.5 pr-4">Proje Adı</th>
                      <th className="py-2.5 pr-4">Program</th>
                      <th className="py-2.5 pr-4">Davet Kodu</th>
                      <th className="py-2.5 pr-4">İlerleme</th>
                      <th className="py-2.5 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {projects.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                          {p.title} {p.acronym ? `(${p.acronym})` : ''}
                        </td>
                        <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{p.programType}</td>
                        <td className="py-3 pr-4 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                          {p.inviteCode || '—'}
                        </td>
                        <td className="py-3 pr-4 font-mono-tabular text-slate-700 dark:text-slate-200">%{p.progress}</td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              if (p.programType === 'erasmus_ka122') {
                                setActiveKa122Id(p.id);
                                setSection('erasmus');
                                setErasmusTab('ka122');
                              } else if (p.programType === 'erasmus_ka210') {
                                setActiveKa210Id(p.id);
                                setSection('erasmus');
                                setErasmusTab('ka210');
                              } else if (p.programType === 'etwinning') {
                                setActiveEtwId(p.id);
                                setSection('etwinning');
                                setEtwinningTab('wizard');
                              } else {
                                onOpenStudentProject(p.id);
                              }
                            }}
                            className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                          >
                            Aç ve Yönet
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== SECTION 2: ERASMUS+ HUB ==================== */}
      {section === 'erasmus' && (
        <div className="space-y-6">
          {/* Sub-tab bar */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            {(
              [
                ['decision', 'Karar Destek Sihirbazı'],
                ['ka122', 'KA122-SCH (30 Aşama & Bütçe)'],
                ['ka210', 'KA210-SCH (32 Aşama & Götürü Hibe)'],
                ['editor', 'TR/EN Başvuru Editörü'],
                ['needs', 'İhtiyaç Analizi & Mantıksal Çerçeve'],
                ['evaluator', 'Sanal Uzman Değerlendirme'],
                ['partners', 'Uluslararası Ortak Bulma'],
                ['resources', 'Sözlük, Örnekler & Resmî Kaynaklar'],
              ] as Array<[ErasmusSubTab, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setErasmusTab(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  erasmusTab === id
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Sub-tab: Decision Support Wizard */}
          {erasmusTab === 'decision' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    Bana Uygun Erasmus+ Proje Türü Hangisi?
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Aşağıdaki 10 soruyu kurumunuzun hedeflerine göre yanıtlayın; KA122-SCH ve KA210-SCH uygunluk karşılaştırmasını görün.
                  </p>
                </div>
                <div className="space-y-3">
                  {DECISION_QUESTIONS.map((q, idx) => (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="text-sm text-slate-800 dark:text-slate-200">
                        <span className="font-mono-tabular font-semibold text-slate-400 mr-2">{idx + 1}.</span>
                        {q.text}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setDecisionAnswers((prev) => ({ ...prev, [q.id]: 'yes' }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            decisionAnswers[q.id] === 'yes'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          Evet
                        </button>
                        <button
                          type="button"
                          onClick={() => setDecisionAnswers((prev) => ({ ...prev, [q.id]: 'no' }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            decisionAnswers[q.id] === 'no'
                              ? 'bg-slate-700 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          Hayır
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <img
                      src="./src/assets/images/guide_erasmus_mentor_1797270542401.jpg"
                      alt="Erasmus+ Mentor"
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Karar Özeti</div>
                      <div className="font-display font-bold text-slate-900 dark:text-white">
                        Yanıtlanan: {decisionSummary.answered}/10
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/40">
                      <div className="text-xs text-slate-600 dark:text-slate-300">KA122-SCH Uyumu</div>
                      <div className="font-mono-tabular text-2xl font-extrabold text-blue-700 dark:text-blue-400">
                        {decisionSummary.ka122Score * 20}%
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/40">
                      <div className="text-xs text-slate-600 dark:text-slate-300">KA210-SCH Uyumu</div>
                      <div className="font-mono-tabular text-2xl font-extrabold text-indigo-700 dark:text-indigo-400">
                        {decisionSummary.ka210Score * 20}%
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {decisionSummary.answered === 0
                      ? 'Soruları yanıtladıkça kurumunuz için en uygun çağrı türü burada önerilecektir.'
                      : decisionSummary.ka122Score > decisionSummary.ka210Score
                        ? 'Kurumunuzun öncelikleri kısa dönemli personel/öğrenci hareketliliğine odaklanan Erasmus+ KA122-SCH ile daha uyumlu görünüyor.'
                        : decisionSummary.ka210Score > decisionSummary.ka122Score
                          ? 'Kurumunuzun hedefleri uluslararası ortaklarla ortak çıktı geliştirmeye dayalı Erasmus+ KA210-SCH (30.000 €/60.000 € götürü hibe) ile daha uyumlu görünüyor.'
                          : 'Her iki program türü için de dengeli uyum bulunuyor; önce KA122-SCH ile kapasite geliştirip ardından KA210-SCH ortaklığına geçebilirsiniz.'}
                  </div>
                  <div className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 p-3 rounded-lg">
                    Not: Bu sonuç rehberlik amaçlıdır. Kesin başvuru uygunluğu ve çağrı koşulları her yıl Türkiye Ulusal Ajansı ve Avrupa Komisyonu Program Rehberinden doğrulanmalıdır.
                  </div>
                </div>

                {/* 4 Horizontal EU Priorities */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Erasmus+ 4 Yatay Öncelik
                  </h3>
                  {ERASMUS_PRIORITIES.map((pr) => (
                    <div key={pr.id} className="pb-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {lang === 'tr' ? pr.titleTr : pr.titleEn}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{pr.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sub-tab: KA122-SCH 30-Stage Wizard + 9 Mobility Types + Unit-Cost Budget Calculator */}
          {erasmusTab === 'ka122' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left stage list */}
                <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      KA122-SCH · 30 Aşama
                    </h2>
                    {ka122Projects.length > 0 && (
                      <select
                        value={activeKa122?.id ?? ''}
                        onChange={(e) => setActiveKa122Id(Number(e.target.value))}
                        className="text-xs px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white max-w-[160px]"
                      >
                        {ka122Projects.map((p) => (
                          <option key={p.id} value={p.id}>{p.title}</option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="max-h-[480px] overflow-y-auto space-y-1 pr-1">
                    {KA122_STAGES.map((st, idx) => {
                      const filled = Boolean(activeKa122?.stageData?.[st.key]?.content?.trim());
                      return (
                        <button
                          key={st.key}
                          type="button"
                          onClick={() => setKa122StageIdx(idx)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer ${
                            idx === ka122StageIdx
                              ? 'bg-blue-700 text-white font-semibold'
                              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="truncate">
                            {st.order}. {lang === 'tr' ? st.titleTr : st.titleEn}
                          </span>
                          {filled && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 opacity-80" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right stage editor */}
                <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono-tabular text-blue-700 dark:text-blue-400 font-semibold">
                        Aşama {activeKa122Stage.order} / 30 · Karakter Sınırı: {activeKa122Stage.charLimit}
                      </div>
                      <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                        {lang === 'tr' ? activeKa122Stage.titleTr : activeKa122Stage.titleEn}
                      </h3>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          exportToDocx(
                            activeKa122?.title ?? 'Erasmus+ KA122-SCH Taslağı',
                            'ProjeLab Öğretmen Akademisi – KA122-SCH Çalışma Dosyası (Resmî portal başvuru taslağı)',
                            KA122_STAGES.map((s) => ({
                              heading: `${s.order}. ${s.titleTr} (${s.titleEn})`,
                              body: activeKa122?.stageData?.[s.key]?.content || 'Henüz doldurulmadı.',
                            })),
                            'ka122-sch-taslak.docx',
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Word (.docx)
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          exportToPdf(
                            activeKa122?.title ?? 'Erasmus+ KA122-SCH Taslagi',
                            'ProjeLab KA122-SCH Taslak',
                            KA122_STAGES.map((s) => ({
                              heading: `${s.order}. ${s.titleTr}`,
                              body: activeKa122?.stageData?.[s.key]?.content || 'Henuz doldurulmadi.',
                            })),
                            'ka122-sch-taslak.pdf',
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        PDF
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                      <div className="font-semibold text-slate-900 dark:text-white mb-1">Bu Bölüm Neyi Ölçer?</div>
                      <p className="text-slate-600 dark:text-slate-300">{activeKa122Stage.measures}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-blue-50/70 dark:bg-blue-950/30">
                      <div className="font-semibold text-blue-900 dark:text-blue-200 mb-1">Yazım İpucu</div>
                      <p className="text-blue-800 dark:text-blue-300">{activeKa122Stage.tips}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Bölüm İçeriği</span>
                      <span
                        className={`font-mono-tabular ${
                          ka122Draft.length > activeKa122Stage.charLimit ? 'text-rose-600 font-bold' : 'text-slate-500'
                        }`}
                      >
                        {ka122Draft.length} / {activeKa122Stage.charLimit} karakter
                      </span>
                    </div>
                    <textarea
                      rows={8}
                      value={ka122Draft}
                      onChange={(e) => setKa122Draft(e.target.value)}
                      placeholder={activeKa122Stage.sampleStructure}
                      className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Kontrol listesi: {activeKa122Stage.checklist.join(' · ')}
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => saveStageToProject(activeKa122, activeKa122Stage.key, ka122Draft, KA122_STAGES.length)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      Aşamayı Kaydet
                    </button>
                  </div>
                </div>
              </div>

              {/* 9 Mobility Types Guide + Real DB-Driven Budget Calculator */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    KA122-SCH 9 Hareketlilik Türü Rehberi
                  </h3>
                  <select
                    value={selectedMobilityId}
                    onChange={(e) => setSelectedMobilityId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  >
                    {KA122_MOBILITY_TYPES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {lang === 'tr' ? m.nameTr : m.nameEn}
                      </option>
                    ))}
                  </select>
                  <div className="space-y-2.5 text-sm">
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">Katılımcılar: </span>
                      <span className="text-slate-600 dark:text-slate-300">{selectedMobility.participants}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">Süre: </span>
                      <span className="text-slate-600 dark:text-slate-300">{selectedMobility.duration}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">Amaç: </span>
                      <span className="text-slate-600 dark:text-slate-300">{selectedMobility.purpose}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">Bütçe Kalemleri: </span>
                      <span className="text-slate-600 dark:text-slate-300">{selectedMobility.budgetRules}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">Gerekli Belgeler: </span>
                      <span className="text-slate-600 dark:text-slate-300">{selectedMobility.requiredDocs.join(' · ')}</span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-slate-900 dark:text-white">Örnek Akış: </span>
                      {selectedMobility.samplePlan}
                    </div>
                  </div>
                </div>

                {/* DB-Config-Driven KA122 Unit-Cost Budget Calculator */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                      KA122-SCH Birim Maliyet Bütçe Hesaplayıcı
                    </h3>
                    <a
                      href="https://erasmus-plus.ec.europa.eu/resources-and-tools/distance-calculator"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                    >
                      AB Mesafe Hesaplayıcı
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <label className="space-y-1">
                      <span className="text-slate-600 dark:text-slate-300 font-medium">Ülke Grubu</span>
                      <select
                        value={budgetCountryGroup}
                        onChange={(e) => setBudgetCountryGroup(e.target.value as 'group1' | 'group2' | 'group3')}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      >
                        <option value="group1">1. Grup Ülkeler (Yüksek yaşam maliyeti)</option>
                        <option value="group2">2. Grup Ülkeler (Orta yaşam maliyeti)</option>
                        <option value="group3">3. Grup Ülkeler</option>
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-600 dark:text-slate-300 font-medium">Mesafe Bandı (km)</span>
                      <select
                        value={budgetDistanceBand}
                        onChange={(e) => setBudgetDistanceBand(e.target.value as '100-499' | '500-1999' | '2000-2999')}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      >
                        <option value="100-499">100 – 499 km</option>
                        <option value="500-1999">500 – 1999 km</option>
                        <option value="2000-2999">2000 – 2999 km</option>
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-600 dark:text-slate-300 font-medium">Katılımcı Sayısı</span>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={budgetParticipants}
                        onChange={(e) => setBudgetParticipants(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono-tabular"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-600 dark:text-slate-300 font-medium">Faaliyet Günü (+2 seyahat)</span>
                      <input
                        type="number"
                        min={2}
                        max={30}
                        value={budgetDays}
                        onChange={(e) => setBudgetDays(Math.max(2, Number(e.target.value) || 2))}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono-tabular"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-600 dark:text-slate-300 font-medium">Kapsayıcılık Desteği (Kişi)</span>
                      <input
                        type="number"
                        min={0}
                        max={budgetParticipants}
                        value={budgetInclusionCount}
                        onChange={(e) => setBudgetInclusionCount(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono-tabular"
                      />
                    </label>
                    <div className="flex flex-col justify-center gap-2 pt-3">
                      <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={budgetGreenTravel}
                          onChange={(e) => setBudgetGreenTravel(e.target.checked)}
                        />
                        Yeşil Seyahat (Tren/Otobüs)
                      </label>
                      <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={budgetIncludeCourse}
                          onChange={(e) => setBudgetIncludeCourse(e.target.checked)}
                        />
                        Kurs Ücreti Dahil Et (maks. 10 gün)
                      </label>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span>Seyahat Desteği ({budgetParticipants} × {ka122Budget.travelPerPerson} €)</span>
                      <span className="font-mono-tabular font-semibold">{ka122Budget.travelTotal.toLocaleString('tr-TR')} €</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Bireysel Destek ({budgetDays + 2} gün × {ka122Budget.dailyRate} € × {budgetParticipants})</span>
                      <span className="font-mono-tabular font-semibold">{ka122Budget.individualTotal.toLocaleString('tr-TR')} €</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Kurs Ücreti Desteği</span>
                      <span className="font-mono-tabular font-semibold">{ka122Budget.courseTotal.toLocaleString('tr-TR')} €</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Kurumsal Destek + Kapsayıcılık</span>
                      <span className="font-mono-tabular font-semibold">
                        {(ka122Budget.orgTotal + ka122Budget.inclusionTotal).toLocaleString('tr-TR')} €
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-sm font-bold text-slate-900 dark:text-white">
                      <span>Tahmini Toplam Bütçe</span>
                      <span className="font-mono-tabular text-blue-700 dark:text-blue-400">
                        {ka122Budget.grandTotal.toLocaleString('tr-TR')} €
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>Kesin tutarlar resmî başvuru formunda güncel çağrı rehberine göre hesaplanır.</span>
                    <button
                      type="button"
                      onClick={() =>
                        exportToExcel(
                          [
                            { Kalem: 'Seyahat Desteği', TutarEUR: ka122Budget.travelTotal },
                            { Kalem: 'Bireysel Destek', TutarEUR: ka122Budget.individualTotal },
                            { Kalem: 'Kurs Ücreti', TutarEUR: ka122Budget.courseTotal },
                            { Kalem: 'Kurumsal Destek', TutarEUR: ka122Budget.orgTotal },
                            { Kalem: 'Kapsayıcılık Desteği', TutarEUR: ka122Budget.inclusionTotal },
                            { Kalem: 'TOPLAM', TutarEUR: ka122Budget.grandTotal },
                          ],
                          'KA122_Butce',
                          'ka122-tahmini-butce.xlsx',
                        )
                      }
                      className="font-semibold text-blue-700 dark:text-blue-400 hover:underline shrink-0 cursor-pointer"
                    >
                      Excel İndir
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Sub-tab: KA210-SCH 32-Stage Wizard + Lump Sum Activity Verifier */}
          {erasmusTab === 'ka210' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      KA210-SCH · 32 Aşama
                    </h2>
                    {ka210Projects.length > 0 && (
                      <select
                        value={activeKa210?.id ?? ''}
                        onChange={(e) => setActiveKa210Id(Number(e.target.value))}
                        className="text-xs px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white max-w-[160px]"
                      >
                        {ka210Projects.map((p) => (
                          <option key={p.id} value={p.id}>{p.title}</option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="max-h-[460px] overflow-y-auto space-y-1 pr-1">
                    {KA210_STAGES.map((st, idx) => {
                      const filled = Boolean(activeKa210?.stageData?.[st.key]?.content?.trim());
                      return (
                        <button
                          key={st.key}
                          type="button"
                          onClick={() => setKa210StageIdx(idx)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer ${
                            idx === ka210StageIdx
                              ? 'bg-indigo-700 text-white font-semibold'
                              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="truncate">
                            {st.order}. {lang === 'tr' ? st.titleTr : st.titleEn}
                          </span>
                          {filled && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 opacity-80" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono-tabular text-indigo-700 dark:text-indigo-400 font-semibold">
                        Aşama {activeKa210Stage.order} / 32 · Karakter Sınırı: {activeKa210Stage.charLimit}
                      </div>
                      <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                        {lang === 'tr' ? activeKa210Stage.titleTr : activeKa210Stage.titleEn}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        exportToDocx(
                          activeKa210?.title ?? 'Erasmus+ KA210-SCH Taslağı',
                          'ProjeLab KA210-SCH Küçük Ölçekli Ortaklık Çalışma Dosyası',
                          KA210_STAGES.map((s) => ({
                            heading: `${s.order}. ${s.titleTr} (${s.titleEn})`,
                            body: activeKa210?.stageData?.[s.key]?.content || 'Henüz doldurulmadı.',
                          })),
                          'ka210-sch-taslak.docx',
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Word İndir
                    </button>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-900 dark:text-white">Ölçüt & İpucu: </span>
                    {activeKa210Stage.measures} — {activeKa210Stage.tips}
                  </div>
                  <textarea
                    rows={7}
                    value={ka210Draft}
                    onChange={(e) => setKa210Draft(e.target.value)}
                    placeholder={activeKa210Stage.sampleStructure}
                    className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono-tabular text-slate-500">
                      {ka210Draft.length} / {activeKa210Stage.charLimit} karakter
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => saveStageToProject(activeKa210, activeKa210Stage.key, ka210Draft, KA210_STAGES.length)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      Aşamayı Kaydet
                    </button>
                  </div>
                </div>
              </div>

              {/* KA210 Lump Sum Activity & Budget Verifier */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      KA210-SCH Götürü Hibe (Lump Sum) Faaliyet ve Bütçe Doğrulayıcı
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Faaliyet bütçelerinin toplamı seçilen götürü hibe tutarına (30.000 € veya 60.000 €) tam olarak eşit olmalıdır.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setLumpSumTarget(30000)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold cursor-pointer ${
                        lumpSumTarget === 30000 ? 'bg-indigo-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      30.000 €
                    </button>
                    <button
                      type="button"
                      onClick={() => setLumpSumTarget(60000)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold cursor-pointer ${
                        lumpSumTarget === 60000 ? 'bg-indigo-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      60.000 €
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setKa210Activities((prev) => [
                          ...prev,
                          {
                            id: `a${Date.now()}`,
                            title: `A${prev.length + 1}: Yeni Proje Faaliyeti`,
                            location: 'Ortak Okullar',
                            period: 'Ay 6–9',
                            lead: 'Ortak Kurum',
                            participants: 20,
                            budget: 0,
                            output: 'Açık eğitim çıktısı',
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Faaliyet Ekle
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <tr>
                        <th className="py-2 pr-2">Faaliyet Adı</th>
                        <th className="py-2 pr-2">Dönem</th>
                        <th className="py-2 pr-2">Lider Ortak</th>
                        <th className="py-2 pr-2">Beklenen Çıktı</th>
                        <th className="py-2 pr-2 w-28">Bütçe (€)</th>
                        <th className="py-2 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {ka210Activities.map((act, idx) => (
                        <tr key={act.id}>
                          <td className="py-2 pr-2">
                            <input
                              type="text"
                              value={act.title}
                              onChange={(e) =>
                                setKa210Activities((prev) => prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))
                              }
                              className="w-full px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                            />
                          </td>
                          <td className="py-2 pr-2">
                            <input
                              type="text"
                              value={act.period}
                              onChange={(e) =>
                                setKa210Activities((prev) => prev.map((x, i) => (i === idx ? { ...x, period: e.target.value } : x)))
                              }
                              className="w-24 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                            />
                          </td>
                          <td className="py-2 pr-2">
                            <input
                              type="text"
                              value={act.lead}
                              onChange={(e) =>
                                setKa210Activities((prev) => prev.map((x, i) => (i === idx ? { ...x, lead: e.target.value } : x)))
                              }
                              className="w-32 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                            />
                          </td>
                          <td className="py-2 pr-2">
                            <input
                              type="text"
                              value={act.output}
                              onChange={(e) =>
                                setKa210Activities((prev) => prev.map((x, i) => (i === idx ? { ...x, output: e.target.value } : x)))
                              }
                              className="w-full px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                            />
                          </td>
                          <td className="py-2 pr-2">
                            <input
                              type="number"
                              min={0}
                              step={500}
                              value={act.budget}
                              onChange={(e) =>
                                setKa210Activities((prev) =>
                                  prev.map((x, i) => (i === idx ? { ...x, budget: Number(e.target.value) || 0 } : x)),
                                )
                              }
                              className="w-24 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono-tabular"
                            />
                          </td>
                          <td className="py-2 text-right">
                            <button
                              type="button"
                              onClick={() => setKa210Activities((prev) => prev.filter((_, i) => i !== idx))}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                              aria-label="Sil"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-sm">
                  <div className="font-mono-tabular">
                    Faaliyet Toplamı:{' '}
                    <span className={ka210BudgetSum === lumpSumTarget ? 'font-bold text-emerald-600' : 'font-bold text-rose-600'}>
                      {ka210BudgetSum.toLocaleString('tr-TR')} €
                    </span>{' '}
                    / Hedef: {lumpSumTarget.toLocaleString('tr-TR')} €
                    {ka210BudgetSum !== lumpSumTarget && (
                      <span className="ml-2 text-xs text-rose-600">
                        (Fark: {(lumpSumTarget - ka210BudgetSum).toLocaleString('tr-TR')} €)
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      exportToExcel(
                        ka210Activities.map((a) => ({
                          Faaliyet: a.title,
                          Donem: a.period,
                          Lider: a.lead,
                          Cikti: a.output,
                          ButceEUR: a.budget,
                        })),
                        'KA210_Faaliyetler',
                        'ka210-goturu-hibe.xlsx',
                      )
                    }
                    className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    Tabloyu Excel Olarak İndir
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sub-tab: Bilingual TR/EN Smart Application Form Editor */}
          {erasmusTab === 'editor' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    Çift Dilli (TR / EN) Akıllı Başvuru Formu Editörü
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Canlı karakter sayacı, yan yana yapay zekâ öneri karşılaştırması ve sürüm geçmişi. Resmî başvuru yalnızca Avrupa Komisyonu portalından yapılır.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={editorProgram}
                    onChange={(e) => {
                      setEditorProgram(e.target.value as 'ka122' | 'ka210');
                      setEditorFieldIdx(0);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="ka122">KA122-SCH</option>
                    <option value="ka210">KA210-SCH</option>
                  </select>
                  <select
                    value={editorFieldIdx}
                    onChange={(e) => setEditorFieldIdx(Number(e.target.value))}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white max-w-xs"
                  >
                    {editorStages.map((st, idx) => (
                      <option key={st.key} value={idx}>
                        {st.order}. {st.titleTr} ({st.charLimit} krk)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Türkçe Taslak ({activeEditorStage.titleTr})</span>
                    <span className={`font-mono-tabular ${editorTrText.length > activeEditorStage.charLimit ? 'text-rose-600 font-bold' : 'text-slate-500'}`}>
                      {editorTrText.length} / {activeEditorStage.charLimit}
                    </span>
                  </div>
                  <textarea
                    rows={9}
                    value={editorTrText}
                    onChange={(e) => setEditorTrText(e.target.value)}
                    placeholder={activeEditorStage.sampleStructure}
                    className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">English Draft ({activeEditorStage.titleEn})</span>
                    <span className={`font-mono-tabular ${editorEnText.length > activeEditorStage.charLimit ? 'text-rose-600 font-bold' : 'text-slate-500'}`}>
                      {editorEnText.length} / {activeEditorStage.charLimit}
                    </span>
                  </div>
                  <textarea
                    rows={9}
                    value={editorEnText}
                    onChange={(e) => setEditorEnText(e.target.value)}
                    placeholder="Write or translate your English application section here..."
                    className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ['improve', 'Başvuru Diline Uyarla'],
                    ['translate_en', 'İngilizceye Çevir'],
                    ['translate_tr', 'Türkçeye Çevir'],
                    ['shorten', `Kısalt (<${activeEditorStage.charLimit})`],
                    ['grammar', 'Dil Bilgisi Kontrol'],
                    ['check_consistency', 'Kriter Tutarlılık Analizi'],
                  ] as const
                ).map(([act, label]) => (
                  <button
                    key={act}
                    type="button"
                    disabled={busy}
                    onClick={() => handleFormAssist(act)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 text-xs font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/60 disabled:opacity-50 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(editorEnText || editorTrText);
                    setNotice('Resmî portal yapıştırması için metin panoya kopyalandı.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Resmî Portal İçin Kopyala
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportToDocx(
                      `${activeEditorStage.titleTr} / ${activeEditorStage.titleEn}`,
                      'ProjeLab Çift Dilli Başvuru Editörü Çıktısı',
                      [
                        { heading: `Türkçe — ${activeEditorStage.titleTr}`, body: editorTrText },
                        { heading: `English — ${activeEditorStage.titleEn}`, body: editorEnText },
                      ],
                      'erasmus-basvuru-bolumu.docx',
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Word İndir
                </button>
              </div>

              {aiSuggestion && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                      Yapay Zekâ Önerisi (Özgün metniniz siz onaylamadan değiştirilmez)
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={applyAiSuggestion}
                        className="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                      >
                        {aiSuggestionTarget === 'en' ? 'İngilizce Alana Uygula' : 'Türkçe Alana Uygula'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAiSuggestion(null)}
                        className="px-3 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                      >
                        Vazgeç
                      </button>
                    </div>
                  </div>
                  <div className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{aiSuggestion}</div>
                </div>
              )}

              {editorHistory.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-semibold text-slate-500">Sürüm Geçmişi</div>
                  <div className="flex flex-wrap gap-2">
                    {editorHistory.map((h, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setEditorTrText(h.tr);
                          setEditorEnText(h.en);
                          setNotice(`${h.time} sürümü geri yüklendi.`);
                        }}
                        className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-200 cursor-pointer"
                      >
                        {h.time} · Geri Yükle
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Sub-tab: Needs Analysis + Logical Framework Matrix */}
          {erasmusTab === 'needs' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    İhtiyaç Analizi Veri Merkezi (Excel / CSV)
                  </h3>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Anket Yükle
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleSurveyUpload(f);
                      }}
                    />
                  </label>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{surveyFileNote}</p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={surveyRows} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="score" name="İhtiyaç / Skor" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Mantıksal Çerçeve ve Etki Matrisi
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      exportToDocx(
                        'Erasmus+ Mantıksal Çerçeve ve Etki Matrisi',
                        'İhtiyaç -> Hedef -> Faaliyet -> Gösterge -> Sürdürülebilirlik Zinciri',
                        [
                          { heading: '1. Tespit Edilen İhtiyaç', body: logFrame.need },
                          { heading: '2. SMART Proje Hedefi', body: logFrame.objective },
                          { heading: '3. Planlanan Faaliyetler', body: logFrame.activity },
                          { heading: '4. Başarı Göstergeleri', body: logFrame.indicator },
                          { heading: '5. Doğrulama Kaynakları', body: logFrame.verification },
                          { heading: '6. Sürdürülebilirlik ve Yaygınlaştırma', body: logFrame.sustainability },
                        ],
                        'mantiksal-cerceve.docx',
                      )
                    }
                    className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Word İndir
                  </button>
                </div>
                {(
                  [
                    ['need', 'İhtiyaç'],
                    ['objective', 'SMART Hedef'],
                    ['activity', 'Faaliyetler'],
                    ['indicator', 'Ölçülebilir Göstergeler'],
                    ['verification', 'Doğrulama Kaynakları'],
                    ['sustainability', 'Yaygınlaştırma & Sürdürülebilirlik'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</span>
                    <input
                      type="text"
                      value={logFrame[key]}
                      onChange={(e) => setLogFrame((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Sub-tab: Virtual Evaluator Simulation */}
          {erasmusTab === 'evaluator' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    Erasmus+ / eTwinning Sanal Uzman Değerlendirme Simülasyonu
                  </h2>
                  <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                    Bu modül resmî Türkiye Ulusal Ajansı veya Avrupa Komisyonu değerlendirmesi yerine geçmez ve hibe garantisi sağlamaz; taslağınızdaki zayıf noktaları önceden görmek içindir.
                  </p>
                </div>
                <select
                  value={evalMode}
                  onChange={(e) => setEvalMode(e.target.value as 'erasmus_ka122' | 'erasmus_ka210' | 'etwinning_ql')}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                >
                  <option value="erasmus_ka122">Erasmus+ KA122-SCH Rubriği</option>
                  <option value="erasmus_ka210">Erasmus+ KA210-SCH Rubriği</option>
                  <option value="etwinning_ql">eTwinning Kalite Etiketi Rubriği</option>
                </select>
              </div>
              <textarea
                rows={7}
                value={evalInput}
                onChange={(e) => setEvalInput(e.target.value)}
                placeholder="Projenizin özetini, ihtiyaç analizini, hedeflerini, faaliyet ve yaygınlaştırma planını buraya yapıştırın..."
                className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="button"
                disabled={busy}
                onClick={handleRunVirtualEvaluator}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {busy ? 'Değerlendiriliyor...' : 'Sanal Uzman İncelemesini Başlat'}
              </button>
              {evalOutput && (
                <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {evalOutput}
                </div>
              )}
            </div>
          )}

          {/* Sub-tab: International Partner Finder */}
          {erasmusTab === 'partners' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        Uluslararası Proje Ortağı Bulma Merkezi
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Yalnızca doğrulanmış öğretmen ve kurum hesapları ilan yayımlayabilir. Örnek kayıtlar açıkça “Örnek Profil” olarak işaretlidir.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <select
                        value={partnerCountryFilter}
                        onChange={(e) => setPartnerCountryFilter(e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                      >
                        {partnerCountries.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <select
                        value={partnerProgramFilter}
                        onChange={(e) => setPartnerProgramFilter(e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                      >
                        <option value="Tümü">Tüm Programlar</option>
                        <option value="erasmus_ka122">KA122-SCH</option>
                        <option value="erasmus_ka210">KA210-SCH</option>
                        <option value="etwinning">eTwinning</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {filteredPartners.map((p) => (
                      <div key={p.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-semibold text-sm text-slate-900 dark:text-white">{p.institutionName}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {p.country} · {p.educationLevel} · {p.programType}
                            {p.isSample && ' · Örnek Profil'}
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{p.description}</p>
                        <div className="text-xs text-blue-700 dark:text-blue-400">
                          Konular: {(p.topics ?? []).join(' · ')}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex flex-wrap gap-4">
                    <a href="https://school-education.ec.europa.eu/" target="_blank" rel="noopener noreferrer" className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1">
                      ESEP Resmî Ortak Bulma Portalı <ExternalLink className="w-3 h-3" />
                    </a>
                    <a href="https://erasmus-plus.ec.europa.eu/projects" target="_blank" rel="noopener noreferrer" className="text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1">
                      Erasmus+ Project Results Platform <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Ortak Arama İlanı Yayımla
                  </h3>
                  <select
                    value={newPartner.programType}
                    onChange={(e) => setNewPartner((p) => ({ ...p, programType: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="erasmus_ka210">Erasmus+ KA210-SCH</option>
                    <option value="erasmus_ka122">Erasmus+ KA122-SCH</option>
                    <option value="etwinning">eTwinning</option>
                  </select>
                  <input
                    type="text"
                    value={newPartner.institutionName}
                    onChange={(e) => setNewPartner((p) => ({ ...p, institutionName: e.target.value }))}
                    placeholder="Okul / Kurum Adı"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newPartner.country}
                      onChange={(e) => setNewPartner((p) => ({ ...p, country: e.target.value }))}
                      placeholder="Ülke"
                      className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={newPartner.educationLevel}
                      onChange={(e) => setNewPartner((p) => ({ ...p, educationLevel: e.target.value }))}
                      placeholder="Kademe"
                      className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <input
                    type="text"
                    value={newPartner.topics}
                    onChange={(e) => setNewPartner((p) => ({ ...p, topics: e.target.value }))}
                    placeholder="Konular (virgülle ayırın)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                  />
                  <textarea
                    rows={3}
                    value={newPartner.description}
                    onChange={(e) => setNewPartner((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Aradığınız ortak profilini ve proje fikrinizi özetleyin..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handlePublishPartner}
                    className="w-full py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    İlanı Yayımla
                  </button>
                </div>

                {/* Partner Invitation Letter Generator */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      Ortaklık Davet Mektubu
                    </h3>
                    <button
                      type="button"
                      onClick={() => setInviteLetterLang((l) => (l === 'en' ? 'tr' : 'en'))}
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 cursor-pointer"
                    >
                      {inviteLetterLang === 'en' ? 'TR’ye Geç' : 'EN’ye Geç'}
                    </button>
                  </div>
                  <pre className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap font-sans bg-slate-50 dark:bg-slate-800/70 p-3 rounded-lg">
                    {invitationLetterText}
                  </pre>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(invitationLetterText);
                      setNotice('Davet mektubu panoya kopyalandı.');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Mektubu Kopyala
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sub-tab: Glossary, Examples & Official Resources */}
          {erasmusTab === 'resources' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Resmî AB ve Türkiye Ulusal Ajansı Kaynakları
                  </h3>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {ERASMUS_OFFICIAL_RESOURCES.map((res) => (
                      <div key={res.name} className="py-2.5 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">{res.name}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {res.program} · {res.year} · Kontrol: {res.lastChecked}
                          </div>
                        </div>
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline shrink-0"
                        >
                          Aç <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Erasmus+ Terimler Sözlüğü (TR / EN)
                  </h3>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {ERASMUS_GLOSSARY.map((g) => (
                      <div key={g.term} className="py-2.5">
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {g.term} <span className="font-normal text-xs text-slate-500">· {g.en}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{g.tr}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Örnek Proje Yapı İncelemeleri (Eğitim Amaçlı Örnekler)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Aşağıdaki kayıtlar yapı incelemesi için hazırlanmış örneklerdir; gerçek onaylanmış AB projelerini incelemek için Erasmus+ Project Results Platform bağlantısını kullanınız.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {ERASMUS_SAMPLE_PROJECTS.map((ex) => (
                    <div key={ex.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                      <div className="text-xs font-mono-tabular text-blue-700 dark:text-blue-400 font-semibold">
                        {ex.type} · {ex.year} · Örnek İnceleme
                      </div>
                      <div className="font-display font-bold text-slate-900 dark:text-white">{ex.topic}</div>
                      <div className="text-xs text-slate-500">{ex.country} · {ex.level} · {ex.duration}</div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{ex.summary}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Çıktılar: {ex.outcomes}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== SECTION 3: eTWINNING HUB ==================== */}
      {section === 'etwinning' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            {(
              [
                ['guide', 'Yeni Başlayanlar Rehberi'],
                ['wizard', '25 Aşamalı Proje Sihirbazı'],
                ['planner', 'Aylık Etkinlik & İş Birliği Planlayıcı'],
                ['maarif', 'Maarif Modeli Müfredat Eşleştirme'],
                ['web2', 'Web 2.0 Araç Kütüphanesi'],
                ['quality', 'Kalite Etiketi & Dijital Portfolyo'],
              ] as Array<[ETwinningSubTab, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setEtwinningTab(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  etwinningTab === id
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {etwinningTab === 'guide' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ETWINNING_BEGINNER_MODULES.map((mod, idx) => (
                <div key={mod.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                  <div className="text-xs font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
                    Adım {idx + 1} / {ETWINNING_BEGINNER_MODULES.length}
                  </div>
                  <h3 className="font-display font-bold text-slate-900 dark:text-white">{mod.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{mod.summary}</p>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {mod.steps.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {etwinningTab === 'wizard' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    eTwinning · 25 Aşama
                  </h3>
                  {etwinningProjects.length > 0 && (
                    <select
                      value={activeEtw?.id ?? ''}
                      onChange={(e) => setActiveEtwId(Number(e.target.value))}
                      className="text-xs px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white max-w-[160px]"
                    >
                      {etwinningProjects.map((p) => (
                        <option key={p.id} value={p.id}>{p.title}</option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="max-h-[460px] overflow-y-auto space-y-1 pr-1">
                  {ETWINNING_WIZARD_STAGES.map((st, idx) => {
                    const filled = Boolean(activeEtw?.stageData?.[st.key]?.content?.trim());
                    return (
                      <button
                        key={st.key}
                        type="button"
                        onClick={() => setEtwStageIdx(idx)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer ${
                          idx === etwStageIdx
                            ? 'bg-emerald-700 text-white font-semibold'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="truncate">{st.order}. {st.title}</span>
                        {filled && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 opacity-80" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono-tabular text-emerald-700 dark:text-emerald-400 font-semibold">
                      Aşama {activeEtwStage.order} / 25
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {activeEtwStage.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{activeEtwStage.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        exportToDocx(
                          activeEtw?.title ?? 'eTwinning Proje Dosyası',
                          'ProjeLab eTwinning 25 Aşamalı Çalışma Planı',
                          ETWINNING_WIZARD_STAGES.map((s) => ({
                            heading: `${s.order}. ${s.title}`,
                            body: activeEtw?.stageData?.[s.key]?.content || 'Henüz girilmedi.',
                          })),
                          'etwinning-proje-dosyasi.docx',
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Word
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        exportToPdf(
                          activeEtw?.title ?? 'eTwinning Proje Dosyasi',
                          'ProjeLab eTwinning Plani',
                          ETWINNING_WIZARD_STAGES.map((s) => ({
                            heading: `${s.order}. ${s.title}`,
                            body: activeEtw?.stageData?.[s.key]?.content || 'Henuz girilmedi.',
                          })),
                          'etwinning-proje-dosyasi.pdf',
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      PDF
                    </button>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 text-xs text-emerald-900 dark:text-emerald-200">
                  Yönlendirici Soru: {activeEtwStage.guidingQuestions.join(' ')}
                </div>
                <textarea
                  rows={8}
                  value={etwDraft}
                  onChange={(e) => setEtwDraft(e.target.value)}
                  placeholder="Bu aşamaya ait eTwinning proje planınızı yazın..."
                  className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">Önerilen temalar: {ETWINNING_THEMES.slice(0, 5).join(', ')}...</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => saveStageToProject(activeEtw, activeEtwStage.key, etwDraft, ETWINNING_WIZARD_STAGES.length)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Aşamayı Kaydet
                  </button>
                </div>
              </div>
            </div>
          )}

          {etwinningTab === 'planner' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Sıralanabilir Aylık Etkinlik ve Uluslararası İş Birliği Planlayıcı
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Oklarla etkinlik sırasını düzenleyin, karma öğrenci iş birliği türünü seçin ve Word, PDF veya Excel olarak indirin.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setMonthlyPlan((prev) => [
                        ...prev,
                        {
                          id: `m${Date.now()}`,
                          month: 'Mart',
                          activity: 'Yeni ortak etkinlik',
                          collabType: COLLABORATION_TYPES[0],
                          tool: 'Padlet',
                          responsible: 'Karma Takımlar',
                          output: 'Ortak ürün',
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ay Ekle
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportToExcel(
                        monthlyPlan.map((m) => ({
                          Ay: m.month,
                          Etkinlik: m.activity,
                          IsBirligiTuru: m.collabType,
                          Web2Araci: m.tool,
                          Sorumlu: m.responsible,
                          OrtakCikti: m.output,
                        })),
                        'Aylik_Plan',
                        'etwinning-aylik-plan.xlsx',
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Excel
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportToDocx(
                        'eTwinning Aylık Çalışma ve İş Birliği Planı',
                        'Uluslararası Karma Takım ve Ortak Ürün Akışı',
                        monthlyPlan.map((m) => ({
                          heading: `${m.month} — ${m.collabType}`,
                          body: `Etkinlik: ${m.activity}\nAraç: ${m.tool}\nSorumlu: ${m.responsible}\nBeklenen Çıktı: ${m.output}`,
                        })),
                        'etwinning-aylik-plan.docx',
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Word
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {monthlyPlan.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center text-xs"
                  >
                    <div className="md:col-span-1 flex items-center gap-1">
                      <button type="button" onClick={() => moveMonthlyItem(idx, -1)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" aria-label="Yukarı taşı">
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => moveMonthlyItem(idx, 1)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" aria-label="Aşağı taşı">
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={item.month}
                      onChange={(e) => setMonthlyPlan((prev) => prev.map((x, i) => (i === idx ? { ...x, month: e.target.value } : x)))}
                      className="md:col-span-1 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-semibold"
                    />
                    <input
                      type="text"
                      value={item.activity}
                      onChange={(e) => setMonthlyPlan((prev) => prev.map((x, i) => (i === idx ? { ...x, activity: e.target.value } : x)))}
                      className="md:col-span-4 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                    <select
                      value={item.collabType}
                      onChange={(e) => setMonthlyPlan((prev) => prev.map((x, i) => (i === idx ? { ...x, collabType: e.target.value } : x)))}
                      className="md:col-span-3 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    >
                      {COLLABORATION_TYPES.map((ct) => (
                        <option key={ct} value={ct}>{ct}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={item.output}
                      onChange={(e) => setMonthlyPlan((prev) => prev.map((x, i) => (i === idx ? { ...x, output: e.target.value } : x)))}
                      className="md:col-span-2 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                    <div className="md:col-span-1 text-right">
                      <button
                        type="button"
                        onClick={() => setMonthlyPlan((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {etwinningTab === 'maarif' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Türkiye Yüzyılı Maarif Modeli ve Öğretim Programı Bütünleştirme
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Proje etkinliklerinizi ders, sınıf düzeyi ve temel becerilerle eşleştirin. Resmî güncel öğrenme çıktıları için MEB Müfredat portalını doğrulayınız.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Ders / Disiplinler Arası Alan</span>
                  <input
                    type="text"
                    value={maarifSubject}
                    onChange={(e) => setMaarifSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Sınıf / Kademe</span>
                  <input
                    type="text"
                    value={maarifGrade}
                    onChange={(e) => setMaarifGrade(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                  />
                </label>
              </div>
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Hedeflenen Beceriler</div>
                <div className="flex flex-wrap gap-2">
                  {MAARIF_SKILLS.map((skill) => {
                    const active = selectedMaarifSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() =>
                          setSelectedMaarifSkills((prev) =>
                            active ? prev.filter((s) => s !== skill) : [...prev, skill],
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          active
                            ? 'bg-emerald-700 border-emerald-700 text-white'
                            : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <a
                  href="https://mufredat.meb.gov.tr/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                >
                  MEB Resmî Öğretim Programları Portalı <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    exportToDocx(
                      'eTwinning Öğretim Programı Bütünleştirme Tablosu',
                      `${maarifSubject} · ${maarifGrade}`,
                      [
                        { heading: 'Seçilen Beceriler', body: selectedMaarifSkills.join(', ') },
                        {
                          heading: 'Aylık Etkinliklerle Eşleştirme',
                          body: monthlyPlan.map((m) => `${m.month}: ${m.activity} -> Çıktı: ${m.output}`).join('\n'),
                        },
                      ],
                      'maarif-modeli-eslestirme.docx',
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Eşleştirme Tablosunu İndir
                </button>
              </div>
            </div>
          )}

          {etwinningTab === 'web2' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-amber-800 dark:text-amber-300">
                  Uyarı: Harici Web 2.0 araçlarının yaş sınırları, ücretsiz limitleri ve gizlilik koşulları zamanla değişebilir; sınıf içi kullanım öncesi güncel şartları ve veli izinlerini doğrulayınız.
                </p>
                <select
                  value={web2CategoryFilter}
                  onChange={(e) => setWeb2CategoryFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                >
                  {web2Categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {WEB2_TOOLS_LIBRARY.filter((w) => web2CategoryFilter === 'Tümü' || w.category === web2CategoryFilter).map((tool) => (
                  <div key={tool.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">{tool.category}</div>
                        <h4 className="font-display font-bold text-slate-900 dark:text-white">{tool.name}</h4>
                      </div>
                      <a
                        href={tool.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                      >
                        Ziyaret Et <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{tool.purpose}</p>
                    <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 pt-1">
                      <div><strong>Yaş & Hesap:</strong> {tool.ageNote} · {tool.accountRequired}</div>
                      <div><strong>Gizlilik Notu:</strong> {tool.privacyNote}</div>
                      <div><strong>Örnek Etkinlik:</strong> {tool.sampleActivity}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {etwinningTab === 'quality' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-200 leading-relaxed">
                <strong>Ulusal Kalite Etiketi vs Avrupa Kalite Etiketi:</strong> Öğretmenler proje sonunda önce kendi ülkelerindeki Ulusal Destek Servisi (UDS) aracılığıyla <strong>Ulusal Kalite Etiketi</strong>ne başvurur. <strong>Avrupa Kalite Etiketi</strong> ayrı bir başvuruyla değil, projenin birden fazla ülkede Ulusal Kalite Etiketi alması ve ilgili UDS’lerin aday göstermesiyle Avrupa Merkezî Destek Servisi tarafından verilir.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ETWINNING_QUALITY_CRITERIA.map((cr) => (
                  <div key={cr.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(qlChecklist[cr.id])}
                        onChange={(e) => setQlChecklist((prev) => ({ ...prev, [cr.id]: e.target.checked }))}
                        className="mt-1"
                      />
                      <div>
                        <div className="font-display font-bold text-sm text-slate-900 dark:text-white">{cr.name}</div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{cr.description}</p>
                      </div>
                    </label>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <strong>Kanıt Örnekleri:</strong> {cr.evidences.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Kalite Etiketi Hazırlık Kontrolü:{' '}
                  <span className="font-mono-tabular text-emerald-700 dark:text-emerald-400">
                    {Object.values(qlChecklist).filter(Boolean).length} / {ETWINNING_QUALITY_CRITERIA.length} kriter işaretlendi
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSection('erasmus');
                      setErasmusTab('evaluator');
                      setEvalMode('etwinning_ql');
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Yapay Zekâ Kalite Kontrolü
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportToPdf(
                        `eTwinning Dijital Portfolyo — ${activeEtw?.title || 'Proje Ozeti'}`,
                        `Hazirlayan: ${user?.displayName || 'Ogretmen'}`,
                        [
                          {
                            heading: '1. Kalite Etiketi Kriter Ozeti',
                            body: ETWINNING_QUALITY_CRITERIA.map(
                              (c) => `[${qlChecklist[c.id] ? 'HAZIR' : 'DEVAM'}] ${c.name}: ${c.evidences.join(', ')}`,
                            ).join('\n'),
                          },
                          {
                            heading: '2. Aylik Etkinlik ve Ortak Urunler',
                            body: monthlyPlan.map((m) => `${m.month} - ${m.activity} (${m.output})`).join('\n'),
                          },
                          {
                            heading: '3. Maarif Modeli Becerileri',
                            body: `${maarifSubject} (${maarifGrade}): ${selectedMaarifSkills.join(', ')}`,
                          },
                        ],
                        'etwinning-dijital-portfolyo.pdf',
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Dijital Portfolyo PDF İndir
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== SECTION 4: TÜBİTAK & TEKNOFEST COUNSELING ==================== */}
      {section === 'counseling' && (
        <div className="space-y-6">
          {/* Student Projects Under Mentorship */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  TÜBİTAK & TEKNOFEST Öğrenci Projeleri Danışmanlık Takibi
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Öğrencinin özgün metnini silmeden aşama bazlı yorum ve düzenleme önerisi bırakmak için projeyi açın.
                </p>
              </div>
            </div>
            {studentTrackedProjects.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Henüz bağlı TÜBİTAK veya TEKNOFEST projeniz yok. Öğrenciler davet koduyla projelerine katılabilir veya yukarıdan yeni bir proje başlatabilirsiniz.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {studentTrackedProjects.map((p) => (
                  <div key={p.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-xs text-slate-500">{p.programType} · İlerleme: %{p.progress}</div>
                    <div className="font-display font-bold text-slate-900 dark:text-white">{p.title}</div>
                    <div className="text-xs font-mono-tabular text-slate-500">Davet Kodu: {p.inviteCode || '—'}</div>
                    <button
                      type="button"
                      onClick={() => onOpenStudentProject(p.id)}
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      Proje Aşamalarını İncele & Geri Bildirim Yaz
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Scientific Research Methods Comparator */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Bilimsel Araştırma Yöntemleri Rehberi (TÜBİTAK 2204-A / 2204-B)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {RESEARCH_METHODS_GUIDE.map((m) => (
                <div key={m.name} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5">
                  <div className="font-display font-bold text-sm text-slate-900 dark:text-white">{m.name}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300"><strong>Amaç:</strong> {m.purpose}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300"><strong>Araçlar:</strong> {m.tools}</p>
                  <p className="text-xs text-blue-700 dark:text-blue-400"><strong>Uygunluk:</strong> {m.suitability}</p>
                </div>
              ))}
            </div>
          </div>

          {/* TEKNOFEST Engineering & Design Workshop */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  TEKNOFEST Mühendislik ve Tasarım Çalışma Alanı
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Teknik gereksinim, karar matrisi, malzeme listesi (BOM), test senaryoları ve hata kayıt defterini tek belgede dışa aktarın.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  exportToDocx(
                    'TEKNOFEST Mühendislik ve Tasarım Rapor Taslağı',
                    'ProjeLab Öğretmen Danışmanlık Atölyesi',
                    [
                      { heading: '1. Teknik Gereksinimler', body: engData.requirements },
                      { heading: '2. Tasarım Karar Matrisi', body: engData.decisionMatrix },
                      { heading: '3. Malzeme ve Bileşen Listesi (BOM)', body: engData.bom },
                      { heading: '4. Doğrulama ve Test Senaryoları', body: engData.tests },
                      { heading: '5. Hata ve İyileştirme Kayıtları (Bug Log)', body: engData.bugs },
                    ],
                    'teknofest-muhendislik-taslak.docx',
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Mühendislik Raporu (.docx)
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {(
                [
                  ['requirements', 'Teknik Gereksinimler'],
                  ['decisionMatrix', 'Tasarım Karar Matrisi'],
                  ['bom', 'Malzeme Listesi (BOM)'],
                  ['tests', 'Test Senaryoları'],
                  ['bugs', 'Hata ve Güvenlik Kayıtları'],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{label}</span>
                  <textarea
                    rows={3}
                    value={engData[k]}
                    onChange={(e) => setEngData((prev) => ({ ...prev, [k]: e.target.value }))}
                    className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Rubric-Based Student Growth Tracker (No Public Rankings) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Rubrik Tabanlı Öğrenci Gelişim Takibi
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Öğrencileri kamuya açık sıralamak yerine bireysel gelişim alanlarını ölçmek için özel öğretmen rubriği (1–5 ölçek).
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  exportToExcel(
                    rubricEntries.map((r) => ({
                      OgrenciTakmaAd: r.studentAlias,
                      Proje: r.projectTitle,
                      Problem: r.problem,
                      Yontem: r.method,
                      Ozgunluk: r.originality,
                      Veri: r.data,
                      Etik: r.ethics,
                      Sunum: r.presentation,
                      Not: r.note,
                    })),
                    'Rubrik_Gelisim',
                    'ogrenci-gelisim-rubrik.xlsx',
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Excel Raporu
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newRubric.studentAlias}
                    onChange={(e) => setNewRubric((r) => ({ ...r, studentAlias: e.target.value }))}
                    placeholder="Öğrenci / Takım Takma Adı"
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={newRubric.projectTitle}
                    onChange={(e) => setNewRubric((r) => ({ ...r, projectTitle: e.target.value }))}
                    placeholder="Proje Adı"
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['problem', 'Problem'],
                      ['method', 'Yöntem'],
                      ['originality', 'Özgünlük'],
                      ['data', 'Veri'],
                      ['ethics', 'Etik'],
                      ['presentation', 'Sunum'],
                    ] as const
                  ).map(([field, label]) => (
                    <label key={field} className="space-y-1">
                      <span className="text-slate-600 dark:text-slate-300">{label} (1–5)</span>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={newRubric[field]}
                        onChange={(e) =>
                          setNewRubric((r) => ({ ...r, [field]: Math.min(5, Math.max(1, Number(e.target.value) || 1)) }))
                        }
                        className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono-tabular"
                      />
                    </label>
                  ))}
                </div>
                <input
                  type="text"
                  value={newRubric.note}
                  onChange={(e) => setNewRubric((r) => ({ ...r, note: e.target.value }))}
                  placeholder="Gelişim önerisi ve geri bildirim notu"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newRubric.studentAlias.trim()) return;
                    setRubricEntries((prev) => [...prev, { ...newRubric, id: `r${Date.now()}` }]);
                    setNewRubric((r) => ({ ...r, studentAlias: '', projectTitle: '', note: '' }));
                  }}
                  className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold cursor-pointer"
                >
                  Değerlendirme Ekle
                </button>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rubricChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="Ortalama" fill="#0f766e" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== SECTION 5: INSTITUTIONAL PROJECT MANAGEMENT ==================== */}
      {section === 'institution' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Kurumsal Proje Koordinasyon Paneli
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Kurum: {institutionData?.institutionName || user?.institutionName || 'Kurum bilgisi hesap ayarlarından güncellenebilir'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const list = institutionData?.projects ?? projects;
                exportToDocx(
                  `Yıllık Kurumsal Proje Raporu — ${institutionData?.institutionName || user?.institutionName || 'Okul'}`,
                  `Rapor Tarihi: ${new Date().toLocaleDateString('tr-TR')}`,
                  [
                    {
                      heading: '1. Genel Özet',
                      body: `Toplam Proje: ${list.length}\nDanışman/Öğretmen Sayısı: ${institutionData?.advisors?.length ?? 1}`,
                    },
                    {
                      heading: '2. Yürütülen Projeler Listesi',
                      body:
                        list.map((p, i) => `${i + 1}. ${p.title} (${p.programType}) — İlerleme: %${p.progress}`).join('\n') ||
                        'Kayıtlı proje bulunamadı.',
                    },
                  ],
                  'yillik-kurumsal-proje-raporu.docx',
                );
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Yıllık Kurum Raporu İndir (.docx)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xs text-slate-500">Kurum Projeleri</div>
              <div className="font-mono-tabular text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {institutionData?.projects?.length ?? projects.length}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xs text-slate-500">Proje Danışmanları</div>
              <div className="font-mono-tabular text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {institutionData?.advisors?.length ?? (isEducator ? 1 : 0)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xs text-slate-500">Uluslararası Projeler (Erasmus+ / eTwinning)</div>
              <div className="font-mono-tabular text-2xl font-extrabold text-blue-700 dark:text-blue-400 mt-1">
                {(institutionData?.projects ?? projects).filter((p) => ['erasmus_ka122', 'erasmus_ka210', 'etwinning'].includes(p.programType)).length}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Kurum İçi Proje Arşivi
            </h3>
            {(institutionData?.projects ?? projects).length === 0 ? (
              <p className="text-sm text-slate-500">Henüz kurumsal proje kaydı bulunmuyor.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {(institutionData?.projects ?? projects).map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white">{p.title}</div>
                      <div className="text-xs text-slate-500">{p.programType} · {p.callYear} · {p.status}</div>
                    </div>
                    <span className="font-mono-tabular text-xs font-semibold text-slate-700 dark:text-slate-300">
                      %{p.progress}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
