import type { ProgramCallRecord, ProjectRecord, SiteSettingsRecord, UserProfile } from '../types/app.ts';

const CITY_COORDS: Record<string, { lat: number; lon: number }> = {
  Afyonkarahisar: { lat: 38.7507, lon: 30.5567 },
  Ankara: { lat: 39.9334, lon: 32.8597 },
  İstanbul: { lat: 41.0082, lon: 28.9784 },
  İzmir: { lat: 38.4237, lon: 27.1428 },
  Antalya: { lat: 36.8969, lon: 30.7133 },
  Bursa: { lat: 40.1885, lon: 29.061 },
  Konya: { lat: 37.8746, lon: 32.4932 },
  Eskişehir: { lat: 39.7767, lon: 30.5206 },
  Adana: { lat: 37.0, lon: 35.3213 },
  Trabzon: { lat: 41.0027, lon: 39.7168 },
  Gaziantep: { lat: 37.0662, lon: 37.3833 },
  Samsun: { lat: 41.2867, lon: 36.33 },
  Kayseri: { lat: 38.7312, lon: 35.4787 },
  Erzurum: { lat: 39.9055, lon: 41.2658 },
  Diyarbakır: { lat: 37.9144, lon: 40.2306 },
};

const WEATHER_DESC: Record<number, string> = {
  0: 'Açık',
  1: 'Az Bulutlu',
  2: 'Parçalı Bulutlu',
  3: 'Bulutlu',
  45: 'Sisli',
  51: 'Hafif Çiseleme',
  61: 'Yağmurlu',
  71: 'Kar Yağışlı',
  80: 'Sağanak',
  95: 'Gök Gürültülü',
};

const DEFAULT_CALLS: ProgramCallRecord[] = [
  {
    id: 1,
    programKey: 'tubitak_2204a',
    programName: 'TÜBİTAK 2204-A Lise Araştırma Projeleri',
    callYear: '2026–2027',
    deadline: '2027-01-22',
    timezone: 'TRT (UTC+3)',
    status: 'Hazırlık Dönemi',
    eligibilitySummary: 'Lise öğrencileri (bireysel veya en fazla 3 öğrenci + 1 danışman).',
    officialUrl: 'https://www.tubitak.gov.tr/',
    sourceUpdatedAt: '2026-12-01',
    budgetConfig: {},
    rubricConfig: {},
  },
  {
    id: 2,
    programKey: 'tubitak_2204b',
    programName: 'TÜBİTAK 2204-B Ortaokul Araştırma Projeleri',
    callYear: '2026–2027',
    deadline: '2027-02-12',
    timezone: 'TRT (UTC+3)',
    status: 'Hazırlık Dönemi',
    eligibilitySummary: '5–8. sınıf ortaokul öğrencileri.',
    officialUrl: 'https://www.tubitak.gov.tr/',
    sourceUpdatedAt: '2026-12-01',
    budgetConfig: {},
    rubricConfig: {},
  },
  {
    id: 3,
    programKey: 'teknofest',
    programName: 'TEKNOFEST Teknoloji Yarışmaları',
    callYear: '2026–2027',
    deadline: '2027-02-20',
    timezone: 'TRT (UTC+3)',
    status: 'Şartname İnceleme',
    eligibilitySummary: 'İlkokul, ortaokul, lise ve üniversite takımları (kategoriye göre).',
    officialUrl: 'https://www.teknofest.org/tr/yarismalar/',
    sourceUpdatedAt: '2026-12-01',
    budgetConfig: {},
    rubricConfig: {},
  },
  {
    id: 4,
    programKey: 'erasmus_ka122',
    programName: 'Erasmus+ KA122-SCH Okul Hareketliliği',
    callYear: '2026–2027',
    deadline: '2027-02-23',
    timezone: 'Brüksel Saati (CET)',
    status: '1. Çağrı Hazırlığı',
    eligibilitySummary: 'Akredite olmayan okullar için 6–18 ay personel ve öğrenci hareketliliği.',
    officialUrl: 'https://www.ua.gov.tr/',
    sourceUpdatedAt: '2026-12-01',
    budgetConfig: {
      individualSupport: { group1: 180, group2: 160, group3: 140 },
      travelStandard: { '100-499': 211, '500-1999': 309, '2000-2999': 395 },
      travelGreen: { '100-499': 285, '500-1999': 417, '2000-2999': 535 },
      courseFeePerDay: 80,
      courseFeeMaxDays: 10,
      orgSupportPerParticipant: 100,
      inclusionSupportPerParticipant: 125,
    },
    rubricConfig: {},
  },
  {
    id: 5,
    programKey: 'erasmus_ka210',
    programName: 'Erasmus+ KA210-SCH Küçük Ölçekli Ortaklıklar',
    callYear: '2026–2027',
    deadline: '2027-03-05',
    timezone: 'Brüksel Saati (CET)',
    status: '1. Çağrı Hazırlığı',
    eligibilitySummary: 'En az 2 program ülkesinden okul/kurum ortaklığı (30.000 € / 60.000 € götürü hibe).',
    officialUrl: 'https://www.ua.gov.tr/',
    sourceUpdatedAt: '2026-12-01',
    budgetConfig: { lumpSums: [30000, 60000] },
    rubricConfig: {},
  },
  {
    id: 6,
    programKey: 'etwinning',
    programName: 'eTwinning Avrupa Okul İş Birliği',
    callYear: '2026–2027',
    deadline: '2027-06-15',
    timezone: 'CET / TRT',
    status: 'Yıl Boyu Açık',
    eligibilitySummary: 'ESEP’e kayıtlı öğretmenlerin uluslararası okul ortaklıkları ve Kalite Etiketi.',
    officialUrl: 'https://school-education.ec.europa.eu/',
    sourceUpdatedAt: '2026-12-01',
    budgetConfig: {},
    rubricConfig: {},
  },
];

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
  announcements: [
    {
      id: 'ann-1',
      title: '2026–2027 Proje Hazırlık Dönemi Başladı',
      body: 'TÜBİTAK 2204-A/B, TEKNOFEST, Erasmus+ ve eTwinning atölyeleri güncel rehberlerle kullanıma hazır.',
      date: '2026-12-01',
      audience: 'Tümü',
    },
  ],
};

