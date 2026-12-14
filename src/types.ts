export type ActiveView = 'login' | 'player' | 'coach' | 'admin';

export type ThemeMode = 'dark' | 'light';

export type AgeGroup = 'U10' | 'U13' | 'U16' | 'U19';

export type AttendanceStatus = 'present' | 'late' | 'absent';

export type InvoicePeriodType = 'weekly' | 'monthly';

export type InvoiceStatus = 'paid' | 'pending';

export type InjurySeverity = 'mild' | 'moderate' | 'severe';

export type InjuryStatus = 'pending' | 'reviewed';

export type ScoutingCategory =
  | 'فنی و تاکتیکی'
  | 'آمادگی جسمانی'
  | 'انضباط و اخلاق'
  | 'پیشنهاد معرفی به باشگاه لیگ برتری';

export type AnnouncementCategory =
  | 'فوری'
  | 'مسابقه دوستانه'
  | 'برنامه تمرینی'
  | 'شرایط جوی اهواز';

export type SupportDepartment = 'کادر فنی (مربی)' | 'دفتر اداری و مالی';

export interface TrainingProgram {
  id: string;
  title: string;
  fileName: string;
  uploadedAt: string;
  assignedBy: string;
  summary: string;
  dataUrl?: string;
}

export interface Player {
  id: string;
  fullName: string;
  phone: string;
  ageGroup: AgeGroup;
  age: number;
  heightCm: number;
  weightKg: number;
  position: string;
  preferredFoot: 'راست' | 'چپ' | 'دوپا';
  jerseyNumber: number;
  periodLabel: string;
  remainingDays: number;
  totalPeriodDays: number;
  joinedAt: string;
  program: TrainingProgram | null;
}

export interface AttendanceSession {
  id: string;
  dayName: 'شنبه' | 'دوشنبه' | 'چهارشنبه';
  date: string; // Jalali e.g. 1405/09/21
  title: string;
  records: Record<string, AttendanceStatus>; // playerId -> status
}

export interface Invoice {
  id: string;
  playerId: string;
  periodType: InvoicePeriodType;
  daysAdded: number;
  amountToman: number;
  description: string;
  issuedAt: string;
  settledAt?: string;
  status: InvoiceStatus;
  trackingCode: string;
}

export interface InjuryTicket {
  id: string;
  playerId: string;
  area: string;
  severity: InjurySeverity;
  needsPhysio: boolean;
  description: string;
  createdAt: string;
  status: InjuryStatus;
  coachInstruction?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface ScoutingNote {
  id: string;
  playerId: string;
  coachName: string;
  createdAt: string; // Persian date & time
  category: ScoutingCategory;
  content: string;
}

export interface Announcement {
  id: string;
  category: AnnouncementCategory;
  title: string;
  body: string;
  eventDate: string;
  publishedAt: string;
  author: string;
}

export interface SupportMessage {
  id: string;
  playerId: string;
  department: SupportDepartment;
  subject: string;
  message: string;
  createdAt: string;
  reply?: {
    responder: string;
    text: string;
    repliedAt: string;
  };
}

export interface AppState {
  activeView: ActiveView;
  activePlayerId: string;
  impersonatedFrom: 'coach' | 'admin' | null;
  players: Player[];
  sessions: AttendanceSession[];
  invoices: Invoice[];
  injuries: InjuryTicket[];
  scoutingNotes: ScoutingNote[];
  announcements: Announcement[];
  supportMessages: SupportMessage[];
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}
