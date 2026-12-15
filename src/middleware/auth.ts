import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

const SESSION_SECRET = process.env['SESSION_SECRET'] || crypto.randomBytes(32).toString('hex');
const OWNER_ADMIN_EMAIL = 'aysellaydogan@gmail.com';

export interface AuthUserRecord {
  id: number;
  uid: string;
  username: string | null;
  email: string | null;
  role: string;
  verified: boolean;
  displayName: string;
  ageGroup: string;
  educationLevel: string;
  avatar: string;
  interests: string[];
  parentConsent: boolean;
  branch: string | null;
  institutionName: string | null;
  country: string;
  projectExperience: string | null;
  preferredPrograms: string[];
  xp: number;
  badges: string[];
}

export interface AuthRequest extends Request {
  authUser?: AuthUserRecord;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string | null): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signLocalToken(payload: { userId: number; uid: string; role: string }): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `plab.${body}.${sig}`;
}

export function verifyLocalToken(token: string): { userId: number; uid: string; role: string } | null {
  if (!token.startsWith('plab.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as {
      userId: number;
      uid: string;
      role: string;
      exp: number;
    };
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return { userId: parsed.userId, uid: parsed.uid, role: parsed.role };
  } catch {
    return null;
  }
}

export function sanitizeUser(row: typeof users.$inferSelect): AuthUserRecord {
  return {
    id: row.id,
    uid: row.uid,
    username: row.username,
    email: row.email,
    role: row.role,
    verified: row.verified,
    displayName: row.displayName,
    ageGroup: row.ageGroup,
    educationLevel: row.educationLevel,
    avatar: row.avatar,
    interests: row.interests ?? [],
    parentConsent: row.parentConsent,
    branch: row.branch,
    institutionName: row.institutionName,
    country: row.country,
    projectExperience: row.projectExperience,
    preferredPrograms: row.preferredPrograms ?? [],
    xp: row.xp,
    badges: row.badges ?? [],
  };
}

export async function resolveUserFromToken(token: string): Promise<AuthUserRecord | null> {
  if (token.startsWith('plab.')) {
    const decoded = verifyLocalToken(token);
    if (!decoded) return null;
    const rows = await db.select().from(users).where(eq(users.id, decoded.userId)).limit(1);
    return rows[0] ? sanitizeUser(rows[0]) : null;
  }

  try {
    const decodedFirebase = await adminAuth.verifyIdToken(token);
    const email = (decodedFirebase.email ?? '').toLowerCase();
    const isInitialAdmin = email === OWNER_ADMIN_EMAIL;
    const existing = await db.select().from(users).where(eq(users.uid, decodedFirebase.uid)).limit(1);
    if (existing[0]) {
      return sanitizeUser(existing[0]);
    }
    const inserted = await db
      .insert(users)
      .values({
        uid: decodedFirebase.uid,
        email: decodedFirebase.email ?? null,
        displayName: decodedFirebase.name || email.split('@')[0] || 'Kullanıcı',
        role: isInitialAdmin ? 'admin' : 'teacher',
        verified: isInitialAdmin || Boolean(decodedFirebase.email_verified),
        ageGroup: '17-19',
        educationLevel: 'Öğretmen / Danışman',
        avatar: 'compass',
        country: 'Türkiye',
        badges: ['Meraklı Kâşif'],
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email: decodedFirebase.email ?? null },
      })
      .returning();
    return inserted[0] ? sanitizeUser(inserted[0]) : null;
  } catch {
    return null;
  }
}

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) {
      try {
        req.authUser = (await resolveUserFromToken(token)) ?? undefined;
      } catch {
        req.authUser = undefined;
      }
    }
  }
  next();
};

export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Oturum açmanız gerekiyor.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Geçersiz oturum belirteci.' });
    return;
  }
  try {
    const user = await resolveUserFromToken(token);
    if (!user) {
      res.status(401).json({ error: 'Oturum doğrulanamadı veya süresi doldu.' });
      return;
    }
    req.authUser = user;
    next();
  } catch (error) {
    console.error('Auth verification failed:', error);
    res.status(401).json({ error: 'Kimlik doğrulama hatası.' });
  }
};

export const requireRoles = (...allowed: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Oturum açmanız gerekiyor.' });
      return;
    }
    if (!allowed.includes(req.authUser.role)) {
      res.status(403).json({ error: 'Bu işlem için yetkiniz bulunmuyor.' });
      return;
    }
    next();
  };
};
