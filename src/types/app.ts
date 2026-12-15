import type { AgeGroup } from '../data/programs.ts';
import type { PublishConsents, StageEntry } from '../db/schema.ts';

export type PageId =
  | 'home'
  | 'about'
  | 'competitions'
  | 'student_academy'
  | 'teacher_academy'
  | 'wizard'
  | 'ideas'
  | 'ai_center'
  | 'education'
  | 'resources'
  | 'tools'
  | 'events'
  | 'gallery'
  | 'faq'
  | 'contact'
  | 'profile'
  | 'admin';

export interface UserProfile {
  id: number;
  uid: string;
  username: string | null;
  email: string | null;
  role: 'student' | 'teacher' | 'institution_admin' | 'admin' | string;
  verified: boolean;
  displayName: string;
  ageGroup: AgeGroup | string;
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

export interface ProjectRecord {
  id: number;
  ownerId: number;
  advisorId: number | null;
  programType: string;
  workspaceScope: string;
  title: string;
  acronym: string | null;
  summary: string;
  callYear: string;
  category: string;
  thematicArea: string;
  projectKind: string;
  status: string;
  isPublic: boolean;
  publishConsents: PublishConsents;
  inviteCode: string | null;
  institutionName: string | null;
  progress: number;
  stageData: Record<string, StageEntry>;
  extraData: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface ProgramCallRecord {
  id: number;
  programKey: string;
  programName: string;
  callYear: string;
  deadline: string;
  timezone: string;
  status: string;
  eligibilitySummary: string;
  officialUrl: string;
  sourceUpdatedAt: string;
  budgetConfig: Record<string, unknown>;
  rubricConfig: Record<string, unknown>;
}

export interface SiteSettingsRecord {
  platformName: string;
  slogan: string;
  aiDailyLimit: number;
  widgetsConfig: Record<string, boolean>;
  announcements: Array<{ id: string; title: string; body: string; date: string; audience: string }>;
}

export interface PublicGalleryProject {
  id: number;
  title: string;
  programType: string;
  category: string;
  thematicArea: string;
  projectKind: string;
  summary: string;
  progress: number;
  updatedAt: string;
  authorAlias: string;
  educationLevel: string;
}

export interface AccessibilityState {
  darkMode: boolean;
  textScale: 'normal' | 'lg' | 'xl';
  highContrast: boolean;
  reduceMotion: boolean;
}
