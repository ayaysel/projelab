import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export interface StageEntry {
  content: string;
  status: 'baslanmadi' | 'devam_ediyor' | 'incelemede' | 'duzenleme_gerekiyor' | 'onaylandi' | 'tamamlandi';
  checklist: boolean[];
  updatedAt: string;
  history?: Array<{ content: string; at: string; by: string }>;
}

export interface PublishConsents {
  student: boolean;
  parent: boolean;
  teacher: boolean;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  username: text('username').unique(),
  email: text('email'),
  passwordHash: text('password_hash'),
  recoveryCodeHash: text('recovery_code_hash'),
  role: text('role').notNull().default('student'), // student | teacher | institution_admin | admin
  verified: boolean('verified').notNull().default(false),
  displayName: text('display_name').notNull(),
  ageGroup: text('age_group').notNull().default('11-13'), // 7-10 | 11-13 | 14-16 | 17-19
  educationLevel: text('education_level').notNull().default('Ortaokul'),
  avatar: text('avatar').notNull().default('owl'),
  interests: jsonb('interests').$type<string[]>().notNull().default([]),
  parentConsent: boolean('parent_consent').notNull().default(false),
  branch: text('branch'),
  institutionName: text('institution_name'),
  country: text('country').notNull().default('Türkiye'),
  projectExperience: text('project_experience'),
  preferredPrograms: jsonb('preferred_programs').$type<string[]>().notNull().default([]),
  xp: integer('xp').notNull().default(0),
  badges: jsonb('badges').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  ownerId: integer('owner_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  advisorId: integer('advisor_id').references(() => users.id, { onDelete: 'set null' }),
  programType: text('program_type').notNull(), // tubitak_2204a | tubitak_2204b | teknofest | erasmus_ka122 | erasmus_ka210 | etwinning
  workspaceScope: text('workspace_scope').notNull().default('student'), // student | teacher_erasmus | teacher_etwinning | shared_mentored
  title: text('title').notNull(),
  acronym: text('acronym'),
  summary: text('summary').notNull().default(''),
  callYear: text('call_year').notNull().default('2026'),
  category: text('category').notNull().default(''),
  thematicArea: text('thematic_area').notNull().default(''),
  projectKind: text('project_kind').notNull().default('arastirma'), // arastirma | yazilim | muhendislik | tasarim | uluslararasi
  status: text('status').notNull().default('taslak'), // taslak | devam_ediyor | inceleme_bekliyor | duzenleme_gerekiyor | onaylandi | tamamlandi | arsivlendi
  isPublic: boolean('is_public').notNull().default(false),
  publishConsents: jsonb('publish_consents')
    .$type<PublishConsents>()
    .notNull()
    .default({ student: false, parent: false, teacher: false }),
  inviteCode: text('invite_code').unique(),
  institutionName: text('institution_name'),
  progress: integer('progress').notNull().default(0),
  stageData: jsonb('stage_data').$type<Record<string, StageEntry>>().notNull().default({}),
  extraData: jsonb('extra_data').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const projectMembers = pgTable(
  'project_members',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .references(() => projects.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    memberRole: text('member_role').notNull().default('member'), // owner | advisor | captain | member | partner_teacher
    canEdit: boolean('can_edit').notNull().default(true),
    joinedAt: timestamp('joined_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('project_member_unique').on(table.projectId, table.userId)],
);

export const projectTasks = pgTable('project_tasks', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id')
    .references(() => projects.id, { onDelete: 'cascade' })
    .notNull(),
  assigneeName: text('assignee_name').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  dueDate: text('due_date'),
  status: text('status').notNull().default('todo'), // todo | in_progress | done
  createdBy: integer('created_by')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const projectFeedback = pgTable('project_feedback', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id')
    .references(() => projects.id, { onDelete: 'cascade' })
    .notNull(),
  stageKey: text('stage_key').notNull(),
  authorId: integer('author_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  authorName: text('author_name').notNull(),
  authorRole: text('author_role').notNull(),
  comment: text('comment').notNull(),
  suggestedText: text('suggested_text'),
  statusDecision: text('status_decision'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const toolArtifacts = pgTable('tool_artifacts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  projectId: integer('project_id').references(() => projects.id, { onDelete: 'set null' }),
  toolType: text('tool_type').notNull(),
  title: text('title').notNull(),
  data: jsonb('data').$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const academyProgress = pgTable(
  'academy_progress',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    moduleId: text('module_id').notNull(),
    track: text('track').notNull().default('student'), // student | teacher
    completedLessons: jsonb('completed_lessons').$type<string[]>().notNull().default([]),
    quizScore: integer('quiz_score').notNull().default(0),
    completed: boolean('completed').notNull().default(false),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('academy_user_module_unique').on(table.userId, table.moduleId)],
);

export const aiConversations = pgTable('ai_conversations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  assistantType: text('assistant_type').notNull(), // student_assistant | erasmus_mentor | etwinning_mentor | teacher_mentor
  programContext: text('program_context').notNull().default('genel'),
  title: text('title').notNull(),
  messages: jsonb('messages')
    .$type<Array<{ role: 'user' | 'model'; text: string; createdAt: string }>>()
    .notNull()
    .default([]),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const quickNotes = pgTable('quick_notes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  content: text('content').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const savedEvents = pgTable(
  'saved_events',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    eventId: text('event_id').notNull(),
    title: text('title').notNull(),
    eventDate: text('event_date').notNull(),
    program: text('program').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('saved_event_user_unique').on(table.userId, table.eventId)],
);

export const partnerListings = pgTable('partner_listings', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  programType: text('program_type').notNull(), // erasmus_ka122 | erasmus_ka210 | etwinning
  institutionName: text('institution_name').notNull(),
  country: text('country').notNull(),
  educationLevel: text('education_level').notNull(),
  topics: jsonb('topics').$type<string[]>().notNull().default([]),
  description: text('description').notNull(),
  experienceLevel: text('experience_level').notNull().default('Deneyimli'),
  isSample: boolean('is_sample').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const programCalls = pgTable('program_calls', {
  id: serial('id').primaryKey(),
  programKey: text('program_key').notNull().unique(),
  programName: text('program_name').notNull(),
  callYear: text('call_year').notNull().default('2026'),
  deadline: text('deadline').notNull(),
  timezone: text('timezone').notNull().default('Europe/Istanbul (TRT)'),
  status: text('status').notNull().default('Başvurular Yaklaşıyor'),
  eligibilitySummary: text('eligibility_summary').notNull(),
  officialUrl: text('official_url').notNull(),
  sourceUpdatedAt: text('source_updated_at').notNull(),
  budgetConfig: jsonb('budget_config').$type<Record<string, unknown>>().notNull().default({}),
  rubricConfig: jsonb('rubric_config').$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: text('id').primaryKey(),
  platformName: text('platform_name').notNull().default('ProjeLab – Fikirden Geleceğe'),
  slogan: text('slogan').notNull().default('Hayal Et, Araştır, Tasarla, Üret!'),
  adminPasswordHash: text('admin_password_hash'),
  aiDailyLimit: integer('ai_daily_limit').notNull().default(40),
  widgetsConfig: jsonb('widgets_config')
    .$type<Record<string, boolean>>()
    .notNull()
    .default({
      clock: true,
      weather: true,
      search: true,
      visitors: true,
      countdown: true,
      miniCalendar: true,
      dailyFact: true,
      motivation: true,
      notifications: true,
      quickNotes: true,
    }),
  announcements: jsonb('announcements')
    .$type<Array<{ id: string; title: string; body: string; date: string; audience: string }>>()
    .notNull()
    .default([]),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const visitorLogs = pgTable(
  'visitor_logs',
  {
    id: serial('id').primaryKey(),
    visitDate: text('visit_date').notNull(),
    sessionHash: text('session_hash').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('visitor_day_session_unique').on(table.visitDate, table.sessionHash)],
);

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  senderName: text('sender_name').notNull(),
  senderEmail: text('sender_email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
  toolArtifacts: many(toolArtifacts),
  academyProgress: many(academyProgress),
  aiConversations: many(aiConversations),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  owner: one(users, {
    fields: [projects.ownerId],
    references: [users.id],
  }),
  members: many(projectMembers),
  tasks: many(projectTasks),
  feedback: many(projectFeedback),
}));
