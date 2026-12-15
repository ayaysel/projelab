import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import PptxGenJS from 'pptxgenjs';
import { and, desc, eq, inArray, or, sql } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import {
  academyProgress,
  aiConversations,
  contactMessages,
  partnerListings,
  programCalls,
  projectFeedback,
  projectMembers,
  projectTasks,
  projects,
  quickNotes,
  savedEvents,
  siteSettings,
  toolArtifacts,
  users,
  visitorLogs,
  type StageEntry,
} from './src/db/schema.ts';
import {
  hashPassword,
  optionalAuth,
  requireAuth,
  requireRoles,
  sanitizeUser,
  signLocalToken,
  verifyPassword,
  type AuthRequest,
} from './src/middleware/auth.ts';
import { anonymizeForAi, checkAiRateLimit, generateAiText } from './src/lib/gemini-server.ts';
import { TURKISH_CITIES } from './src/data/programs.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_CALLS = [
  {
    programKey: 'tubitak_2204a',
    programName: 'TÜBİTAK 2204-A Lise Araştırma Projeleri',
    callYear: '2026',
    deadline: '2027-01-22',
    timezone: 'Europe/Istanbul (TRT)',
    status: 'Hazırlık Dönemi',
    eligibilitySummary: 'Türkiye ve KKTC lise (9–12. sınıf) öğrencileri, en fazla 3 öğrenci + 1 danışman.',
    officialUrl: 'https://www.tubitak.gov.tr/',
    sourceUpdatedAt: '2026-12-01',
    budgetConfig: {},
    rubricConfig: { originality: 25, method: 20, consistency: 15, applicability: 15, ethics: 10, presentation: 15 },
  },
  {
    programKey: 'tubitak_2204b',
    programName: 'TÜBİTAK 2204-B Ortaokul Araştırma Projeleri',
    callYear: '2026',
    deadline: '2027-02-12',
    timezone: 'Europe/Istanbul (TRT)',
    status: 'Hazırlık Dönemi',
    eligibilitySummary: 'Ortaokul (5–8. sınıf) öğrencileri, en fazla 3 öğrenci + 1 danışman.',
    officialUrl: 'https://www.tubitak.gov.tr/',
    sourceUpdatedAt: '2026-12-01',
    budgetConfig: {},
    rubricConfig: { originality: 25, method: 20, consistency: 15, applicability: 15, ethics: 10, presentation: 15 },
  },
  {
    programKey: 'teknofest',
    programName: 'TEKNOFEST Teknoloji Yarışmaları',
    callYear: '2026',
    deadline: '2027-02-20',
    timezone: 'Europe/Istanbul (TRT)',
    status: 'Şartname İnceleme',
    eligibilitySummary: 'İlkokul, ortaokul, lise ve üniversite takımları (kategori bazlı şartname).',
    officialUrl: 'https://www.teknofest.org/tr/yarismalar/',
    sourceUpdatedAt: '2026-12-01',
    budgetConfig: {},
    rubricConfig: { problem: 20, engineering: 30, prototype: 25, applicability: 15, presentation: 10 },
  },
  {
    programKey: 'erasmus_ka122',
    programName: 'Erasmus+ KA122-SCH Kısa Dönemli Okul Hareketliliği',
    callYear: '2026',
    deadline: '2027-02-23',
    timezone: 'CET (12:00 Brüksel Saati)',
    status: '1. Çağrı Hazırlığı',
    eligibilitySummary: 'Akredite olmayan okul eğitimi kurumları; 6–18 ay, maks. 30 katılımcı.',
    officialUrl: 'https://www.ua.gov.tr/',
    sourceUpdatedAt: '2026-12-01',
    budgetConfig: {
      distanceBands: [
        { label: '10 – 99 km', standard: 28, green: 56 },
        { label: '100 – 499 km', standard: 211, green: 285 },
        { label: '500 – 1999 km', standard: 309, green: 417 },
        { label: '2000 – 2999 km', standard: 395, green: 535 },
        { label: '3000 – 3999 km', standard: 580, green: 785 },
        { label: '4000 – 7999 km', standard: 1188, green: 1188 },
      ],
      dailySupport: {
        group1: { staff: 191, pupilGroup: 86, label: 'Grup 1 (Norveç, Danimarka, Finlandiya, İrlanda, İsveç, İzlanda, Lihtenştayn, Lüksemburg)' },
        group2: { staff: 169, pupilGroup: 76, label: 'Grup 2 (Almanya, Avusturya, Belçika, Fransa, Hollanda, İspanya, İtalya, Portekiz, Yunanistan)' },
        group3: { staff: 148, pupilGroup: 67, label: 'Grup 3 (Bulgaristan, Çekya, Estonya, Hırvatistan, Litvanya, Macaristan, Polonya, Romanya, Slovakya)' },
      },
      orgSupportPerParticipant: 100,
      courseFeePerDay: 80,
      courseFeeMaxDays: 10,
      prepVisitUnit: 680,
      inclusionSupportOrgPerParticipant: 125,
      languageSupportPerParticipant: 150,
    },
    rubricConfig: { relevance: 30, design: 40, followup: 30 },
  },
  {
    programKey: 'erasmus_ka210',
    programName: 'Erasmus+ KA210-SCH Küçük Ölçekli Ortaklıklar',
    callYear: '2026',
    deadline: '2027-03-05',
    timezone: 'CET (12:00 Brüksel Saati)',
    status: '1. Çağrı Hazırlığı',
    eligibilitySummary: 'En az 2 farklı program ülkesinden kuruluşlar; 6–24 ay, 30.000 € veya 60.000 € götürü hibe.',
    officialUrl: 'https://erasmus-plus.ec.europa.eu/programme-guide',
    sourceUpdatedAt: '2026-12-01',
    budgetConfig: { lumpSums: [30000, 60000] },
    rubricConfig: { relevance: 30, design: 30, partnership: 20, impact: 20 },
  },
  {
    programKey: 'etwinning',
    programName: 'eTwinning Ulusal ve Uluslararası Okul Ortaklıkları',
    callYear: '2026',
    deadline: '2027-06-15',
    timezone: 'Europe/Istanbul (TRT)',
    status: 'Yıl Boyu Açık (Kalite Etiketi Haziran)',
    eligibilitySummary: 'ESEP onaylı tüm okul öğretmenleri; en az 2 kurucu öğretmen ile proje başlatılabilir.',
    officialUrl: 'https://school-education.ec.europa.eu/',
    sourceUpdatedAt: '2026-12-01',
    budgetConfig: {},
    rubricConfig: { collaboration: 20, technology: 20, pedagogy: 20, curriculum: 20, results: 20 },
  },
];

const SAMPLE_PARTNERS = [
  {
    programType: 'erasmus_ka210',
    institutionName: 'Örnek Kurum: Istituto Comprensivo Galileo (Örnek Profil)',
    country: 'İtalya',
    educationLevel: 'Ortaokul',
    topics: ['STEM ve STEAM eğitimi', 'Yeşil okullar', 'Dijital dönüşüm'],
    description: 'Bu kayıt platformun uluslararası ortak arama yapısını göstermek için eklenmiş ÖRNEK profildir. Gerçek kurum ortaklıkları için ESEP ve doğrulanmış öğretmen ilanlarını kullanınız.',
    experienceLevel: 'Deneyimli',
    isSample: true,
  },
  {
    programType: 'erasmus_ka122',
    institutionName: 'Örnek Kurum: Helsinki Nordic Learning Hub (Örnek Profil)',
    country: 'Finlandiya',
    educationLevel: 'İlkokul & Ortaokul',
    topics: ['Kapsayıcı eğitim', 'İşbaşı Gözlem (Job Shadowing)', 'Öğrenci iyi oluşu'],
    description: 'Örnek ev sahibi okul profili. Gerçek işbaşı gözlem başvuruları için ESEP üzerinden doğrulanmış okullarla iletişim kurunuz.',
    experienceLevel: 'Deneyimli',
    isSample: true,
  },
  {
    programType: 'etwinning',
    institutionName: 'Örnek Kurum: CEIP Sol y Ciencia (Örnek Profil)',
    country: 'İspanya',
    educationLevel: 'İlkokul',
    topics: ['Çevre ve iklim değişikliği', 'Dijital hikâye anlatımı', 'Kültürel miras'],
    description: 'Örnek eTwinning ortak profilidir. Doğrulanmış öğretmen hesapları yeni gerçek ortak arama ilanı ekleyebilir.',
    experienceLevel: 'İlk Kez Başvuran',
    isSample: true,
  },
];

async function ensureBootstrapData() {
  const existingSettings = await db.select().from(siteSettings).where(eq(siteSettings.id, 'global')).limit(1);
  if (!existingSettings[0]) {
    await db
      .insert(siteSettings)
      .values({
        id: 'global',
        platformName: 'ProjeLab – Fikirden Geleceğe',
        slogan: 'Hayal Et, Araştır, Tasarla, Üret!',
        aiDailyLimit: 40,
        announcements: [
          {
            id: 'ann-1',
            title: '2026–2027 Proje Hazırlık Dönemi Başladı',
            body: 'TÜBİTAK 2204-A/B, TEKNOFEST, Erasmus+ ve eTwinning proje sihirbazları güncel rehber yapısıyla aktif.',
            date: '2026-12-10',
            audience: 'Tüm Kullanıcılar',
          },
          {
            id: 'ann-2',
            title: 'Erasmus+ KA122-SCH ve KA210-SCH Çift Dilli Editör Yayında',
            body: 'Öğretmenler başvuru metinlerini Türkçe ve İngilizce olarak karşılaştırmalı düzenleyip Word/PDF olarak dışa aktarabilir.',
            date: '2026-12-12',
            audience: 'Öğretmenler',
          },
        ],
      })
      .onConflictDoNothing();
  }

  const existingCalls = await db.select({ id: programCalls.id }).from(programCalls).limit(1);
  if (!existingCalls[0]) {
    for (const c of DEFAULT_CALLS) {
      await db.insert(programCalls).values(c).onConflictDoNothing();
    }
  }

  const existingPartners = await db.select({ id: partnerListings.id }).from(partnerListings).limit(1);
  if (!existingPartners[0]) {
    for (const p of SAMPLE_PARTNERS) {
      await db.insert(partnerListings).values(p);
    }
  }
}