// In-memory active session (never persisted to storage)
let activeStandaloneUser: UserProfile | null = null;

function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(`projelab_static_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(`projelab_static_${key}`, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  if ((window as unknown as { __PROJELAB_STANDALONE__?: boolean }).__PROJELAB_STANDALONE__) return true;
  if (import.meta.env?.VITE_STATIC_MODE === 'true') return true;
  const host = window.location.hostname || '';
  if (host.endsWith('.github.io') || window.location.protocol === 'file:') return true;
  return false;
}

export async function handleStandaloneApi<T>(url: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  const parsed = new URL(url, 'http://localhost');
  const pathname = parsed.pathname;
  const body = typeof options.body === 'string' && options.body ? (JSON.parse(options.body) as Record<string, unknown>) : {};

  if (pathname === '/api/public/bootstrap') {
    const projects = readStore<ProjectRecord[]>('projects', []);
    const visits = readStore<number>('visits', 1);
    return {
      settings: readStore<SiteSettingsRecord>('settings', DEFAULT_SETTINGS),
      calls: readStore<ProgramCallRecord[]>('calls', DEFAULT_CALLS),
      stats: { totalVisitors: visits, todayVisitors: visits, totalProjects: projects.length },
      publicProjects: [],
      adminSetupRequired: false,
    } as T;
  }

  if (pathname === '/api/stats/visit') {
    const next = readStore<number>('visits', 0) + 1;
    writeStore('visits', next);
    return { ok: true } as T;
  }

  if (pathname === '/api/weather') {
    const city = parsed.searchParams.get('city') || 'Afyonkarahisar';
    const coords = CITY_COORDS[city] ?? CITY_COORDS['Afyonkarahisar'];
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Europe%2FIstanbul`,
      );
      const data = (await res.json()) as {
        current?: { temperature_2m?: number; relative_humidity_2m?: number; wind_speed_10m?: number; weather_code?: number };
      };
      return {
        city,
        temperature: Math.round(data.current?.temperature_2m ?? 12),
        humidity: Math.round(data.current?.relative_humidity_2m ?? 50),
        windSpeed: Math.round(data.current?.wind_speed_10m ?? 10),
        condition: WEATHER_DESC[data.current?.weather_code ?? 0] ?? 'Parçalı Bulutlu',
        source: 'Open-Meteo',
      } as T;
    } catch {
      return {
        city,
        temperature: 12,
        humidity: 55,
        windSpeed: 10,
        condition: 'Çevrim dışı önizleme',
        source: 'Yerel',
      } as T;
    }
  }

  if (
    pathname === '/api/auth/register-student' ||
    pathname === '/api/auth/register-teacher' ||
    pathname === '/api/auth/login' ||
    pathname === '/api/auth/admin-login' ||
    pathname === '/api/auth/admin-bootstrap'
  ) {
    const isAdmin = pathname === '/api/auth/admin-login' || pathname === '/api/auth/admin-bootstrap';
    const isTeacher = pathname === '/api/auth/register-teacher';
    const displayName = isAdmin
      ? 'Platform Yöneticisi (Yerel Mod)'
      : String(body['displayName'] || body['username'] || body['identifier'] || 'ProjeLab Kullanıcısı');
    activeStandaloneUser = {
      id: 1,
      uid: `static:${Date.now()}`,
      username: displayName,
      email: isTeacher ? String(body['email'] || '') : null,
      role: isAdmin ? 'admin' : isTeacher ? 'teacher' : 'student',
      verified: true,
      displayName,
      ageGroup: String(body['ageGroup'] || '11-13'),
      educationLevel: isAdmin ? 'Yönetici' : String(body['educationLevel'] || 'Ortaokul'),
      avatar: String(body['avatar'] || 'owl'),
      interests: Array.isArray(body['interests']) ? (body['interests'] as string[]) : [],
      parentConsent: Boolean(body['parentConsent']),
      branch: isTeacher ? String(body['branch'] || 'Eğitimci') : null,
      institutionName: isTeacher ? String(body['institutionName'] || 'Okul') : null,
      country: String(body['country'] || 'Türkiye'),
      projectExperience: isTeacher ? String(body['projectExperience'] || 'Deneyimli') : null,
      preferredPrograms: [],
      xp: 100,
      badges: ['Meraklı Kâşif'],
    };
    return { token: 'static-session', user: activeStandaloneUser, recoveryCode: 'YEREL-MOD' } as T;
  }

  if (pathname === '/api/auth/recover-password') {
    return { ok: true, message: 'Statik web modunda şifre sıfırlamaya gerek olmadan doğrudan giriş yapabilirsiniz.' } as T;
  }

  if (pathname === '/api/auth/me') {
    if (method === 'PATCH' && activeStandaloneUser) {
      activeStandaloneUser = { ...activeStandaloneUser, ...(body as Partial<UserProfile>) };
      return { user: activeStandaloneUser } as T;
    }
    if (method === 'DELETE') {
      activeStandaloneUser = null;
      return { ok: true } as T;
    }
    if (!activeStandaloneUser) throw new Error('Oturum açık değil.');
    return { user: activeStandaloneUser } as T;
  }

  if (pathname === '/api/auth/export-data') {
    return {
      exportedAt: new Date().toISOString(),
      profile: activeStandaloneUser,
      projects: readStore('projects', []),
      toolArtifacts: readStore('tools', []),
      notes: readStore('notes', ''),
    } as T;
  }

  if (pathname === '/api/projects') {
    const list = readStore<ProjectRecord[]>('projects', []);
    if (method === 'GET') return { projects: list } as T;
    if (method === 'POST') {
      const now = new Date().toISOString();
      const created: ProjectRecord = {
        id: Date.now(),
        ownerId: 1,
        advisorId: null,
        programType: String(body['programType'] || 'tubitak_2204b'),
        workspaceScope: String(body['workspaceScope'] || 'student'),
        title: String(body['title'] || 'Yeni Proje'),
        acronym: body['acronym'] ? String(body['acronym']) : null,
        summary: String(body['summary'] || ''),
        callYear: String(body['callYear'] || '2026'),
        category: String(body['category'] || ''),
        thematicArea: String(body['thematicArea'] || ''),
        projectKind: String(body['projectKind'] || 'Araştırma'),
        status: 'devam_ediyor',
        isPublic: false,
        publishConsents: { student: false, parent: false, teacher: false },
        inviteCode: `PLAB-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        institutionName: activeStandaloneUser?.institutionName ?? null,
        progress: 0,
        stageData: {},
        extraData: {},
        createdAt: now,
        updatedAt: now,
      };
      writeStore('projects', [created, ...list]);
      return { project: created } as T;
    }
  }

  if (pathname === '/api/projects/join') {
    const code = String(body['inviteCode'] || '').trim().toUpperCase();
    const list = readStore<ProjectRecord[]>('projects', []);
    const found = list.find((p) => p.inviteCode?.toUpperCase() === code);
    if (!found) throw new Error('Bu tarayıcıda eşleşen davet kodu bulunamadı.');
    return { project: found } as T;
  }

  if (pathname.startsWith('/api/projects/')) {
    const parts = pathname.split('/');
    const id = Number(parts[3]);
    const list = readStore<ProjectRecord[]>('projects', []);
    const tasksKey = `tasks_${id}`;
    const fbKey = `fb_${id}`;

    if (parts[4] === 'collab') {
      return {
        members: activeStandaloneUser
          ? [{ id: 1, userId: 1, memberRole: 'owner', displayName: activeStandaloneUser.displayName, role: activeStandaloneUser.role }]
          : [],
        tasks: readStore(tasksKey, []),
        feedback: readStore(fbKey, []),
      } as T;
    }
    if (parts[4] === 'tasks') {
      const tasks = readStore<Array<{ id: number; assigneeName: string; title: string; dueDate: string | null; status: string }>>(tasksKey, []);
      if (method === 'POST') {
        const created = {
          id: Date.now(),
          assigneeName: String(body['assigneeName'] || activeStandaloneUser?.displayName || 'Üye'),
          title: String(body['title'] || 'Görev'),
          dueDate: body['dueDate'] ? String(body['dueDate']) : null,
          status: 'bekliyor',
        };
        writeStore(tasksKey, [created, ...tasks]);
        return { task: created } as T;
      }
      if (method === 'PATCH' && parts[5]) {
        const tid = Number(parts[5]);
        const next = tasks.map((t) => (t.id === tid ? { ...t, status: String(body['status'] || t.status) } : t));
        writeStore(tasksKey, next);
        return { task: next.find((t) => t.id === tid) } as T;
      }
      if (method === 'DELETE' && parts[5]) {
        const tid = Number(parts[5]);
        writeStore(tasksKey, tasks.filter((t) => t.id !== tid));
        return { ok: true } as T;
      }
    }
    if (parts[4] === 'feedback' && method === 'POST') {
      const fbs = readStore<Array<Record<string, unknown>>>(fbKey, []);
      const created = {
        id: Date.now(),
        stageKey: String(body['stageKey'] || 's01_yarisma'),
        authorName: activeStandaloneUser?.displayName || 'Danışman',
        authorRole: activeStandaloneUser?.role || 'teacher',
        comment: String(body['comment'] || ''),
        suggestedText: body['suggestedText'] ? String(body['suggestedText']) : null,
        statusDecision: body['statusDecision'] ? String(body['statusDecision']) : null,
        createdAt: new Date().toISOString(),
      };
      writeStore(fbKey, [created, ...fbs]);
      return { feedback: created } as T;
    }
    if (method === 'PATCH') {
      const updated = list.map((p) => (p.id === id ? { ...p, ...(body as Partial<ProjectRecord>), updatedAt: new Date().toISOString() } : p));
      writeStore('projects', updated);
      return { project: updated.find((p) => p.id === id) } as T;
    }
    if (method === 'DELETE') {
      writeStore('projects', list.filter((p) => p.id !== id));
      return { ok: true } as T;
    }
  }

  if (pathname === '/api/tools' || pathname.startsWith('/api/tools/')) {
    const list = readStore<Array<Record<string, unknown>>>('tools', []);
    if (method === 'GET') return { artifacts: list } as T;
    if (method === 'POST') {
      const item = { id: Date.now(), ...body, updatedAt: new Date().toISOString() };
      writeStore('tools', [item, ...list]);
      return { artifact: item } as T;
    }
    if (method === 'DELETE') {
      const id = Number(pathname.split('/')[3]);
      writeStore('tools', list.filter((x) => Number(x['id']) !== id));
      return { ok: true } as T;
    }
  }

  if (pathname === '/api/notes') {
    if (method === 'GET') return { content: readStore<string>('notes', '') } as T;
    writeStore('notes', String(body['content'] ?? ''));
    return { ok: true } as T;
  }

  if (pathname === '/api/academy/progress') {
    const list = readStore<Array<Record<string, unknown>>>('academy', []);
    if (method === 'GET') return { progress: list } as T;
    const next = [body, ...list.filter((x) => x['moduleId'] !== body['moduleId'])];
    writeStore('academy', next);
    return { progress: body } as T;
  }

  if (pathname === '/api/events/saved' || pathname.startsWith('/api/events/saved/')) {
    const list = readStore<Array<{ eventId: string }>>('events', []);
    if (method === 'GET') return { events: list } as T;
    if (method === 'POST') {
      writeStore('events', [...list, body as { eventId: string }]);
      return { event: body } as T;
    }
    if (method === 'DELETE') {
      const eventId = pathname.split('/')[4];
      writeStore('events', list.filter((e) => e.eventId !== eventId));
      return { ok: true } as T;
    }
  }

  if (pathname === '/api/partners') {
    const defaults = [
      {
        id: 1,
        programType: 'erasmus_ka210',
        institutionName: 'Örnek Avrupa Ortaokulu (Örnek Profil)',
        country: 'İtalya',
        educationLevel: 'Ortaokul',
        topics: ['Yeşil Okullar', 'STEM'],
        description: 'Örnek profil: Çevre okuryazarlığı ve sürdürülebilir okul projeleri için ortaklık arayışı.',
        experienceLevel: 'Deneyimli',
        isSample: true,
      },
      {
        id: 2,
        programType: 'etwinning',
        institutionName: 'Örnek Dijital Lise (Örnek Profil)',
        country: 'Polonya',
        educationLevel: 'Lise',
        topics: ['Yapay Zekâ Okuryazarlığı', 'Dijital Vatandaşlık'],
        description: 'Örnek profil: Uluslararası karma öğrenci takımlarıyla dijital etik eTwinning projesi.',
        experienceLevel: 'Deneyimli',
        isSample: true,
      },
    ];
    const list = readStore('partners', defaults);
    if (method === 'GET') return { partners: list } as T;
    const item = { id: Date.now(), ...body, isSample: false };
    writeStore('partners', [item, ...list]);
    return { partner: item } as T;
  }

  if (pathname === '/api/contact') {
    const msgs = readStore<Array<Record<string, unknown>>>('messages', []);
    writeStore('messages', [{ id: Date.now(), ...body, createdAt: new Date().toISOString() }, ...msgs]);
    return { ok: true } as T;
  }

  if (pathname === '/api/institution/overview') {
    const list = readStore<ProjectRecord[]>('projects', []);
    return {
      institutionName: activeStandaloneUser?.institutionName || 'Kurum Çalışma Alanı',
      projects: list,
      advisors: activeStandaloneUser ? [activeStandaloneUser] : [],
      studentCount: 0,
    } as T;
  }

  if (pathname === '/api/admin/overview') {
    return {
      users: activeStandaloneUser ? [activeStandaloneUser] : [],
      calls: readStore<ProgramCallRecord[]>('calls', DEFAULT_CALLS),
      messages: readStore('messages', []),
      projects: readStore<ProjectRecord[]>('projects', []),
      settings: readStore<SiteSettingsRecord>('settings', DEFAULT_SETTINGS),
      totalVisits: readStore<number>('visits', 1),
      geminiConfigured: false,
    } as T;
  }

  if (pathname === '/api/admin/settings' && method === 'PATCH') {
    const next = { ...readStore<SiteSettingsRecord>('settings', DEFAULT_SETTINGS), ...(body as Partial<SiteSettingsRecord>) };
    writeStore('settings', next);
    return { settings: next } as T;
  }

  if (pathname.startsWith('/api/admin/calls/') && method === 'PATCH') {
    const id = Number(pathname.split('/')[4]);
    const calls = readStore<ProgramCallRecord[]>('calls', DEFAULT_CALLS);
    const updated = calls.map((c) => (c.id === id ? { ...c, ...(body as Partial<ProgramCallRecord>) } : c));
    writeStore('calls', updated);
    return { call: updated.find((c) => c.id === id) } as T;
  }

  if (pathname === '/api/ai/conversations') {
    return { conversations: [] } as T;
  }

  if (pathname.startsWith('/api/ai/')) {
    throw new Error(
      'GitHub Pages statik web barındırma ortamında arka uç sunucusu bulunmadığı için canlı Gemini yapay zekâ yanıtları yalnızca canlı uygulama sunucusunda çalışır.',
    );
  }

  return {} as T;
}