function generateInviteCode(): string {
  return `PLB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

async function canAccessProject(userId: number, userRole: string, projectId: number) {
  const rows = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
  const project = rows[0];
  if (!project) return { project: null, allowed: false, canEdit: false };
  if (userRole === 'admin') return { project, allowed: true, canEdit: true };
  if (project.ownerId === userId || project.advisorId === userId) {
    return { project, allowed: true, canEdit: true };
  }
  const membership = await db
    .select()
    .from(projectMembers)
    .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)))
    .limit(1);
  if (membership[0]) {
    return { project, allowed: true, canEdit: membership[0].canEdit };
  }
  return { project, allowed: false, canEdit: false };
}

async function awardXpAndBadge(userId: number, xpDelta: number, badge?: string) {
  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  const u = rows[0];
  if (!u) return;
  const nextBadges = Array.isArray(u.badges) ? [...u.badges] : [];
  if (badge && !nextBadges.includes(badge)) {
    nextBadges.push(badge);
  }
  await db
    .update(users)
    .set({ xp: u.xp + xpDelta, badges: nextBadges })
    .where(eq(users.id, userId));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // ==================== PUBLIC BOOTSTRAP & STATS ====================
  app.get('/api/public/bootstrap', async (_req, res) => {
    try {
      await ensureBootstrapData();
      const [settingsRow] = await db.select().from(siteSettings).where(eq(siteSettings.id, 'global')).limit(1);
      const calls = await db.select().from(programCalls).orderBy(programCalls.id);
      const today = new Date().toISOString().slice(0, 10);

      const [totalVisitsRow] = await db.select({ count: sql<number>`count(*)::int` }).from(visitorLogs);
      const [todayVisitsRow] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(visitorLogs)
        .where(eq(visitorLogs.visitDate, today));
      const [totalProjectsRow] = await db.select({ count: sql<number>`count(*)::int` }).from(projects);

      const publicProjects = await db
        .select({
          id: projects.id,
          title: projects.title,
          programType: projects.programType,
          category: projects.category,
          thematicArea: projects.thematicArea,
          projectKind: projects.projectKind,
          summary: projects.summary,
          progress: projects.progress,
          updatedAt: projects.updatedAt,
          authorAlias: users.displayName,
          educationLevel: users.educationLevel,
        })
        .from(projects)
        .innerJoin(users, eq(projects.ownerId, users.id))
        .where(eq(projects.isPublic, true))
        .orderBy(desc(projects.updatedAt))
        .limit(24);

      const hasAdminPasscodeEnv = Boolean(process.env['ADMIN_PASSCODE']?.trim());
      const hasClaimedAdmin = Boolean(settingsRow?.adminPasswordHash);

      res.json({
        settings: settingsRow
          ? {
              platformName: settingsRow.platformName,
              slogan: settingsRow.slogan,
              aiDailyLimit: settingsRow.aiDailyLimit,
              widgetsConfig: settingsRow.widgetsConfig,
              announcements: settingsRow.announcements,
            }
          : null,
        adminSetupRequired: !hasAdminPasscodeEnv && !hasClaimedAdmin,
        calls,
        stats: {
          totalVisitors: totalVisitsRow?.count ?? 0,
          todayVisitors: todayVisitsRow?.count ?? 0,
          totalProjects: totalProjectsRow?.count ?? 0,
        },
        publicProjects,
      });
    } catch (error) {
      console.error('Bootstrap error:', error);
      res.status(500).json({ error: 'Platform verileri yüklenemedi. Lütfen tekrar deneyin.' });
    }
  });

  app.post('/api/stats/visit', async (req, res) => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const rawKey = `${req.headers['user-agent'] ?? 'ua'}|${req.ip ?? 'ip'}|${req.body?.clientKey ?? 'anon'}`;
      const sessionHash = crypto.createHash('sha256').update(rawKey).digest('hex').slice(0, 32);
      await db.insert(visitorLogs).values({ visitDate: today, sessionHash }).onConflictDoNothing();

      const [totalVisitsRow] = await db.select({ count: sql<number>`count(*)::int` }).from(visitorLogs);
      const [todayVisitsRow] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(visitorLogs)
        .where(eq(visitorLogs.visitDate, today));
      const [totalProjectsRow] = await db.select({ count: sql<number>`count(*)::int` }).from(projects);

      res.json({
        totalVisitors: totalVisitsRow?.count ?? 0,
        todayVisitors: todayVisitsRow?.count ?? 0,
        totalProjects: totalProjectsRow?.count ?? 0,
      });
    } catch (error) {
      console.error('Visit counter error:', error);
      res.status(500).json({ error: 'Ziyaretçi verisi kaydedilemedi.' });
    }
  });

  // Real weather proxy with strict city allowlist (default: Afyonkarahisar)
  app.get('/api/weather', async (req, res) => {
    const requestedCity = String(req.query['city'] ?? 'Afyonkarahisar');
    const city = TURKISH_CITIES.find((c) => c.name.toLowerCase() === requestedCity.toLowerCase()) ?? TURKISH_CITIES[0];
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Europe%2FIstanbul`;
      const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) {
        res.status(502).json({ error: 'Hava durumu servisine şu an ulaşılamıyor.', city: city.name });
        return;
      }
      const data = (await response.json()) as {
        current?: {
          temperature_2m: number;
          relative_humidity_2m: number;
          weather_code: number;
          wind_speed_10m: number;
        };
      };
      if (!data.current) {
        res.status(502).json({ error: 'Hava durumu verisi alınamadı.', city: city.name });
        return;
      }
      const code = data.current.weather_code;
      let condition = 'Açık';
      if (code >= 1 && code <= 3) condition = 'Parçalı Bulutlu';
      else if (code >= 45 && code <= 48) condition = 'Sisli';
      else if (code >= 51 && code <= 67) condition = 'Yağmurlu';
      else if (code >= 71 && code <= 77) condition = 'Karlı';
      else if (code >= 80 && code <= 82) condition = 'Sağanak Yağışlı';
      else if (code >= 95) condition = 'Gök Gürültülü';

      res.json({
        city: city.name,
        temperature: Math.round(data.current.temperature_2m),
        humidity: data.current.relative_humidity_2m,
        windSpeed: Math.round(data.current.wind_speed_10m),
        condition,
        source: 'Open-Meteo',
      });
    } catch {
      res.status(503).json({ error: 'Hava durumu servisine bağlanılamadı.', city: city.name });
    }
  });

  app.post('/api/contact', async (req, res) => {
    try {
      const senderName = String(req.body?.senderName ?? '').trim();
      const senderEmail = String(req.body?.senderEmail ?? '').trim();
      const subject = String(req.body?.subject ?? '').trim();
      const message = String(req.body?.message ?? '').trim();
      if (!senderName || !senderEmail || !subject || message.length < 10) {
        res.status(400).json({ error: 'Lütfen tüm alanları eksiksiz doldurun (mesaj en az 10 karakter olmalıdır).' });
        return;
      }
      await db.insert(contactMessages).values({ senderName, senderEmail, subject, message });
      res.status(201).json({ ok: true, message: 'Mesajınız güvenli biçimde kaydedildi.' });
    } catch (error) {
      console.error('Contact error:', error);
      res.status(500).json({ error: 'Mesaj gönderilemedi.' });
    }
  });

  // ==================== AUTHENTICATION ====================
  app.post('/api/auth/register-student', async (req, res) => {
    try {
      const username = String(req.body?.username ?? '').trim().toLowerCase();
      const password = String(req.body?.password ?? '');
      const ageGroup = String(req.body?.ageGroup ?? '11-13');
      const educationLevel = String(req.body?.educationLevel ?? 'Ortaokul');
      const avatar = String(req.body?.avatar ?? 'owl');
      const interests = Array.isArray(req.body?.interests) ? req.body.interests.map(String).slice(0, 10) : [];
      const parentConsent = Boolean(req.body?.parentConsent);

      if (!/^[a-z0-9_çğıöşü]{3,24}$/i.test(username)) {
        res.status(400).json({ error: 'Takma ad 3–24 karakter olmalı, yalnızca harf, rakam ve alt çizgi içermelidir.' });
        return;
      }
      if (password.length < 6) {
        res.status(400).json({ error: 'Şifre en az 6 karakter olmalıdır.' });
        return;
      }
      if ((ageGroup === '7-10' || ageGroup === '11-13') && !parentConsent) {
        res.status(400).json({ error: '14 yaş altı öğrenciler için veli/vasi onayı kutucuğu işaretlenmelidir.' });
        return;
      }

      const existing = await db.select({ id: users.id }).from(users).where(eq(users.username, username)).limit(1);
      if (existing[0]) {
        res.status(409).json({ error: 'Bu takma ad zaten kullanılıyor. Lütfen başka bir takma ad seçin.' });
        return;
      }

      const recoveryCode = `KURTAR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const uid = `student:${crypto.randomUUID()}`;

      const [created] = await db
        .insert(users)
        .values({
          uid,
          username,
          displayName: String(req.body?.username ?? username).trim(),
          passwordHash: hashPassword(password),
          recoveryCodeHash: hashPassword(recoveryCode),
          role: 'student',
          verified: true,
          ageGroup: ['7-10', '11-13', '14-16', '17-19'].includes(ageGroup) ? ageGroup : '11-13',
          educationLevel,
          avatar,
          interests,
          parentConsent,
          xp: 50,
          badges: ['Meraklı Kâşif'],
        })
        .returning();

      const token = signLocalToken({ userId: created.id, uid: created.uid, role: created.role });
      res.status(201).json({ token, user: sanitizeUser(created), recoveryCode });
    } catch (error) {
      console.error('Register student error:', error);
      res.status(500).json({ error: 'Öğrenci kaydı tamamlanamadı.' });
    }
  });

  app.post('/api/auth/register-teacher', async (req, res) => {
    try {
      const displayName = String(req.body?.displayName ?? '').trim();
      const email = String(req.body?.email ?? '').trim().toLowerCase();
      const password = String(req.body?.password ?? '');
      const branch = String(req.body?.branch ?? '').trim();
      const educationLevel = String(req.body?.educationLevel ?? 'Ortaokul').trim();
      const institutionName = String(req.body?.institutionName ?? '').trim();
      const country = String(req.body?.country ?? 'Türkiye').trim();
      const projectExperience = String(req.body?.projectExperience ?? 'Başlangıç').trim();
      const interests = Array.isArray(req.body?.interests) ? req.body.interests.map(String).slice(0, 12) : [];
      const preferredPrograms = Array.isArray(req.body?.preferredPrograms)
        ? req.body.preferredPrograms.map(String).slice(0, 8)
        : [];
      const requestedRole = req.body?.isInstitutionAdmin ? 'institution_admin' : 'teacher';

      if (!displayName || !email.includes('@') || password.length < 6 || !branch || !institutionName) {
        res.status(400).json({ error: 'Ad/görünen ad, geçerli e-posta, şifre (en az 6 karakter), branş ve kurum adı zorunludur.' });
        return;
      }

      const existing = await db.select({ id: users.id }).from(users).where(eq(users.username, email)).limit(1);
      if (existing[0]) {
        res.status(409).json({ error: 'Bu e-posta adresi ile kayıtlı bir öğretmen hesabı zaten mevcut.' });
        return;
      }

      const recoveryCode = `OGRETMEN-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const uid = `teacher:${crypto.randomUUID()}`;

      const [created] = await db
        .insert(users)
        .values({
          uid,
          username: email,
          email,
          displayName,
          passwordHash: hashPassword(password),
          recoveryCodeHash: hashPassword(recoveryCode),
          role: requestedRole,
          verified: true, // Standard verified educator workflow; admin can also manage verification
          ageGroup: '17-19',
          educationLevel,
          avatar: 'compass',
          branch,
          institutionName,
          country,
          projectExperience,
          interests,
          preferredPrograms,
          xp: 100,
          badges: ['Proje Danışmanı'],
        })
        .returning();

      const token = signLocalToken({ userId: created.id, uid: created.uid, role: created.role });
      res.status(201).json({ token, user: sanitizeUser(created), recoveryCode });
    } catch (error) {
      console.error('Register teacher error:', error);
      res.status(500).json({ error: 'Öğretmen kaydı tamamlanamadı.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const identifier = String(req.body?.identifier ?? '').trim().toLowerCase();
      const password = String(req.body?.password ?? '');
      if (!identifier || !password) {
        res.status(400).json({ error: 'Kullanıcı adı/e-posta ve şifre gereklidir.' });
        return;
      }

      const rows = await db
        .select()
        .from(users)
        .where(or(eq(users.username, identifier), eq(users.email, identifier)))
        .limit(1);
      const user = rows[0];
      if (!user || !verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
        return;
      }

      const token = signLocalToken({ userId: user.id, uid: user.uid, role: user.role });
      res.json({ token, user: sanitizeUser(user) });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Giriş yapılamadı.' });
    }
  });

  app.post('/api/auth/recover-password', async (req, res) => {
    try {
      const identifier = String(req.body?.identifier ?? '').trim().toLowerCase();
      const recoveryCode = String(req.body?.recoveryCode ?? '').trim();
      const newPassword = String(req.body?.newPassword ?? '');
      if (!identifier || !recoveryCode || newPassword.length < 6) {
        res.status(400).json({ error: 'Kullanıcı adı, kurtarma kodu ve yeni şifre (en az 6 karakter) gereklidir.' });
        return;
      }
      const rows = await db
        .select()
        .from(users)
        .where(or(eq(users.username, identifier), eq(users.email, identifier)))
        .limit(1);
      const user = rows[0];
      if (!user || !verifyPassword(recoveryCode, user.recoveryCodeHash)) {
        res.status(401).json({ error: 'Kurtarma kodu veya kullanıcı bilgisi doğrulanamadı.' });
        return;
      }
      await db
        .update(users)
        .set({ passwordHash: hashPassword(newPassword) })
        .where(eq(users.id, user.id));
      res.json({ ok: true, message: 'Şifreniz başarıyla güncellendi. Yeni şifrenizle giriş yapabilirsiniz.' });
    } catch (error) {
      console.error('Recover password error:', error);
      res.status(500).json({ error: 'Şifre kurtarma işlemi başarısız oldu.' });
    }
  });

  app.post('/api/auth/admin-bootstrap', async (req, res) => {
    try {
      await ensureBootstrapData();
      if (process.env['ADMIN_PASSCODE']?.trim()) {
        res.status(403).json({ error: 'Yönetici parolası sunucu ortam değişkeni ile yapılandırılmış.' });
        return;
      }
      const [settingsRow] = await db.select().from(siteSettings).where(eq(siteSettings.id, 'global')).limit(1);
      if (settingsRow?.adminPasswordHash) {
        res.status(409).json({ error: 'Yönetici parolası daha önce tanımlanmış.' });
        return;
      }
      const password = String(req.body?.password ?? '');
      if (password.length < 8) {
        res.status(400).json({ error: 'Yönetici parolası en az 8 karakter olmalıdır.' });
        return;
      }
      await db
        .update(siteSettings)
        .set({ adminPasswordHash: hashPassword(password), updatedAt: new Date() })
        .where(eq(siteSettings.id, 'global'));

      const existingAdmin = await db.select().from(users).where(eq(users.uid, 'local:admin')).limit(1);
      let adminUser = existingAdmin[0];
      if (!adminUser) {
        const inserted = await db
          .insert(users)
          .values({
            uid: 'local:admin',
            username: 'yonetici',
            displayName: 'Platform Yöneticisi',
            role: 'admin',
            verified: true,
            ageGroup: '17-19',
            educationLevel: 'Yönetici',
            avatar: 'compass',
            institutionName: 'ProjeLab Merkez',
          })
          .returning();
        adminUser = inserted[0];
      }
      const token = signLocalToken({ userId: adminUser.id, uid: adminUser.uid, role: 'admin' });
      res.status(201).json({ token, user: sanitizeUser(adminUser) });
    } catch (error) {
      console.error('Admin bootstrap error:', error);
      res.status(500).json({ error: 'Yönetici kurulumu tamamlanamadı.' });
    }
  });

  app.post('/api/auth/admin-login', async (req, res) => {
    try {
      await ensureBootstrapData();
      const passcode = String(req.body?.passcode ?? '');
      if (!passcode) {
        res.status(400).json({ error: 'Yönetici parolası gereklidir.' });
        return;
      }
      const envPasscode = process.env['ADMIN_PASSCODE']?.trim();
      let valid = false;
      if (envPasscode) {
        const a = Buffer.from(passcode);
        const b = Buffer.from(envPasscode);
        valid = a.length === b.length && crypto.timingSafeEqual(a, b);
      } else {
        const [settingsRow] = await db.select().from(siteSettings).where(eq(siteSettings.id, 'global')).limit(1);
        valid = verifyPassword(passcode, settingsRow?.adminPasswordHash ?? null);
      }
      if (!valid) {
        res.status(401).json({ error: 'Yönetici parolası hatalı.' });
        return;
      }

      const existingAdmin = await db.select().from(users).where(eq(users.uid, 'local:admin')).limit(1);
      let adminUser = existingAdmin[0];
      if (!adminUser) {
        const inserted = await db
          .insert(users)
          .values({
            uid: 'local:admin',
            username: 'yonetici',
            displayName: 'Platform Yöneticisi',
            role: 'admin',
            verified: true,
            ageGroup: '17-19',
            educationLevel: 'Yönetici',
            avatar: 'compass',
            institutionName: 'ProjeLab Merkez',
          })
          .returning();
        adminUser = inserted[0];
      }
      const token = signLocalToken({ userId: adminUser.id, uid: adminUser.uid, role: 'admin' });
      res.json({ token, user: sanitizeUser(adminUser) });
    } catch (error) {
      console.error('Admin login error:', error);
      res.status(500).json({ error: 'Yönetici girişi yapılamadı.' });
    }
  });

  app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
    res.json({ user: req.authUser });
  });

  app.patch('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.authUser!.id;
      const updates: Partial<typeof users.$inferInsert> = {};
      if (typeof req.body?.displayName === 'string' && req.body.displayName.trim()) {
        updates.displayName = req.body.displayName.trim().slice(0, 60);
      }
      if (typeof req.body?.ageGroup === 'string' && ['7-10', '11-13', '14-16', '17-19'].includes(req.body.ageGroup)) {
        updates.ageGroup = req.body.ageGroup;
      }
      if (typeof req.body?.educationLevel === 'string') {
        updates.educationLevel = req.body.educationLevel.trim().slice(0, 40);
      }
      if (typeof req.body?.avatar === 'string') {
        updates.avatar = req.body.avatar.trim().slice(0, 30);
      }
      if (Array.isArray(req.body?.interests)) {
        updates.interests = req.body.interests.map(String).slice(0, 12);
      }
      if (typeof req.body?.branch === 'string') {
        updates.branch = req.body.branch.trim().slice(0, 60);
      }
      if (typeof req.body?.institutionName === 'string') {
        updates.institutionName = req.body.institutionName.trim().slice(0, 120);
      }
      if (typeof req.body?.country === 'string') {
        updates.country = req.body.country.trim().slice(0, 60);
      }
      // Note: role cannot be escalated via profile update!
      const [updated] = await db.update(users).set(updates).where(eq(users.id, userId)).returning();
      res.json({ user: sanitizeUser(updated) });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Hesap ayarları güncellenemedi.' });
    }
  });

  app.get('/api/auth/export-data', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.authUser!.id;
      const myProjects = await db.select().from(projects).where(eq(projects.ownerId, userId));
      const myTools = await db.select().from(toolArtifacts).where(eq(toolArtifacts.userId, userId));
      const myProgress = await db.select().from(academyProgress).where(eq(academyProgress.userId, userId));
      const myNotes = await db.select().from(quickNotes).where(eq(quickNotes.userId, userId));
      const myChats = await db.select().from(aiConversations).where(eq(aiConversations.userId, userId));
      res.json({
        exportedAt: new Date().toISOString(),
        profile: req.authUser,
        projects: myProjects,
        toolArtifacts: myTools,
        academyProgress: myProgress,
        notes: myNotes,
        aiConversations: myChats,
      });
    } catch (error) {
      console.error('Export user data error:', error);
      res.status(500).json({ error: 'Veri dışa aktarımı başarısız oldu.' });
    }
  });

  app.delete('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      await db.delete(users).where(eq(users.id, req.authUser!.id));
      res.json({ ok: true });
    } catch (error) {
      console.error('Delete account error:', error);
      res.status(500).json({ error: 'Hesap silinemedi.' });
    }
  });

  // ==================== PROJECTS & COLLABORATION ====================
  app.get('/api/projects', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = req.authUser!;
      const memberRows = await db
        .select({ projectId: projectMembers.projectId })
        .from(projectMembers)
        .where(eq(projectMembers.userId, user.id));
      const memberProjectIds = memberRows.map((r) => r.projectId);

      const conditions = [eq(projects.ownerId, user.id), eq(projects.advisorId, user.id)];
      if (memberProjectIds.length > 0) {
        conditions.push(inArray(projects.id, memberProjectIds));
      }

      const rows = await db
        .select()
        .from(projects)
        .where(or(...conditions))
        .orderBy(desc(projects.updatedAt));

      res.json({ projects: rows });
    } catch (error) {
      console.error('List projects error:', error);
      res.status(500).json({ error: 'Projeler yüklenemedi.' });
    }
  });

  app.post('/api/projects', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = req.authUser!;
      const programType = String(req.body?.programType ?? 'tubitak_2204b');
      const title = String(req.body?.title ?? '').trim();
      if (!title) {
        res.status(400).json({ error: 'Proje başlığı gereklidir.' });
        return;
      }

      // Enforce separation: Students cannot create Erasmus+ teacher projects
      if (user.role === 'student' && (programType === 'erasmus_ka122' || programType === 'erasmus_ka210')) {
        res.status(403).json({ error: 'Erasmus+ proje taslakları yalnızca doğrulanmış öğretmen hesapları tarafından oluşturulabilir.' });
        return;
      }

      const workspaceScope =
        programType === 'erasmus_ka122' || programType === 'erasmus_ka210'
          ? 'teacher_erasmus'
          : programType === 'etwinning'
            ? 'teacher_etwinning'
            : user.role === 'teacher' || user.role === 'institution_admin'
              ? 'shared_mentored'
              : 'student';

      const inviteCode = generateInviteCode();
      const [created] = await db
        .insert(projects)
        .values({
          ownerId: user.id,
          advisorId: user.role === 'teacher' || user.role === 'institution_admin' ? user.id : null,
          programType,
          workspaceScope,
          title,
          acronym: req.body?.acronym ? String(req.body.acronym).trim().slice(0, 24) : null,
          summary: String(req.body?.summary ?? ''),
          callYear: String(req.body?.callYear ?? '2026'),
          category: String(req.body?.category ?? ''),
          thematicArea: String(req.body?.thematicArea ?? ''),
          projectKind: String(req.body?.projectKind ?? 'arastirma'),
          status: 'taslak',
          inviteCode,
          institutionName: user.institutionName ?? null,
          stageData: {},
          extraData: (req.body?.extraData as Record<string, unknown>) ?? {},
        })
        .returning();

      await db.insert(projectMembers).values({
        projectId: created.id,
        userId: user.id,
        memberRole: user.role === 'teacher' ? 'advisor' : 'owner',
        canEdit: true,
      });

      await awardXpAndBadge(user.id, 50, created.thematicArea.toLowerCase().includes('çevre') ? 'Çevre Kahramanı' : 'Problem Avcısı');
      res.status(201).json({ project: created });
    } catch (error) {
      console.error('Create project error:', error);
      res.status(500).json({ error: 'Proje oluşturulamadı.' });
    }
  });

  app.post('/api/projects/join', requireAuth, async (req: AuthRequest, res) => {
    try {
      const code = String(req.body?.inviteCode ?? '').trim().toUpperCase();
      if (!code) {
        res.status(400).json({ error: 'Davet kodu gereklidir.' });
        return;
      }
      const rows = await db.select().from(projects).where(eq(projects.inviteCode, code)).limit(1);
      const project = rows[0];
      if (!project) {
        res.status(404).json({ error: 'Bu davet koduna ait bir proje bulunamadı.' });
        return;
      }
      if (req.authUser!.role === 'student' && project.workspaceScope === 'teacher_erasmus') {
        res.status(403).json({ error: 'Öğrenci hesapları Erasmus+ öğretmen başvuru taslaklarına katılamaz.' });
        return;
      }
      const memberRole = req.authUser!.role === 'teacher' ? 'advisor' : 'member';
      await db
        .insert(projectMembers)
        .values({
          projectId: project.id,
          userId: req.authUser!.id,
          memberRole,
          canEdit: true,
        })
        .onConflictDoNothing();

      if (memberRole === 'advisor' && !project.advisorId) {
        await db.update(projects).set({ advisorId: req.authUser!.id }).where(eq(projects.id, project.id));
      }
      res.json({ project });
    } catch (error) {
      console.error('Join project error:', error);
      res.status(500).json({ error: 'Projeye katılınamadı.' });
    }
  });

  app.patch('/api/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const projectId = Number(req.params['id']);
      const access = await canAccessProject(req.authUser!.id, req.authUser!.role, projectId);
      if (!access.project || !access.allowed || !access.canEdit) {
        res.status(403).json({ error: 'Bu projeyi düzenleme yetkiniz yok.' });
        return;
      }

      const updates: Partial<typeof projects.$inferInsert> = { updatedAt: new Date() };
      if (typeof req.body?.title === 'string' && req.body.title.trim()) updates.title = req.body.title.trim();
      if (typeof req.body?.acronym === 'string') updates.acronym = req.body.acronym.trim().slice(0, 24);
      if (typeof req.body?.summary === 'string') updates.summary = req.body.summary;
      if (typeof req.body?.category === 'string') updates.category = req.body.category;
      if (typeof req.body?.thematicArea === 'string') updates.thematicArea = req.body.thematicArea;
      if (typeof req.body?.projectKind === 'string') updates.projectKind = req.body.projectKind;
      if (typeof req.body?.status === 'string') updates.status = req.body.status;
      if (typeof req.body?.callYear === 'string') updates.callYear = req.body.callYear;
      if (typeof req.body?.progress === 'number') {
        updates.progress = Math.max(0, Math.min(100, Math.round(req.body.progress)));
      }
      if (req.body?.stageData && typeof req.body.stageData === 'object') {
        updates.stageData = req.body.stageData as Record<string, StageEntry>;
      }
      if (req.body?.extraData && typeof req.body.extraData === 'object') {
        updates.extraData = {
          ...(access.project.extraData ?? {}),
          ...(req.body.extraData as Record<string, unknown>),
        };
      }
      if (req.body?.publishConsents && typeof req.body.publishConsents === 'object') {
        const c = req.body.publishConsents as { student?: boolean; parent?: boolean; teacher?: boolean };
        const consents = {
          student: Boolean(c.student),
          parent: Boolean(c.parent),
          teacher: Boolean(c.teacher),
        };
        updates.publishConsents = consents;
        // Strict consent gate for gallery publication
        updates.isPublic = Boolean(req.body?.isPublic) && consents.student && consents.parent && consents.teacher;
      } else if (typeof req.body?.isPublic === 'boolean') {
        const consents = access.project.publishConsents;
        updates.isPublic = req.body.isPublic && consents.student && consents.parent && consents.teacher;
      }

      const [updated] = await db.update(projects).set(updates).where(eq(projects.id, projectId)).returning();

      if (updates.progress && updates.progress >= 75) {
        await awardXpAndBadge(req.authUser!.id, 40, 'Genç Mucit');
      } else if (updates.progress && updates.progress >= 30) {
        await awardXpAndBadge(req.authUser!.id, 15, 'Fikir Mimarı');
      }

      res.json({ project: updated });
    } catch (error) {
      console.error('Update project error:', error);
      res.status(500).json({ error: 'Proje kaydedilemedi.' });
    }
  });

  app.delete('/api/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const projectId = Number(req.params['id']);
      const rows = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
      if (!rows[0] || (rows[0].ownerId !== req.authUser!.id && req.authUser!.role !== 'admin')) {
        res.status(403).json({ error: 'Yalnızca proje sahibi projeyi silebilir.' });
        return;
      }
      await db.delete(projects).where(eq(projects.id, projectId));
      res.json({ ok: true });
    } catch (error) {
      console.error('Delete project error:', error);
      res.status(500).json({ error: 'Proje silinemedi.' });
    }
  });

  app.get('/api/projects/:id/collab', requireAuth, async (req: AuthRequest, res) => {
    try {
      const projectId = Number(req.params['id']);
      const access = await canAccessProject(req.authUser!.id, req.authUser!.role, projectId);
      if (!access.allowed) {
        res.status(403).json({ error: 'Erişim izniniz yok.' });
        return;
      }
      const members = await db
        .select({
          id: projectMembers.id,
          userId: projectMembers.userId,
          memberRole: projectMembers.memberRole,
          canEdit: projectMembers.canEdit,
          displayName: users.displayName,
          role: users.role,
          avatar: users.avatar,
        })
        .from(projectMembers)
        .innerJoin(users, eq(projectMembers.userId, users.id))
        .where(eq(projectMembers.projectId, projectId));

      const tasks = await db
        .select()
        .from(projectTasks)
        .where(eq(projectTasks.projectId, projectId))
        .orderBy(desc(projectTasks.createdAt));

      const feedback = await db
        .select()
        .from(projectFeedback)
        .where(eq(projectFeedback.projectId, projectId))
        .orderBy(desc(projectFeedback.createdAt));

      res.json({ members, tasks, feedback });
    } catch (error) {
      console.error('Collab fetch error:', error);
      res.status(500).json({ error: 'Takım verileri yüklenemedi.' });
    }
  });

  app.post('/api/projects/:id/tasks', requireAuth, async (req: AuthRequest, res) => {
    try {
      const projectId = Number(req.params['id']);
      const access = await canAccessProject(req.authUser!.id, req.authUser!.role, projectId);
      if (!access.allowed) {
        res.status(403).json({ error: 'Yetkisiz erişim.' });
        return;
      }
      const title = String(req.body?.title ?? '').trim();
      if (!title) {
        res.status(400).json({ error: 'Görev başlığı gereklidir.' });
        return;
      }
      const [task] = await db
        .insert(projectTasks)
        .values({
          projectId,
          assigneeName: String(req.body?.assigneeName ?? req.authUser!.displayName).trim(),
          title,
          description: String(req.body?.description ?? ''),
          dueDate: req.body?.dueDate ? String(req.body.dueDate) : null,
          status: 'todo',
          createdBy: req.authUser!.id,
        })
        .returning();
      res.status(201).json({ task });
    } catch (error) {
      console.error('Create task error:', error);
      res.status(500).json({ error: 'Görev eklenemedi.' });
    }
  });

  app.patch('/api/projects/:id/tasks/:taskId', requireAuth, async (req: AuthRequest, res) => {
    try {
      const projectId = Number(req.params['id']);
      const taskId = Number(req.params['taskId']);
      const access = await canAccessProject(req.authUser!.id, req.authUser!.role, projectId);
      if (!access.allowed) {
        res.status(403).json({ error: 'Yetkisiz erişim.' });
        return;
      }
      const status = String(req.body?.status ?? 'todo');
      const [updated] = await db
        .update(projectTasks)
        .set({ status })
        .where(and(eq(projectTasks.id, taskId), eq(projectTasks.projectId, projectId)))
        .returning();
      if (status === 'done') {
        await awardXpAndBadge(req.authUser!.id, 25);
      }
      res.json({ task: updated });
    } catch (error) {
      console.error('Update task error:', error);
      res.status(500).json({ error: 'Görev güncellenemedi.' });
    }
  });

  app.post('/api/projects/:id/feedback', requireAuth, async (req: AuthRequest, res) => {
    try {
      const projectId = Number(req.params['id']);
      const access = await canAccessProject(req.authUser!.id, req.authUser!.role, projectId);
      if (!access.allowed || !access.project) {
        res.status(403).json({ error: 'Yetkisiz erişim.' });
        return;
      }
      const stageKey = String(req.body?.stageKey ?? 'genel');
      const comment = String(req.body?.comment ?? '').trim();
      const suggestedText = req.body?.suggestedText ? String(req.body.suggestedText).trim() : null;
      const statusDecision = req.body?.statusDecision ? String(req.body.statusDecision) : null;
      if (!comment) {
        res.status(400).json({ error: 'Yorum metni gereklidir.' });
        return;
      }

      const [created] = await db
        .insert(projectFeedback)
        .values({
          projectId,
          stageKey,
          authorId: req.authUser!.id,
          authorName: req.authUser!.displayName,
          authorRole: req.authUser!.role,
          comment,
          suggestedText,
          statusDecision,
        })
        .returning();

      // Update stage status if advisor made a status decision, WITHOUT overwriting student original text!
      if (statusDecision && (req.authUser!.role === 'teacher' || req.authUser!.role === 'admin')) {
        const nextStageData = { ...(access.project.stageData ?? {}) };
        const existingStage = nextStageData[stageKey] ?? {
          content: '',
          status: 'devam_ediyor',
          checklist: [],
          updatedAt: new Date().toISOString(),
        };
        nextStageData[stageKey] = {
          ...existingStage,
          status: statusDecision as StageEntry['status'],
          updatedAt: new Date().toISOString(),
        };
        await db
          .update(projects)
          .set({ stageData: nextStageData, updatedAt: new Date() })
          .where(eq(projects.id, projectId));
      }

      res.status(201).json({ feedback: created });
    } catch (error) {
      console.error('Feedback error:', error);
      res.status(500).json({ error: 'Geri bildirim kaydedilemedi.' });
    }
  });

  // ==================== TOOLS, ACADEMY, NOTES, EVENTS ====================
  app.get('/api/tools', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await db
        .select()
        .from(toolArtifacts)
        .where(eq(toolArtifacts.userId, req.authUser!.id))
        .orderBy(desc(toolArtifacts.updatedAt));
      res.json({ artifacts: rows });
    } catch (error) {
      console.error('Tools list error:', error);
      res.status(500).json({ error: 'Araç kayıtları yüklenemedi.' });
    }
  });

  app.post('/api/tools', requireAuth, async (req: AuthRequest, res) => {
    try {
      const toolType = String(req.body?.toolType ?? '').trim();
      const title = String(req.body?.title ?? '').trim();
      const data = (req.body?.data as Record<string, unknown>) ?? {};
      const projectId = req.body?.projectId ? Number(req.body.projectId) : null;
      const existingId = req.body?.id ? Number(req.body.id) : null;

      if (!toolType || !title) {
        res.status(400).json({ error: 'Araç türü ve çalışma başlığı gereklidir.' });
        return;
      }

      if (existingId) {
        const [updated] = await db
          .update(toolArtifacts)
          .set({ title, data, projectId, updatedAt: new Date() })
          .where(and(eq(toolArtifacts.id, existingId), eq(toolArtifacts.userId, req.authUser!.id)))
          .returning();
        if (updated) {
          res.json({ artifact: updated });
          return;
        }
      }

      const [created] = await db
        .insert(toolArtifacts)
        .values({
          userId: req.authUser!.id,
          projectId,
          toolType,
          title,
          data,
        })
        .returning();

      const badge =
        toolType === 'code_sandbox'
          ? 'Kodlama Ustası'
          : toolType === 'chart' || toolType === 'stats' || toolType === 'data_table'
            ? 'Veri Dedektifi'
            : toolType === 'poster' || toolType === 'slides'
              ? 'Sunum Ustası'
              : undefined;
      await awardXpAndBadge(req.authUser!.id, 30, badge);
      res.status(201).json({ artifact: created });
    } catch (error) {
      console.error('Save tool artifact error:', error);
      res.status(500).json({ error: 'Araç çalışması kaydedilemedi.' });
    }
  });

  app.delete('/api/tools/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      await db
        .delete(toolArtifacts)
        .where(and(eq(toolArtifacts.id, Number(req.params['id'])), eq(toolArtifacts.userId, req.authUser!.id)));
      res.json({ ok: true });
    } catch (error) {
      console.error('Delete tool error:', error);
      res.status(500).json({ error: 'Kayıt silinemedi.' });
    }
  });

  app.get('/api/academy/progress', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await db
        .select()
        .from(academyProgress)
        .where(eq(academyProgress.userId, req.authUser!.id));
      res.json({ progress: rows });
    } catch (error) {
      console.error('Academy progress error:', error);
      res.status(500).json({ error: 'Eğitim ilerlemesi yüklenemedi.' });
    }
  });

  app.post('/api/academy/progress', requireAuth, async (req: AuthRequest, res) => {
    try {
      const moduleId = String(req.body?.moduleId ?? '').trim();
      const track = String(req.body?.track ?? 'student');
      const completedLessons = Array.isArray(req.body?.completedLessons)
        ? req.body.completedLessons.map(String)
        : [];
      const quizScore = Number(req.body?.quizScore ?? 0);
      const completed = Boolean(req.body?.completed);

      const [row] = await db
        .insert(academyProgress)
        .values({
          userId: req.authUser!.id,
          moduleId,
          track,
          completedLessons,
          quizScore,
          completed,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [academyProgress.userId, academyProgress.moduleId],
          set: { completedLessons, quizScore, completed, updatedAt: new Date() },
        })
        .returning();

      if (completed) {
        await awardXpAndBadge(req.authUser!.id, 60, 'Genç Araştırmacı');
      }
      res.json({ progress: row });
    } catch (error) {
      console.error('Save academy progress error:', error);
      res.status(500).json({ error: 'Eğitim ilerlemesi kaydedilemedi.' });
    }
  });

  app.get('/api/notes', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await db.select().from(quickNotes).where(eq(quickNotes.userId, req.authUser!.id)).limit(1);
      res.json({ content: rows[0]?.content ?? '' });
    } catch {
      res.status(500).json({ error: 'Notlar yüklenemedi.' });
    }
  });

  app.put('/api/notes', requireAuth, async (req: AuthRequest, res) => {
    try {
      const content = String(req.body?.content ?? '').slice(0, 15000);
      const existing = await db.select().from(quickNotes).where(eq(quickNotes.userId, req.authUser!.id)).limit(1);
      if (existing[0]) {
        await db.update(quickNotes).set({ content, updatedAt: new Date() }).where(eq(quickNotes.id, existing[0].id));
      } else {
        await db.insert(quickNotes).values({ userId: req.authUser!.id, content });
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Not kaydedilemedi.' });
    }
  });

  app.get('/api/events/saved', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await db.select().from(savedEvents).where(eq(savedEvents.userId, req.authUser!.id));
      res.json({ events: rows });
    } catch {
      res.status(500).json({ error: 'Takvim kayıtları yüklenemedi.' });
    }
  });

  app.post('/api/events/saved', requireAuth, async (req: AuthRequest, res) => {
    try {
      const eventId = String(req.body?.eventId ?? '').trim();
      const title = String(req.body?.title ?? '').trim();
      const eventDate = String(req.body?.eventDate ?? '').trim();
      const program = String(req.body?.program ?? '').trim();
      const [row] = await db
        .insert(savedEvents)
        .values({ userId: req.authUser!.id, eventId, title, eventDate, program })
        .onConflictDoNothing()
        .returning();
      res.status(201).json({ event: row });
    } catch {
      res.status(500).json({ error: 'Etkinlik takvime eklenemedi.' });
    }
  });

  app.delete('/api/events/saved/:eventId', requireAuth, async (req: AuthRequest, res) => {
    try {
      await db
        .delete(savedEvents)
        .where(and(eq(savedEvents.userId, req.authUser!.id), eq(savedEvents.eventId, String(req.params['eventId']))));
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Etkinlik kaldırılamadı.' });
    }
  });

  // ==================== INTERNATIONAL PARTNER FINDER ====================
  app.get('/api/partners', async (_req, res) => {
    try {
      await ensureBootstrapData();
      const rows = await db.select().from(partnerListings).orderBy(desc(partnerListings.createdAt));
      res.json({ partners: rows });
    } catch {
      res.status(500).json({ error: 'Ortak ilanları yüklenemedi.' });
    }
  });

  app.post(
    '/api/partners',
    requireAuth,
    requireRoles('teacher', 'institution_admin', 'admin'),
    async (req: AuthRequest, res) => {
      try {
        if (!req.authUser!.verified) {
          res.status(403).json({ error: 'Ortak arama ilanı yayımlamak için doğrulanmış öğretmen hesabı gerekir.' });
          return;
        }
        const programType = String(req.body?.programType ?? 'etwinning');
        const institutionName = String(req.body?.institutionName ?? req.authUser!.institutionName ?? '').trim();
        const country = String(req.body?.country ?? req.authUser!.country ?? 'Türkiye').trim();
        const educationLevel = String(req.body?.educationLevel ?? req.authUser!.educationLevel ?? 'Ortaokul').trim();
        const description = String(req.body?.description ?? '').trim();
        const experienceLevel = String(req.body?.experienceLevel ?? 'Deneyimli');
        const topics = Array.isArray(req.body?.topics) ? req.body.topics.map(String).slice(0, 8) : [];

        if (!institutionName || !description) {
          res.status(400).json({ error: 'Kurum adı ve ortaklık açıklaması gereklidir.' });
          return;
        }

        const [created] = await db
          .insert(partnerListings)
          .values({
            userId: req.authUser!.id,
            programType,
            institutionName,
            country,
            educationLevel,
            topics,
            description,
            experienceLevel,
            isSample: false,
          })
          .returning();

        res.status(201).json({ partner: created });
      } catch (error) {
        console.error('Create partner listing error:', error);
        res.status(500).json({ error: 'Ortaklık ilanı oluşturulamadı.' });
      }
    },
  );

  // ==================== AI ENDPOINTS (SERVER-SIDE GEMINI) ====================
  app.get('/api/ai/conversations', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await db
        .select()
        .from(aiConversations)
        .where(eq(aiConversations.userId, req.authUser!.id))
        .orderBy(desc(aiConversations.updatedAt))
        .limit(25);
      res.json({ conversations: rows });
    } catch {
      res.status(500).json({ error: 'Sohbet geçmişi yüklenemedi.' });
    }
  });

  app.post('/api/ai/chat', optionalAuth, async (req: AuthRequest, res) => {
    const rateKey = req.authUser ? `u:${req.authUser.id}` : `ip:${req.ip}`;
    const limitCheck = checkAiRateLimit(rateKey, 45);
    if (!limitCheck.allowed) {
      res.status(429).json({ error: 'Saatlik yapay zekâ kullanım sınırına ulaştınız. Lütfen biraz sonra tekrar deneyin.' });
      return;
    }

    try {
      const assistantType = String(req.body?.assistantType ?? 'student_assistant');
      const message = String(req.body?.message ?? '').trim();
      const ageGroup = String(req.body?.ageGroup ?? req.authUser?.ageGroup ?? '11-13');
      const programContext = String(req.body?.programContext ?? 'TÜBİTAK / TEKNOFEST');
      const stageContext = String(req.body?.stageContext ?? '');
      const history = Array.isArray(req.body?.history) ? req.body.history : [];

      if (!message) {
        res.status(400).json({ error: 'Mesaj boş olamaz.' });
        return;
      }

      const ageToneMap: Record<string, string> = {
        '7-10': 'İlkokul (7–10 yaş) düzeyinde çok sade, kısa cümlelerle, sıcak ve teşvik edici bir Türkçe kullan.',
        '11-13': 'Ortaokul (11–13 yaş) düzeyinde açık, merak uyandıran ve adım adım yönlendiren bir Türkçe kullan.',
        '14-16': 'Lise (14–16 yaş) düzeyinde bilimsel araştırma ve mühendislik kavramlarını öğreten yapılandırılmış bir Türkçe kullan.',
        '17-19': 'İleri düzey (17–19 yaş) akademik araştırma, teknik tasarım ve eleştirel değerlendirme dili kullan.',
      };

      let systemInstruction = '';
      if (assistantType === 'erasmus_mentor') {
        systemInstruction = `Sen "Erasmus+ Proje Mentorü" adlı uluslararası eğitim projeleri danışmanısın.
Odak program: ${programContext} (KA122-SCH ve KA210-SCH okul eğitimi).
Kurallar:
1. Yanıtlarını güncel Erasmus+ Program Rehberi, Erasmus Kalite Standartları ve Türkiye Ulusal Ajansı (https://www.ua.gov.tr/) / Avrupa Komisyonu (https://erasmus-plus.ec.europa.eu/programme-guide) ilkelerine dayandır ve ilgili resmî kaynak bağlantısını belirt.
2. KA122-SCH (hareketlilik, birim maliyet) ile KA210-SCH (küçük ölçekli ortaklık, 30.000 €/60.000 € götürü hibe) kurallarını asla birbirine karıştırma.
3. Kurum adına sahte deneyim, yapılmamış anket sonucu, sahte ortak kurum veya doğrulanmamış istatistik ASLA üretme.
4. Gerektiğinde hem Türkçe hem İngilizce başvuru dili önerileri sun.
5. Değerlendirmelerinin resmî Ulusal Ajans sonucu olmadığını hatırlat.`;
      } else if (assistantType === 'etwinning_mentor') {
        systemInstruction = `Sen "eTwinning Yapay Zekâ Danışmanı"sın.
Kurallar:
1. Öğretmenlere eTwinning proje planlama, uluslararası karma öğrenci grupları, ortak ürünler, Türkiye Yüzyılı Maarif Modeli uyumu, e-güvenlik ve Ulusal/Avrupa Kalite Etiketi hazırlığında rehberlik et.
2. Gerçekleştirilmemiş etkinlikleri yapılmış gibi gösterme; sahte anket sonucu, sahte öğrenci çalışması veya sahte kalite etiketi kanıtı ASLA üretme.
3. Resmî müfredatta olmayan uydurma kazanım kodları yazma.
4. Öğrenci güvenliği, veli onamı ve telif haklarını gözet; resmî çalışma alanı olarak TwinSpace / ESEP’i (https://school-education.ec.europa.eu/) referans göster.`;
      } else if (assistantType === 'teacher_mentor') {
        systemInstruction = `Sen "ProjeLab Öğretmen Proje Mentorü"sün.
Seçili program bağlamı: ${programContext}.
Kurallar:
1. TÜBİTAK 2204-A, 2204-B, TEKNOFEST, Erasmus+ KA122-SCH, KA210-SCH ve eTwinning rehberlerini birbirine karıştırmadan, seçili programın kriterlerine göre danışmanlık ver.
2. Öğretmenlerin öğrencilere rehberlik etmesini kolaylaştır; öğrencinin özgün katkısını koruyacak pedagojik sorular öner.
3. Sahte akademik makale, DOI, istatistik veya deney sonucu ASLA üretme. Resmî kaynak bağlantılarını paylaş.`;
      } else {
        systemInstruction = `Sen "Proje Asistanım" adlı eğitsel yapay zekâ proje rehberisin.
Hedef yaş grubu: ${ageGroup}. ${ageToneMap[ageGroup] ?? ageToneMap['11-13']}
Proje bağlamı: ${programContext}. ${stageContext ? `Mevcut aşama: ${stageContext}.` : ''}
KRİTİK KURALLAR:
1. Öğrencinin yerine bütün projeyi, raporu veya ödevi ASLA hazır yazma. Bunun yerine öğrenciyi düşündüren 2–3 yönlendirici soru sor, somut ipuçları ve küçük adımlar ver.
2. Gerçekte olmayan akademik makale, DOI numarası, kaynakça, deney sonucu veya anket istatistiği ASLA uydurma.
3. Elektrik, pil, lehim, kimyasal madde, kesici alet, yüksek ısı veya biyolojik materyal geçen her konuda yaşa uygun net GÜVENLİK UYARISI yap ve yetişkin/danışman gözetimi gerektiğini vurgula.
4. Öğrenci kişisel bilgi (ad-soyad, telefon, adres, T.C. kimlik) paylaşırsa paylaşmaması gerektiğini nazikçe hatırlat.`;
      }

      const reply = await generateAiText({ systemInstruction, prompt: message, history });

      // Persist conversation if authenticated
      if (req.authUser) {
        const nowIso = new Date().toISOString();
        const convId = req.body?.conversationId ? Number(req.body.conversationId) : null;
        const nextMessages = [
          ...history.slice(-14),
          { role: 'user' as const, text: anonymizeForAi(message), createdAt: nowIso },
          { role: 'model' as const, text: reply, createdAt: nowIso },
        ];
        if (convId) {
          await db
            .update(aiConversations)
            .set({ messages: nextMessages, updatedAt: new Date() })
            .where(and(eq(aiConversations.id, convId), eq(aiConversations.userId, req.authUser.id)));
          res.json({ reply, conversationId: convId, remaining: limitCheck.remaining });
          return;
        }
        const [saved] = await db
          .insert(aiConversations)
          .values({
            userId: req.authUser.id,
            assistantType,
            programContext,
            title: anonymizeForAi(message).slice(0, 60),
            messages: nextMessages,
          })
          .returning();
        res.json({ reply, conversationId: saved.id, remaining: limitCheck.remaining });
        return;
      }

      res.json({ reply, remaining: limitCheck.remaining });
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (msg === 'GEMINI_UNCONFIGURED') {
        res.status(503).json({
          error: 'Yapay zekâ servisi (GEMINI_API_KEY) henüz yapılandırılmamış. Yönetici ayarlarından API bağlantısını kontrol ediniz.',
        });
        return;
      }
      console.error('AI chat error:', error);
      res.status(502).json({ error: 'Yapay zekâ danışmanından yanıt alınamadı. Lütfen kısa süre sonra tekrar deneyin.' });
    }
  });

  app.post('/api/ai/ideas', optionalAuth, async (req: AuthRequest, res) => {
    const rateKey = req.authUser ? `u:${req.authUser.id}` : `ip:${req.ip}`;
    if (!checkAiRateLimit(rateKey, 45).allowed) {
      res.status(429).json({ error: 'Saatlik yapay zekâ sınırına ulaştınız.' });
      return;
    }
    try {
      const mode = String(req.body?.mode ?? 'student');
      const params = req.body?.params ?? {};
      const systemInstruction =
        mode === 'etwinning'
          ? 'Sen deneyimli bir eTwinning pedagoji danışmanısın. Öğretmenin seçtiği parametrelere göre 3 özgün, gerçek uluslararası öğrenci iş birliğine dayalı eTwinning proje fikri üret. Her fikirde: Başlık & Akronim, Problem/Tema, Öğrenme Hedefleri, Aylık Etkinlik Akışı, Ortak Ürün, Web 2.0 Önerileri ve E-Güvenlik Notu yer alsın. Fikirlerin özgünlüğünün garanti olmadığını ve benzer projelerin ESEP’te araştırılması gerektiğini belirt.'
          : 'Sen ProjeLab Akıllı Proje Fikri Rehberisin. Öğrencinin kademesine, bütçesine, malzemelerine ve süresine uygun 3 farklı proje araştırma yönü öner. Her öneride: 1) Problem, 2) Hedef Kitle, 3) Olası Çözüm Yaklaşımı, 4) Kullanılabilecek Teknolojiler/Araçlar, 5) Zorluk Seviyesi, 6) Tahmini Maliyet Aralığı, 7) Güvenlik/Etik Riskler, 8) Araştırılabilecek Güvenilir Kaynak Türleri (sahte makale uydurma!) yer alsın. Sonunda bu fikirlerin başlangıç ilhamı olduğunu, özgünlük garantisi vermediğini ve öğrencinin literatür tarayarak kendi özgün katkısını geliştirmesi gerektiğini vurgula.';

      const reply = await generateAiText({
        systemInstruction,
        prompt: `Kullanıcı tercihleri: ${JSON.stringify(params)}`,
      });
      res.json({ result: reply });
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (msg === 'GEMINI_UNCONFIGURED') {
        res.status(503).json({ error: 'Yapay zekâ API bağlantısı kurulmadığı için fikir üretilemedi.' });
        return;
      }
      res.status(502).json({ error: 'Proje fikirleri oluşturulurken hata oluştu.' });
    }
  });

  app.post('/api/ai/evaluate', optionalAuth, async (req: AuthRequest, res) => {
    const rateKey = req.authUser ? `u:${req.authUser.id}` : `ip:${req.ip}`;
    if (!checkAiRateLimit(rateKey, 45).allowed) {
      res.status(429).json({ error: 'Saatlik yapay zekâ sınırına ulaştınız.' });
      return;
    }
    try {
      const evalMode = String(req.body?.evalMode ?? 'student_jury'); // student_jury | erasmus_ka122 | erasmus_ka210 | etwinning_ql
      const projectTitle = String(req.body?.title ?? '');
      const program = String(req.body?.program ?? '');
      const content = String(req.body?.content ?? '').trim();
      const studentAnswer = String(req.body?.studentAnswer ?? '').trim();

      if (!content) {
        res.status(400).json({ error: 'Değerlendirilecek proje içeriği boş olamaz.' });
        return;
      }

      let systemInstruction = '';
      if (evalMode === 'erasmus_ka122' || evalMode === 'erasmus_ka210') {
        const rubric =
          evalMode === 'erasmus_ka122'
            ? 'KA122-SCH Rubriği: Uygunluk (30 puan), Proje Tasarımının Kalitesi (40 puan), Takip Eylemleri ve Etki (30 puan).'
            : 'KA210-SCH Rubriği: Uygunluk (30 puan), Proje Tasarımı ve Uygulama Kalitesi (30 puan), Ortaklık ve İş Birliği Kalitesi (20 puan), Etki ve Yaygınlaştırma (20 puan).';
        systemInstruction = `Sen Erasmus+ Sanal Uzman Değerlendirme sistemisin (${rubric}).
Her kriter için ayrı başlık altında şunları yaz:
- Tahmini Ön Değerlendirme Puanı (yüzdelik/puan aralığı)
- Güçlü Yönler
- Zayıf Yönler ve Eksik Bilgiler
- Tutarsız İfadeler ve Kanıt Gerektiren Bölümler
- Öncelikli Düzeltme Önerileri
En başta ve en sonda bu değerlendirmenin resmî Ulusal Ajans değerlendirmesi olmadığını ve hibe garantisi sağlamadığını açıkça belirt.`;
      } else if (evalMode === 'etwinning_ql') {
        systemInstruction = `Sen eTwinning Ulusal Kalite Etiketi Öz Değerlendirme Rehberisin.
5 temel kriter (Ortak Okullar Arasındaki İş Birliği, Teknolojinin Uygun ve Güvenli Kullanımı, Pedagojik Yaklaşımlar, Öğretim Programıyla Bütünleşme, Proje Sonuçları ve Belgeleme) açısından güçlü yönleri, eksik kanıtları ve geliştirme önerilerini sun. Bu incelemenin resmî değerlendirme olmadığını ve kalite etiketi garantisi vermediğini açıkça belirt.`;
      } else {
        systemInstruction = `Sen ProjeLab Sanal Jüri Üyesisin (${program}).
11 değerlendirme alanına (Problem Tanımının Açıklığı, Amaç, Bilimsel Dayanak, Özgün Değer, Yöntemin Uygunluğu, Uygulanabilirlik, Veri ve Bulgular, Toplumsal/Çevresel Katkı, Bilimsel Etik, Raporlama, Sunum Becerisi) göre:
1. Her alan için güçlü yönleri ve geliştirilmesi gereken noktaları özetle.
2. Öğrenciye gerçek bir yarışma jürisi gibi 4 zorlayıcı ama yapıcı JÜRİ SORUSU yönelt.
3. Eğer öğrenci bir soruya yanıt verdiyse yanıtını bilimsel tutarlılık ve netlik açısından değerlendir.
En başta bu değerlendirmenin resmî TÜBİTAK veya TEKNOFEST jüri sonucu olmadığını açıkça belirt.`;
      }

      const prompt = `Proje Başlığı: ${projectTitle}\nProgram: ${program}\nİçerik:\n${content}${
        studentAnswer ? `\n\nÖğrencinin Jüri Sorusuna Yanıtı:\n${studentAnswer}` : ''
      }`;
      const reply = await generateAiText({ systemInstruction, prompt });
      res.json({ evaluation: reply });
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (msg === 'GEMINI_UNCONFIGURED') {
        res.status(503).json({ error: 'Yapay zekâ API bağlantısı kurulmadığı için sanal değerlendirme çalıştırılamadı.' });
        return;
      }
      res.status(502).json({ error: 'Sanal değerlendirme sırasında hata oluştu.' });
    }
  });

  app.post('/api/ai/form-assist', optionalAuth, async (req: AuthRequest, res) => {
    const rateKey = req.authUser ? `u:${req.authUser.id}` : `ip:${req.ip}`;
    if (!checkAiRateLimit(rateKey, 45).allowed) {
      res.status(429).json({ error: 'Saatlik yapay zekâ sınırına ulaştınız.' });
      return;
    }
    try {
      const action = String(req.body?.action ?? 'improve'); // improve | translate_en | translate_tr | shorten | grammar | check_consistency
      const text = String(req.body?.text ?? '').trim();
      const charLimit = Number(req.body?.charLimit ?? 2500);
      const fieldTitle = String(req.body?.fieldTitle ?? '');

      if (!text) {
        res.status(400).json({ error: 'Düzenlenecek metin boş olamaz.' });
        return;
      }

      const actionMap: Record<string, string> = {
        improve: 'Metni anlamını, gerçek kurum bilgilerini ve bilimsel doğruluğunu bozmadan daha akıcı, kurumsal ve akademik bir başvuru diline uyarla. Yeni/uydurma bilgi ekleme.',
        translate_en: 'Metni Avrupa Komisyonu Erasmus+ / eTwinning başvuru terminolojisine uygun, doğru ve doğal akademik İngilizceye çevir. Kurumun gerçek verilerini koru.',
        translate_tr: 'Metni doğal, akıcı ve kurumsal Türkçeye çevir.',
        shorten: `Metni temel mesajı ve somut verileri koruyarak kesinlikle ${charLimit} karakterin altında olacak şekilde kısalt.`,
        grammar: 'Metindeki Türkçe/İngilizce dil bilgisi, yazım ve anlatım bozukluklarını düzelt; düzeltilmiş metni ve kısa değişiklik notunu ver.',
        check_consistency: 'Metnin bu başlıkta ölçülen kriterlerle tutarlılığını, eksiklerini ve güçlendirme önerilerini maddeler hâlinde analiz et.',
      };

      const reply = await generateAiText({
        systemInstruction: `Sen Erasmus+ ve akademik proje başvuru editörüsün. Bölüm: ${fieldTitle}. ${actionMap[action] ?? actionMap['improve']} Kullanıcı onaylamadan önceki özgün metni bozacak uydurma deneyimler ekleme. Yalnızca önerilen metni/analizi döndür.`,
        prompt: text,
      });
      res.json({ suggestion: reply });
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (msg === 'GEMINI_UNCONFIGURED') {
        res.status(503).json({ error: 'Yapay zekâ API bağlantısı kurulmadığı için editör yardımcısı çalıştırılamadı.' });
        return;
      }
      res.status(502).json({ error: 'Metin önerisi oluşturulamadı.' });
    }
  });

  app.post('/api/ai/recommend-program', optionalAuth, async (req: AuthRequest, res) => {
    const rateKey = req.authUser ? `u:${req.authUser.id}` : `ip:${req.ip}`;
    if (!checkAiRateLimit(rateKey, 45).allowed) {
      res.status(429).json({ error: 'Saatlik yapay zekâ sınırına ulaştınız.' });
      return;
    }
    try {
      const idea = String(req.body?.idea ?? '').trim();
      const targetGroup = String(req.body?.targetGroup ?? '');
      const hasPartners = String(req.body?.hasPartners ?? '');
      if (!idea) {
        res.status(400).json({ error: 'Lütfen proje fikrinizi veya çözmek istediğiniz problemi yazın.' });
        return;
      }
      const reply = await generateAiText({
        systemInstruction: `Sen ProjeLab Akıllı Program Uygunluk ve Karşılaştırma Sistemisin.
Kullanıcının proje fikrini şu 6 program açısından karşılaştır:
1. TÜBİTAK 2204-A (Lise Araştırma)
2. TÜBİTAK 2204-B (Ortaokul Araştırma)
3. TEKNOFEST (Teknoloji & Mühendislik Takımları)
4. Erasmus+ KA122-SCH (Okul Hareketliliği)
5. Erasmus+ KA210-SCH (Küçük Ölçekli Uluslararası Ortaklık)
6. eTwinning (Uluslararası Okul İş Birliği)

Ölçütler: Amaç, hedef kitle, araştırma/teknik niteliği, uluslararası iş birliği, öğretmen mesleki gelişimi, proje süresi ve beklenen çıktılar.
En uygun 1–2 programı gerekçeleriyle öner; aynı fikir farklı programlara uyarlanacaksa amaç ve yöntemin nasıl farklılaştırılması gerektiğini açıkla.
Sonunda ÇİFTE FİNANSMAN YASAĞI, ÖZGÜNLÜK ve EŞ ZAMANLI BAŞVURU kuralları ile güncel uygunluk şartlarının resmî rehberden doğrulanması gerektiğini mutlaka hatırlat.`,
        prompt: `Proje Fikri/Problem: ${idea}\nHedef Kitle: ${targetGroup}\nYabancı Ortak Durumu: ${hasPartners}`,
      });
      res.json({ recommendation: reply });
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (msg === 'GEMINI_UNCONFIGURED') {
        res.status(503).json({ error: 'Yapay zekâ API bağlantısı kurulmadığı için program karşılaştırması yapılamadı.' });
        return;
      }
      res.status(502).json({ error: 'Program uygunluk analizi başarısız oldu.' });
    }
  });

  // ==================== PPTX SERVER EXPORT ====================
  app.post('/api/export/pptx', optionalAuth, async (req, res) => {
    try {
      const title = String(req.body?.title ?? 'ProjeLab Sunumu').slice(0, 120);
      const subtitle = String(req.body?.subtitle ?? 'ProjeLab – Fikirden Geleceğe').slice(0, 160);
      const slides: Array<{ title: string; bullets: string[] }> = Array.isArray(req.body?.slides)
        ? req.body.slides.slice(0, 20)
        : [];

      const pptx = new PptxGenJS();
      pptx.layout = 'LAYOUT_16x9';
      pptx.author = 'ProjeLab';
      pptx.title = title;

      const cover = pptx.addSlide();
      cover.background = { color: '0F172A' };
      cover.addText(title, {
        x: 0.7,
        y: 1.8,
        w: 8.6,
        h: 1.6,
        fontSize: 30,
        bold: true,
        color: 'FFFFFF',
        fontFace: 'Arial',
      });
      cover.addText(subtitle, {
        x: 0.7,
        y: 3.6,
        w: 8.6,
        h: 0.8,
        fontSize: 16,
        color: '38BDF8',
        fontFace: 'Arial',
      });

      for (const s of slides) {
        const slide = pptx.addSlide();
        slide.background = { color: 'F8FAFC' };
        slide.addText(String(s.title ?? '').slice(0, 100), {
          x: 0.6,
          y: 0.45,
          w: 8.8,
          h: 0.7,
          fontSize: 22,
          bold: true,
          color: '1E293B',
          fontFace: 'Arial',
        });
        const bulletText = (s.bullets ?? []).slice(0, 8).map((b) => `• ${String(b).slice(0, 240)}`).join('\n');
        slide.addText(bulletText || 'İçerik henüz eklenmedi.', {
          x: 0.6,
          y: 1.35,
          w: 8.8,
          h: 3.8,
          fontSize: 14,
          color: '334155',
          fontFace: 'Arial',
          valign: 'top',
          breakLine: true,
        });
      }

      const buffer = (await pptx.write({ outputType: 'nodebuffer' })) as Buffer;
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
      res.setHeader('Content-Disposition', 'attachment; filename="projelab-sunum.pptx"');
      res.send(buffer);
    } catch (error) {
      console.error('PPTX export error:', error);
      res.status(500).json({ error: 'PowerPoint dosyası oluşturulamadı.' });
    }
  });

  // ==================== INSTITUTION & ADMIN ROUTES ====================
  app.get(
    '/api/institution/overview',
    requireAuth,
    requireRoles('teacher', 'institution_admin', 'admin'),
    async (req: AuthRequest, res) => {
      try {
        const inst = req.authUser!.institutionName;
        if (!inst && req.authUser!.role !== 'admin') {
          res.json({ institutionName: null, projects: [], advisors: [], stats: {} });
          return;
        }
        const instProjects =
          req.authUser!.role === 'admin'
            ? await db.select().from(projects).orderBy(desc(projects.updatedAt)).limit(100)
            : await db.select().from(projects).where(eq(projects.institutionName, inst!)).orderBy(desc(projects.updatedAt));

        const instUsers =
          req.authUser!.role === 'admin'
            ? await db.select().from(users).limit(100)
            : await db.select().from(users).where(eq(users.institutionName, inst!));

        res.json({
          institutionName: inst ?? 'Tüm Kurumlar',
          projects: instProjects,
          advisors: instUsers.filter((u) => u.role !== 'student').map(sanitizeUser),
          studentCount: instUsers.filter((u) => u.role === 'student').length,
        });
      } catch (error) {
        console.error('Institution overview error:', error);
        res.status(500).json({ error: 'Kurumsal proje verileri yüklenemedi.' });
      }
    },
  );

  app.get('/api/admin/overview', requireAuth, requireRoles('admin'), async (_req, res) => {
    try {
      await ensureBootstrapData();
      const allUsers = await db.select().from(users).orderBy(desc(users.createdAt)).limit(100);
      const allCalls = await db.select().from(programCalls).orderBy(programCalls.id);
      const allMessages = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(50);
      const allProjects = await db.select().from(projects).orderBy(desc(projects.updatedAt)).limit(100);
      const [settingsRow] = await db.select().from(siteSettings).where(eq(siteSettings.id, 'global')).limit(1);
      const [totalVisits] = await db.select({ count: sql<number>`count(*)::int` }).from(visitorLogs);

      res.json({
        users: allUsers.map(sanitizeUser),
        calls: allCalls,
        messages: allMessages,
        projects: allProjects,
        settings: settingsRow
          ? {
              platformName: settingsRow.platformName,
              slogan: settingsRow.slogan,
              aiDailyLimit: settingsRow.aiDailyLimit,
              widgetsConfig: settingsRow.widgetsConfig,
              announcements: settingsRow.announcements,
            }
          : null,
        totalVisits: totalVisits?.count ?? 0,
        geminiConfigured: Boolean(process.env['GEMINI_API_KEY'] && process.env['GEMINI_API_KEY'] !== 'MY_GEMINI_API_KEY'),
      });
    } catch (error) {
      console.error('Admin overview error:', error);
      res.status(500).json({ error: 'Yönetici verileri yüklenemedi.' });
    }
  });

  app.patch('/api/admin/settings', requireAuth, requireRoles('admin'), async (req, res) => {
    try {
      await ensureBootstrapData();
      const updates: Partial<typeof siteSettings.$inferInsert> = { updatedAt: new Date() };
      if (typeof req.body?.platformName === 'string' && req.body.platformName.trim()) {
        updates.platformName = req.body.platformName.trim().slice(0, 80);
      }
      if (typeof req.body?.slogan === 'string' && req.body.slogan.trim()) {
        updates.slogan = req.body.slogan.trim().slice(0, 120);
      }
      if (typeof req.body?.aiDailyLimit === 'number') {
        updates.aiDailyLimit = Math.max(5, Math.min(500, Math.round(req.body.aiDailyLimit)));
      }
      if (req.body?.widgetsConfig && typeof req.body.widgetsConfig === 'object') {
        updates.widgetsConfig = req.body.widgetsConfig as Record<string, boolean>;
      }
      if (Array.isArray(req.body?.announcements)) {
        updates.announcements = req.body.announcements;
      }
      const [updated] = await db.update(siteSettings).set(updates).where(eq(siteSettings.id, 'global')).returning();
      res.json({
        settings: {
          platformName: updated.platformName,
          slogan: updated.slogan,
          aiDailyLimit: updated.aiDailyLimit,
          widgetsConfig: updated.widgetsConfig,
          announcements: updated.announcements,
        },
      });
    } catch (error) {
      console.error('Admin settings error:', error);
      res.status(500).json({ error: 'Platform ayarları kaydedilemedi.' });
    }
  });

  app.patch('/api/admin/users/:id', requireAuth, requireRoles('admin'), async (req, res) => {
    try {
      const targetId = Number(req.params['id']);
      const updates: Partial<typeof users.$inferInsert> = {};
      if (typeof req.body?.role === 'string' && ['student', 'teacher', 'institution_admin', 'admin'].includes(req.body.role)) {
        updates.role = req.body.role;
      }
      if (typeof req.body?.verified === 'boolean') {
        updates.verified = req.body.verified;
      }
      const [updated] = await db.update(users).set(updates).where(eq(users.id, targetId)).returning();
      res.json({ user: sanitizeUser(updated) });
    } catch {
      res.status(500).json({ error: 'Kullanıcı yetkisi güncellenemedi.' });
    }
  });

  app.patch('/api/admin/calls/:id', requireAuth, requireRoles('admin'), async (req, res) => {
    try {
      const callId = Number(req.params['id']);
      const updates: Partial<typeof programCalls.$inferInsert> = { updatedAt: new Date() };
      if (typeof req.body?.callYear === 'string') updates.callYear = req.body.callYear;
      if (typeof req.body?.deadline === 'string') updates.deadline = req.body.deadline;
      if (typeof req.body?.status === 'string') updates.status = req.body.status;
      if (typeof req.body?.officialUrl === 'string') updates.officialUrl = req.body.officialUrl;
      if (typeof req.body?.eligibilitySummary === 'string') updates.eligibilitySummary = req.body.eligibilitySummary;
      if (typeof req.body?.sourceUpdatedAt === 'string') updates.sourceUpdatedAt = req.body.sourceUpdatedAt;
      const [updated] = await db.update(programCalls).set(updates).where(eq(programCalls.id, callId)).returning();
      res.json({ call: updated });
    } catch {
      res.status(500).json({ error: 'Çağrı yılı bilgisi güncellenemedi.' });
    }
  });

  // ==================== STANDALONE INDEX.HTML DOWNLOAD ====================
  app.get('/api/export/standalone-html', (_req, res) => {
    const filePath = path.resolve(__dirname, 'exports', 'projelab-standalone.html');
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Tek dosya index.html paketi henüz oluşturulmadı.' });
      return;
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="index.html"');
    res.sendFile(filePath);
  });

  // ==================== VITE / STATIC SERVING ====================
  if (process.env['NODE_ENV'] !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ProjeLab server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
