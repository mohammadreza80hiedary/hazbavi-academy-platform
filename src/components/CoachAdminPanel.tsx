import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Users,
  CalendarCheck,
  Activity,
  FileUp,
  Receipt,
  Megaphone,
  LayoutDashboard,
  Search,
  Download,
  Eye,
  Lock,
  Plus,
  CheckCircle2,
  Clock,
  CreditCard,
  Send,
  LogOut,
  UploadCloud,
} from 'lucide-react';
import {
  AgeGroup,
  Announcement,
  AnnouncementCategory,
  AttendanceSession,
  AttendanceStatus,
  InjuryTicket,
  Invoice,
  InvoicePeriodType,
  Player,
  ScoutingNote,
  SupportMessage,
  TrainingProgram,
} from '../types';
import {
  calculatePlayerAttendance,
  exportPlayersToExcelCSV,
  formatToman,
  generateTrackingCode,
  getAgeGroupLabel,
  getAgeGroupShortLabel,
  getNowJalaliDate,
  isValidJalaliDate,
  toEnglishDigits,
  toPersianDigits,
} from '../utils/persian';
import { AcademyCrest } from './AcademyCrest';
import { ScoutingDrawer } from './ScoutingDrawer';

interface CoachAdminPanelProps {
  role: 'coach' | 'admin';
  players: Player[];
  sessions: AttendanceSession[];
  invoices: Invoice[];
  injuries: InjuryTicket[];
  scoutingNotes: ScoutingNote[];
  announcements: Announcement[];
  supportMessages: SupportMessage[];
  onImpersonatePlayer: (playerId: string, fromRole: 'coach' | 'admin') => void;
  onUpdateAttendance: (sessionId: string, playerId: string, status: AttendanceStatus) => void;
  onAddSession: (session: AttendanceSession) => void;
  onAddScoutingNote: (note: ScoutingNote) => void;
  onReviewInjury: (ticketId: string, instruction: string, reviewer: string) => void;
  onAssignProgram: (
    targetType: 'player' | 'ageGroup',
    targetValue: string,
    program: TrainingProgram
  ) => void;
  onIssueInvoice: (invoice: Invoice) => void;
  onSettleInvoice: (invoiceId: string) => void;
  onPublishAnnouncement: (announcement: Announcement) => void;
  onReplySupportMessage: (messageId: string, replyText: string, responder: string) => void;
  onLogout: () => void;
  onNotify: (type: 'success' | 'error' | 'warning' | 'info', title: string, message?: string) => void;
}

type WorkspaceTab =
  | 'overview'
  | 'players'
  | 'attendance'
  | 'injuries'
  | 'programs'
  | 'finance'
  | 'communications';

const AGE_FILTERS: { id: AgeGroup | 'all'; label: string }[] = [
  { id: 'all', label: 'همه بازیکنان' },
  { id: 'U10', label: 'زیر ۱۰ سال' },
  { id: 'U13', label: 'نونهالان (۱۰ تا ۱۳)' },
  { id: 'U16', label: 'نوجوانان (۱۴ تا ۱۶)' },
  { id: 'U19', label: 'جوانان (۱۷ تا ۱۹)' },
];

export const CoachAdminPanel: React.FC<CoachAdminPanelProps> = ({
  role,
  players,
  sessions,
  invoices,
  injuries,
  scoutingNotes,
  announcements,
  supportMessages,
  onImpersonatePlayer,
  onUpdateAttendance,
  onAddSession,
  onAddScoutingNote,
  onReviewInjury,
  onAssignProgram,
  onIssueInvoice,
  onSettleInvoice,
  onPublishAnnouncement,
  onReplySupportMessage,
  onLogout,
  onNotify,
}) => {
  const isAdmin = role === 'admin';
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(isAdmin ? 'overview' : 'players');

  const [ageFilter, setAgeFilter] = useState<AgeGroup | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [scoutingPlayerId, setScoutingPlayerId] = useState<string | null>(null);
  const scoutingPlayer = useMemo(
    () => players.find((p) => p.id === scoutingPlayerId) || null,
    [players, scoutingPlayerId]
  );

  const [selectedSessionId, setSelectedSessionId] = useState<string>(sessions[0]?.id || '');
  const [newSessionOpen, setNewSessionOpen] = useState(false);
  const [newDayName, setNewDayName] = useState<'شنبه' | 'دوشنبه' | 'چهارشنبه'>('شنبه');
  const [newSessionDate, setNewSessionDate] = useState('۱۴۰۵/۰۹/۲۸');
  const [newSessionTitle, setNewSessionTitle] = useState('تمرین تاکتیکی و انتقال سریع');

  const [instructionDrafts, setInstructionDrafts] = useState<Record<string, string>>({});

  const [programTargetType, setProgramTargetType] = useState<'player' | 'ageGroup'>('player');
  const [programTargetPlayerId, setProgramTargetPlayerId] = useState<string>(players[0]?.id || '');
  const [programTargetGroup, setProgramTargetGroup] = useState<AgeGroup>('U16');
  const [programTitle, setProgramTitle] = useState('برنامه تمرینی تخصصی هفته چهارم آذر');
  const [programSummary, setProgramSummary] = useState(
    'تمرکز بر استقامت سرعتی، پاسکاری تک‌ضرب و هماهنگی خطوط تیمی'
  );
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | undefined>(undefined);
  const [isDraggingPdf, setIsDraggingPdf] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [invoicePlayerId, setInvoicePlayerId] = useState<string>(
    players[1]?.id || players[0]?.id || ''
  );
  const [invoicePeriod, setInvoicePeriod] = useState<InvoicePeriodType>('monthly');
  const [invoiceAmount, setInvoiceAmount] = useState<string>('2500000');
  const [invoiceDesc, setInvoiceDesc] = useState<string>(
    'شهریه دوره ماهانه (۳۰ روزه) — آکادمی حزباوی'
  );

  const [annCategory, setAnnCategory] = useState<AnnouncementCategory>('برنامه تمرینی');
  const [annTitle, setAnnTitle] = useState('');
  const [annEventDate, setAnnEventDate] = useState('شنبه ۱۴۰۵/۰۹/۲۸ — ساعت ۱۷:۳۰');
  const [annBody, setAnnBody] = useState('');

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // همگام‌سازی شناسه‌های انتخابی در صورت بازنشانی دمو یا تغییر لیست بازیکنان/جلسات
  useEffect(() => {
    if (sessions.length > 0 && !sessions.some((s) => s.id === selectedSessionId)) {
      setSelectedSessionId(sessions[0].id);
    }
  }, [sessions, selectedSessionId]);

  useEffect(() => {
    if (players.length > 0) {
      if (!players.some((p) => p.id === programTargetPlayerId)) {
        setProgramTargetPlayerId(players[0].id);
      }
      if (!players.some((p) => p.id === invoicePlayerId)) {
        setInvoicePlayerId(players[1]?.id || players[0].id);
      }
    }
  }, [players, programTargetPlayerId, invoicePlayerId]);

  const inputClass =
    'w-full bg-slate-50 dark:bg-[#0B0D13] border border-slate-200 dark:border-white/12 rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:border-amber-500 dark:focus:border-[#F5B800] transition-colors';

  const pendingInjuriesCount = injuries.filter((i) => i.status === 'pending').length;
  const activeInjuredPlayerCount = new Set(
    injuries.filter((i) => i.status === 'pending').map((i) => i.playerId)
  ).size;
  const settledRevenue = invoices
    .filter((inv) => inv.status === 'paid')
    .reduce((sum, inv) => sum + inv.amountToman, 0);
  const pendingInvoices = invoices.filter((inv) => inv.status === 'pending');
  const unansweredMessagesCount = supportMessages.filter((m) => !m.reply).length;

  const filteredPlayers = useMemo(() => {
    const q = toEnglishDigits(searchQuery).trim().toLowerCase();
    return players.filter((p) => {
      if (ageFilter !== 'all' && p.ageGroup !== ageFilter) return false;
      if (!q) return true;
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q) ||
        p.phone.includes(q) ||
        String(p.jerseyNumber) === q
      );
    });
  }, [players, ageFilter, searchQuery]);

  const currentSession =
    sessions.find((s) => s.id === selectedSessionId) || sessions[0] || null;

  const handleExportCSV = () => {
    exportPlayersToExcelCSV(filteredPlayers.length > 0 ? filteredPlayers : players, sessions);
    onNotify(
      'success',
      'خروجی Excel (CSV) آماده و دانلود شد',
      'فایل با کدگذاری استاندارد UTF-8 BOM برای باز شدن صحیح حروف فارسی ذخیره گردید.'
    );
  };

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidJalaliDate(newSessionDate)) {
      onNotify(
        'warning',
        'فرمت تاریخ شمسی معتبر نیست',
        'تاریخ را با الگوی استاندارد شمسی مانند ۱۴۰۵/۰۹/۲۸ وارد کنید.'
      );
      return;
    }
    const formattedDate = toPersianDigits(newSessionDate.trim());
    const duplicate = sessions.some(
      (s) => s.dayName === newDayName && toPersianDigits(s.date) === formattedDate
    );
    if (duplicate) {
      onNotify(
        'warning',
        'این جلسه قبلاً ثبت شده است',
        `جلسه ${newDayName} ${formattedDate} در لیست جلسات موجود است.`
      );
      return;
    }
    const defaultRecords: Record<string, AttendanceStatus> = {};
    players.forEach((p) => {
      defaultRecords[p.id] = 'present';
    });
    const session: AttendanceSession = {
      id: `sess-${Date.now()}`,
      dayName: newDayName,
      date: formattedDate,
      title: newSessionTitle.trim() || 'جلسه تمرینی رسمی',
      records: defaultRecords,
    };
    onAddSession(session);
    setSelectedSessionId(session.id);
    setNewSessionOpen(false);
    onNotify(
      'success',
      `جلسه ${session.dayName} ${session.date} ایجاد شد`,
      'می‌توانید وضعیت حضور، تأخیر یا غیبت بازیکنان را ثبت نمایید.'
    );
  };

  const handlePdfFile = (file: File | null) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      onNotify('error', 'فرمت فایل مجاز نیست', 'لطفاً صرفاً فایل با پسوند PDF انتخاب کنید.');
      return;
    }
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    onNotify('info', 'فایل PDF آماده تخصیص است', file.name);
  };

  const handleAssignProgramSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (programTitle.trim().length < 3) {
      onNotify('warning', 'عنوان برنامه را وارد کنید');
      return;
    }
    const fileName =
      uploadedFileName ||
      `Hazbavi-Program-${programTargetType === 'ageGroup' ? programTargetGroup : 'Custom'}.pdf`;

    const program: TrainingProgram = {
      id: `prog-${Date.now()}`,
      title: programTitle.trim(),
      fileName,
      uploadedAt: getNowJalaliDate(),
      assignedBy: isAdmin ? 'مدیریت فنی آکادمی حزباوی' : 'مربی رده نوجوانان',
      summary: programSummary.trim() || 'برنامه تمرینی اختصاصی هفته جاری آکادمی فوتبال حزباوی',
      dataUrl: uploadedDataUrl,
    };

    const targetValue = programTargetType === 'player' ? programTargetPlayerId : programTargetGroup;
    onAssignProgram(programTargetType, targetValue, program);
    setUploadedFileName('');
    setUploadedDataUrl(undefined);

    const targetLabel =
      programTargetType === 'player'
        ? players.find((p) => p.id === targetValue)?.fullName || 'بازیکن'
        : `کل رده ${getAgeGroupLabel(programTargetGroup)}`;

    onNotify(
      'success',
      'برنامه تمرینی PDF با موفقیت تخصیص یافت',
      `برنامه «${program.title}» اکنون در پنل ${targetLabel} قابل دانلود است.`
    );
  };

  const handleIssueInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(toEnglishDigits(invoiceAmount).replace(/,/g, ''));
    if (!invoicePlayerId || !numericAmount || numericAmount < 100000) {
      onNotify('error', 'مبلغ فاکتور نامعتبر است', 'لطفاً بازیکن و مبلغ صحیح به تومان وارد کنید.');
      return;
    }

    const daysAdded = invoicePeriod === 'weekly' ? 7 : 30;
    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      playerId: invoicePlayerId,
      periodType: invoicePeriod,
      daysAdded,
      amountToman: numericAmount,
      description:
        invoiceDesc.trim() ||
        (invoicePeriod === 'weekly' ? 'شهریه دوره هفتگی (۷ روزه)' : 'شهریه دوره ماهانه (۳۰ روزه)'),
      issuedAt: getNowJalaliDate(),
      status: 'pending',
      trackingCode: generateTrackingCode(),
    };

    onIssueInvoice(newInvoice);
    const targetPlayer = players.find((p) => p.id === invoicePlayerId);
    onNotify(
      'success',
      'فاکتور جدید صادر شد',
      `فاکتور به مبلغ ${formatToman(numericAmount)} برای ${targetPlayer?.fullName} با وضعیت «در انتظار تسویه حضوری» ثبت گردید.`
    );
  };

  const handlePublishAnnouncementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (annTitle.trim().length < 4 || annBody.trim().length < 8) {
      onNotify('warning', 'عنوان و متن اطلاعیه را کامل کنید');
      return;
    }
    const newAnn: Announcement = {
      id: `ann-${Date.now()}`,
      category: annCategory,
      title: annTitle.trim(),
      body: annBody.trim(),
      eventDate: toPersianDigits(annEventDate.trim() || getNowJalaliDate()),
      publishedAt: getNowJalaliDate(),
      author: 'دفتر مدیریت آکادمی حزباوی',
    };
    onPublishAnnouncement(newAnn);
    setAnnTitle('');
    setAnnBody('');
    onNotify(
      'success',
      'اطلاعیه روی تابلو اعلانات منتشر شد',
      'این اطلاعیه بلافاصله در پنل تمام بازیکنان نمایش داده می‌شود.'
    );
  };

  const navItems: {
    id: WorkspaceTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    adminOnly?: boolean;
  }[] = [
    {
      id: 'overview',
      label: 'داشبورد کلان',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
      adminOnly: true,
    },
    {
      id: 'players',
      label: 'بازیکنان و رده‌های سنی',
      icon: <Users className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'attendance',
      label: 'حضور و غیاب روزهای زوج',
      icon: <CalendarCheck className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'injuries',
      label: 'تیکت‌های مصدومیت',
      icon: <Activity className="w-4 h-4 shrink-0" />,
      badge: pendingInjuriesCount,
    },
    {
      id: 'programs',
      label: 'تخصیص برنامه PDF',
      icon: <FileUp className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'finance',
      label: 'مالی و کارت‌خوان حضوری',
      icon: <Receipt className="w-4 h-4 shrink-0" />,
      badge: pendingInvoices.length,
      adminOnly: true,
    },
    {
      id: 'communications',
      label: 'اعلانات و تیکت والدین',
      icon: <Megaphone className="w-4 h-4 shrink-0" />,
      badge: unansweredMessagesCount,
      adminOnly: true,
    },
  ];

  const visibleNavItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <div className="min-h-[calc(100vh-52px)] flex flex-col lg:flex-row max-w-[1440px] mx-auto w-full">
      {/* سایدبار دسکتاپ */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 shrink-0 border-l border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0B0D13]/90 p-5 justify-between sticky top-[52px] h-[calc(100vh-52px)]">
        <div>
          <div className="flex items-center gap-3 pb-5 border-b border-slate-200 dark:border-white/10">
            <AcademyCrest className="w-10 h-11 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-black text-slate-900 dark:text-white truncate">
                آکادمی حزباوی
              </p>
              <p className="text-[11px] font-bold text-amber-700 dark:text-[#FFD43B] mt-0.5">
                {isAdmin ? 'پنل مدیر کل (سوپرادمین)' : 'پنل کادر فنی (مربی نوجوانان)'}
              </p>
            </div>
          </div>

          <nav className="mt-5 space-y-1">
            {visibleNavItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#F5B800] text-slate-950 font-black shadow-sm'
                      : 'text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[11px] font-black tabular-nums ${
                        active
                          ? 'bg-slate-950 text-[#FFD43B]'
                          : item.id === 'injuries'
                          ? 'bg-[#EF4444] text-white'
                          : 'bg-amber-100 dark:bg-[#F59E0B]/20 text-amber-800 dark:text-[#F59E0B]'
                      }`}
                    >
                      {toPersianDigits(item.badge)}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-amber-50 dark:bg-[#161922] border border-amber-400/70 dark:border-[#F5B800]/25 hover:bg-amber-100 dark:hover:border-[#F5B800]/60 text-xs font-bold text-amber-800 dark:text-[#FFD43B] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>خروجی Excel (CSV)</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-bold text-slate-700 dark:text-zinc-300 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>خروج به صفحه ورود</span>
          </button>
        </div>
      </aside>

      {/* ناوبری موبایل و تبلت */}
      <div className="lg:hidden border-b border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B0D13] px-4 py-3 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AcademyCrest className="w-8 h-9" />
            <div>
              <p className="text-sm font-black text-slate-900 dark:text-white">آکادمی حزباوی</p>
              <p className="text-[11px] text-amber-700 dark:text-[#FFD43B] font-bold">
                {isAdmin ? 'پنل مدیر کل' : 'پنل کادر فنی (مربی)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 text-xs font-bold text-slate-700 dark:text-zinc-300"
          >
            خروج
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {visibleNavItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#F5B800] text-slate-950 font-black'
                    : 'bg-slate-100 dark:bg-[#161922] text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/10'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 rounded text-[10px] font-black tabular-nums ${
                      active ? 'bg-slate-950 text-[#FFD43B]' : 'bg-[#EF4444] text-white'
                    }`}
                  >
                    {toPersianDigits(item.badge)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* محتوای اصلی داشبورد */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        {/* تب ۰: داشبورد کلان مدیر کل */}
        {activeTab === 'overview' && isAdmin && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs text-amber-700 dark:text-[#FFD43B] font-bold">
                  مدیریت یکپارچه آکادمی فوتبال محمدامین حزباوی
                </p>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  داشبورد کلان و وضعیت زنده باشگاه
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('finance')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5B800] text-slate-950 font-black text-xs hover:bg-[#FFD43B] transition-colors whitespace-nowrap shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>صدور فاکتور جدید</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="glass-panel rounded-2xl p-5">
                <p className="text-xs text-slate-500 dark:text-zinc-400">کل بازیکنان فعال</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
                  {toPersianDigits(players.length)} بازیکن
                </p>
                <p className="text-[11px] text-emerald-600 dark:text-[#10B981] mt-1.5 font-bold tabular-nums">
                  در {toPersianDigits(4)} رده سنی رسمی
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-5">
                <p className="text-xs text-slate-500 dark:text-zinc-400">درآمد تسویه‌شده این ماه</p>
                <p className="text-2xl font-black text-amber-700 dark:text-[#FFD43B] mt-2 tabular-nums">
                  {formatToman(settledRevenue)}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1.5 tabular-nums">
                  از {toPersianDigits(invoices.filter((i) => i.status === 'paid').length)} فاکتور کارت‌خوان
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-5">
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  فاکتورهای در انتظار کارت‌خوان
                </p>
                <p className="text-2xl font-black text-amber-600 dark:text-[#F59E0B] mt-2 tabular-nums">
                  {toPersianDigits(pendingInvoices.length)} فاکتور
                </p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1.5 tabular-nums">
                  مجموع:{' '}
                  {formatToman(pendingInvoices.reduce((acc, i) => acc + i.amountToman, 0))}
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-5">
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  بازیکنان دارای مصدومیت فعال
                </p>
                <p className="text-2xl font-black text-red-600 dark:text-[#EF4444] mt-2 tabular-nums">
                  {toPersianDigits(activeInjuredPlayerCount)} بازیکن
                </p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1.5 tabular-nums">
                  {toPersianDigits(pendingInjuriesCount)} تیکت در انتظار بررسی کادر فنی
                </p>
              </div>
            </div>

            <section className="glass-panel rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-amber-600 dark:text-[#F5B800]" />
                    <span>فاکتورهای آماده تأیید کارت‌خوان حضوری دفتر باشگاه</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                    با کلیک روی دکمه تأیید، فاکتور تسویه شده، روزهای دوره به‌صورت خودکار شارژ و آمار درآمد آپدیت می‌شود.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('finance')}
                  className="text-xs font-bold text-amber-700 dark:text-[#FFD43B] hover:underline"
                >
                  مشاهده کل دفتر مالی
                </button>
              </div>

              {pendingInvoices.length === 0 ? (
                <p className="text-xs text-emerald-700 dark:text-[#10B981] font-bold py-6 text-center border border-dashed border-emerald-400/50 dark:border-[#10B981]/30 rounded-xl bg-emerald-50/60 dark:bg-transparent">
                  تمام فاکتورهای صادرشده تسویه شده‌اند.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {pendingInvoices.map((inv) => {
                    const p = players.find((pl) => pl.id === inv.playerId);
                    return (
                      <div
                        key={inv.id}
                        className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                            <span>{p?.fullName || 'بازیکن'}</span>
                            <span className="text-slate-300 dark:text-white/25">·</span>
                            <span className="text-amber-700 dark:text-[#FFD43B] tabular-nums">
                              {formatToman(inv.amountToman)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 tabular-nums">
                            {inv.description} · شارژ خودکار: +{toPersianDigits(inv.daysAdded)} روز · صدور:{' '}
                            {toPersianDigits(inv.issuedAt)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onSettleInvoice(inv.id)}
                            className="px-4 py-2.5 rounded-xl bg-gradient-to-l from-[#10B981] to-[#F5B800] text-slate-950 font-black text-xs hover:brightness-105 transition-all flex items-center gap-1.5 whitespace-nowrap shadow-sm"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>تأیید تسویه کارت‌خوان و شارژ دوره</span>
                          </button>
                          {p && (
                            <button
                              type="button"
                              onClick={() => onImpersonatePlayer(p.id, 'admin')}
                              className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-zinc-200 whitespace-nowrap"
                            >
                              مشاهده پنل بازیکن
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="glass-panel rounded-2xl p-6">
                <h3 className="text-sm font-black text-slate-900 dark:text-white mb-4">
                  بازیکنان نیازمند تمدید شهریه (کمتر از ۵ روز)
                </h3>
                {players.filter((p) => p.remainingDays < 5).length === 0 ? (
                  <p className="text-xs text-emerald-600 dark:text-[#10B981] font-medium">
                    اعتبار دوره تمام بازیکنان بیش از ۵ روز است.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-white/8">
                    {players
                      .filter((p) => p.remainingDays < 5)
                      .map((p) => (
                        <div
                          key={p.id}
                          className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {p.fullName}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-zinc-400 tabular-nums">
                              {getAgeGroupShortLabel(p.ageGroup)} · باقی‌مانده:{' '}
                              <strong
                                className={
                                  p.remainingDays <= 0
                                    ? 'text-red-600 dark:text-[#EF4444]'
                                    : 'text-amber-600 dark:text-[#F59E0B]'
                                }
                              >
                                {toPersianDigits(p.remainingDays)} روز
                              </strong>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setInvoicePlayerId(p.id);
                              setActiveTab('finance');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-[#F5B800]/15 text-amber-800 dark:text-[#FFD43B] border border-amber-400/70 dark:border-[#F5B800]/30 text-xs font-bold hover:bg-amber-100 dark:hover:bg-[#F5B800]/25 whitespace-nowrap"
                          >
                            صدور فاکتور
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </section>

              <section className="glass-panel rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    آخرین تیکت‌های مصدومیت
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('injuries')}
                    className="text-xs font-bold text-amber-700 dark:text-[#FFD43B] hover:underline"
                  >
                    مدیریت مصدومیت‌ها
                  </button>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-white/8">
                  {injuries.slice(0, 3).map((inj) => {
                    const p = players.find((pl) => pl.id === inj.playerId);
                    return (
                      <div
                        key={inj.id}
                        className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {p?.fullName} — {inj.area}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                            {inj.description}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-bold whitespace-nowrap ${
                            inj.status === 'reviewed'
                              ? 'text-emerald-600 dark:text-[#10B981]'
                              : 'text-red-600 dark:text-[#EF4444]'
                          }`}
                        >
                          {inj.status === 'reviewed' ? 'بررسی شد' : 'در انتظار بررسی'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* تب ۱: لیست بازیکنان و رده‌های سنی */}
        {activeTab === 'players' && (
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                  مدیریت بازیکنان و رده‌های سنی
                </h1>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                  پایش لحظه‌ای درصد حضور، اعتبار دوره، پرونده محرمانه استعدادیابی و بازرسی پنل بازیکن
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportCSV}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-[#161922] border border-amber-400/70 dark:border-[#F5B800]/35 hover:bg-amber-100 dark:hover:bg-[#F5B800]/15 text-xs font-bold text-amber-800 dark:text-[#FFD43B] transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>خروجی Excel (CSV فارسی)</span>
              </button>
            </div>

            <div className="glass-panel rounded-2xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B0D13] border border-slate-200 dark:border-white/8 overflow-x-auto">
                {AGE_FILTERS.map((f) => {
                  const active = ageFilter === f.id;
                  const count =
                    f.id === 'all'
                      ? players.length
                      : players.filter((p) => p.ageGroup === f.id).length;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setAgeFilter(f.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                        active
                          ? 'bg-[#F5B800] text-slate-950 font-black'
                          : 'text-slate-600 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/5'
                      }`}
                    >
                      {f.label} ({toPersianDigits(count)})
                    </button>
                  );
                })}
              </div>

              <div className="relative xl:w-72">
                <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجوی نام، پست یا موبایل..."
                  className={`${inputClass} pr-10 pl-3.5 py-2.5`}
                />
              </div>
            </div>

            <div className="glass-panel rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1017]/80 text-[11px] text-slate-500 dark:text-zinc-400">
                      <th className="py-3.5 px-4 font-bold">نام بازیکن</th>
                      <th className="py-3.5 px-3 font-bold">رده سنی</th>
                      <th className="py-3.5 px-3 font-bold">پست / تماس</th>
                      <th className="py-3.5 px-3 font-bold">حضور / غیبت</th>
                      <th className="py-3.5 px-3 font-bold">اعتبار دوره</th>
                      <th className="py-3.5 px-4 font-bold text-left">عملیات فنی و بازرسی</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/8 text-xs">
                    {filteredPlayers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-slate-500 dark:text-zinc-400">
                          بازیکنی مطابق فیلتر انتخاب‌شده یافت نشد.
                        </td>
                      </tr>
                    ) : (
                      filteredPlayers.map((p) => {
                        const stats = calculatePlayerAttendance(p.id, sessions);
                        const notesCount = scoutingNotes.filter((n) => n.playerId === p.id).length;
                        const creditTone =
                          p.remainingDays <= 0
                            ? 'text-red-600 dark:text-[#EF4444]'
                            : p.remainingDays < 5
                            ? 'text-amber-600 dark:text-[#F59E0B]'
                            : 'text-emerald-600 dark:text-[#10B981]';

                        return (
                          <tr
                            key={p.id}
                            className="hover:bg-slate-50/90 dark:hover:bg-white/[0.025] transition-colors"
                          >
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <p className="font-bold text-slate-900 dark:text-white text-sm">
                                {p.fullName}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums mt-0.5">
                                پیراهن #{toPersianDigits(p.jerseyNumber)} · {toPersianDigits(p.age)}{' '}
                                سال · {toPersianDigits(p.heightCm)} سم
                              </p>
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap text-slate-700 dark:text-zinc-200 font-medium">
                              {getAgeGroupShortLabel(p.ageGroup)}
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap">
                              <p className="text-slate-800 dark:text-zinc-200 font-medium">
                                {p.position}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums mt-0.5">
                                {toPersianDigits(p.phone)}
                              </p>
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap tabular-nums">
                              <p className="font-bold text-emerald-600 dark:text-[#10B981]">
                                {stats.hasRecords
                                  ? `${toPersianDigits(stats.attendanceRate)}٪ حضور`
                                  : 'بدون جلسه ثبت‌شده'}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                                غیبت: {toPersianDigits(stats.absent)} · تأخیر:{' '}
                                {toPersianDigits(stats.late)}
                              </p>
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap tabular-nums">
                              <p className={`font-black ${creditTone}`}>
                                {p.remainingDays <= 0
                                  ? 'منقضی (۰ روز)'
                                  : `${toPersianDigits(p.remainingDays)} روز`}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5">
                                {p.remainingDays <= 0
                                  ? 'نیاز به تمدید فوری'
                                  : p.remainingDays < 5
                                  ? 'هشدار تمدید'
                                  : 'فعال'}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setScoutingPlayerId(p.id)}
                                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-50 dark:bg-[#F5B800]/12 hover:bg-amber-100 dark:hover:bg-[#F5B800]/25 border border-amber-400/70 dark:border-[#F5B800]/30 text-amber-800 dark:text-[#FFD43B] font-bold transition-colors tabular-nums"
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>پرونده فنی و استعدادیابی ({toPersianDigits(notesCount)})</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onImpersonatePlayer(p.id, role)}
                                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/12 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-200 font-bold transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>مشاهده پنل بازیکن</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* تب ۲: حضور و غیاب روزهای زوج */}
        {activeTab === 'attendance' && (
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                  حضور و غیاب جلسات تمرینی (روزهای زوج)
                </h1>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                  جلسات رسمی شنبه، دوشنبه و چهارشنبه — تغییر هر وضعیت بلافاصله درصد حضور و آمار غیبت بازیکن را به‌روزرسانی می‌کند.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewSessionOpen((v) => !v)}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F5B800] text-slate-950 font-black text-xs hover:bg-[#FFD43B] transition-colors whitespace-nowrap shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن جلسه روز زوج جدید</span>
              </button>
            </div>

            {newSessionOpen && (
              <form
                onSubmit={handleCreateSession}
                className="glass-panel rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    روز زوج هفته
                  </label>
                  <select
                    value={newDayName}
                    onChange={(e) =>
                      setNewDayName(e.target.value as 'شنبه' | 'دوشنبه' | 'چهارشنبه')
                    }
                    className={`${inputClass} px-3 py-2.5`}
                  >
                    <option value="شنبه">شنبه</option>
                    <option value="دوشنبه">دوشنبه</option>
                    <option value="چهارشنبه">چهارشنبه</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    تاریخ شمسی
                  </label>
                  <input
                    type="text"
                    value={toPersianDigits(newSessionDate)}
                    onChange={(e) => setNewSessionDate(e.target.value)}
                    placeholder="۱۴۰۵/۰۹/۲۸"
                    className={`${inputClass} px-3 py-2.5 tabular-nums`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    عنوان جلسه تمرینی
                  </label>
                  <input
                    type="text"
                    value={newSessionTitle}
                    onChange={(e) => setNewSessionTitle(e.target.value)}
                    className={`${inputClass} px-3 py-2.5`}
                  />
                </div>
                <button
                  type="submit"
                  className="py-2.5 px-4 rounded-xl bg-emerald-600 dark:bg-[#10B981] text-white dark:text-[#07080A] font-black text-xs hover:brightness-110 transition-all"
                >
                  ثبت جلسه جدید
                </button>
              </form>
            )}

            <div className="glass-panel rounded-2xl p-4 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {sessions.map((sess) => {
                  const active = currentSession?.id === sess.id;
                  return (
                    <button
                      key={sess.id}
                      type="button"
                      onClick={() => setSelectedSessionId(sess.id)}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-colors text-right tabular-nums ${
                        active
                          ? 'bg-[#F5B800] text-slate-950 border-[#F5B800] font-black shadow-sm'
                          : 'bg-slate-50 dark:bg-[#0B0D13] text-slate-800 dark:text-zinc-200 border-slate-200 dark:border-white/10 hover:border-amber-400 dark:hover:border-[#F5B800]/40'
                      }`}
                    >
                      <span className="block">
                        {sess.dayName} {toPersianDigits(sess.date)}
                      </span>
                      <span
                        className={`block text-[10px] mt-0.5 font-normal ${
                          active ? 'text-slate-900/80' : 'text-slate-500 dark:text-zinc-400'
                        }`}
                      >
                        {sess.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B0D13] border border-slate-200 dark:border-white/8 overflow-x-auto">
                {AGE_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setAgeFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                      ageFilter === f.id
                        ? 'bg-white dark:bg-white/15 text-amber-800 dark:text-[#FFD43B] shadow-xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {currentSession && (
              <div className="glass-panel rounded-2xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1017]/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                    لیست حضور و غیاب جلسه {currentSession.dayName} {toPersianDigits(currentSession.date)}
                  </span>
                  <div className="flex items-center gap-4 tabular-nums">
                    <span className="text-emerald-600 dark:text-[#10B981] font-bold">
                      حاضر:{' '}
                      {toPersianDigits(
                        filteredPlayers.filter((p) => currentSession.records[p.id] === 'present')
                          .length
                      )}
                    </span>
                    <span className="text-amber-600 dark:text-[#F59E0B] font-bold">
                      تأخیر:{' '}
                      {toPersianDigits(
                        filteredPlayers.filter((p) => currentSession.records[p.id] === 'late').length
                      )}
                    </span>
                    <span className="text-red-600 dark:text-[#EF4444] font-bold">
                      غایب:{' '}
                      {toPersianDigits(
                        filteredPlayers.filter((p) => currentSession.records[p.id] === 'absent')
                          .length
                      )}
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-white/10 text-[11px] text-slate-500 dark:text-zinc-400">
                        <th className="py-3 px-4 font-bold">بازیکن</th>
                        <th className="py-3 px-3 font-bold">رده سنی</th>
                        <th className="py-3 px-3 font-bold">آمار کل فصل</th>
                        <th className="py-3 px-4 font-bold text-left">وضعیت این جلسه</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/8 text-xs">
                      {filteredPlayers.map((p) => {
                        const status = currentSession.records[p.id];
                        const stats = calculatePlayerAttendance(p.id, sessions);
                        return (
                          <tr
                            key={p.id}
                            className="hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                          >
                            <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                              {p.fullName}
                              <span className="text-[11px] text-slate-500 dark:text-zinc-400 font-normal mr-2">
                                ({p.position})
                              </span>
                            </td>
                            <td className="py-3.5 px-3 text-slate-600 dark:text-zinc-300 whitespace-nowrap">
                              {getAgeGroupShortLabel(p.ageGroup)}
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap tabular-nums">
                              <span className="text-emerald-600 dark:text-[#10B981] font-bold">
                                {stats.hasRecords
                                  ? `${toPersianDigits(stats.attendanceRate)}٪`
                                  : 'ثبت نشده'}
                              </span>
                              <span className="text-slate-300 dark:text-zinc-500 mx-1.5">·</span>
                              <span className="text-slate-600 dark:text-zinc-300">
                                {toPersianDigits(stats.absent)} غیبت کل
                              </span>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateAttendance(currentSession.id, p.id, 'present')
                                  }
                                  className={`px-3.5 py-1.5 rounded-lg font-bold transition-colors ${
                                    status === 'present'
                                      ? 'bg-emerald-600 dark:bg-[#10B981] text-white dark:text-[#07080A]'
                                      : 'bg-slate-100 dark:bg-[#0B0D13] text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-white/10 hover:text-slate-950 dark:hover:text-white'
                                  }`}
                                >
                                  حاضر
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateAttendance(currentSession.id, p.id, 'late')
                                  }
                                  className={`px-3.5 py-1.5 rounded-lg font-bold transition-colors ${
                                    status === 'late'
                                      ? 'bg-amber-500 dark:bg-[#F59E0B] text-slate-950'
                                      : 'bg-slate-100 dark:bg-[#0B0D13] text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-white/10 hover:text-slate-950 dark:hover:text-white'
                                  }`}
                                >
                                  تأخیر
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateAttendance(currentSession.id, p.id, 'absent')
                                  }
                                  className={`px-3.5 py-1.5 rounded-lg font-bold transition-colors ${
                                    status === 'absent'
                                      ? 'bg-red-600 dark:bg-[#EF4444] text-white'
                                      : 'bg-slate-100 dark:bg-[#0B0D13] text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-white/10 hover:text-slate-950 dark:hover:text-white'
                                  }`}
                                >
                                  غایب
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}

        {/* تب ۳: مدیریت تیکت‌های مصدومیت */}
        {activeTab === 'injuries' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                  مدیریت تیکت‌های مصدومیت بازیکنان
                </h1>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                  بررسی گزارش‌های مصدومیت و ثبت دستور ریکاوری (نمایش آنی در پنل بازیکن)
                </p>
              </div>
              <span className="text-xs font-bold text-red-600 dark:text-[#EF4444] tabular-nums">
                {toPersianDigits(pendingInjuriesCount)} تیکت بررسی‌نشده
              </span>
            </div>

            {injuries.length === 0 ? (
              <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-zinc-400">
                هیچ گزارش مصدومیتی ثبت نشده است.
              </div>
            ) : (
              <div className="space-y-4">
                {injuries.map((inj) => {
                  const player = players.find((p) => p.id === inj.playerId);
                  const draft = instructionDrafts[inj.id] ?? inj.coachInstruction ?? '';
                  const sevText =
                    inj.severity === 'mild'
                      ? 'خفیف'
                      : inj.severity === 'moderate'
                      ? 'متوسط'
                      : 'شدید — نیاز به معاینه';

                  return (
                    <article key={inj.id} className="glass-panel rounded-2xl p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
                            <span>{player?.fullName || 'بازیکن'}</span>
                            <span className="text-slate-300 dark:text-white/25">·</span>
                            <span className="text-amber-700 dark:text-[#FFD43B]">
                              ناحیه: {inj.area}
                            </span>
                            <span className="text-slate-300 dark:text-white/25">·</span>
                            <span
                              className={`text-xs font-bold ${
                                inj.severity === 'severe'
                                  ? 'text-red-600 dark:text-[#EF4444]'
                                  : inj.severity === 'moderate'
                                  ? 'text-amber-600 dark:text-[#F59E0B]'
                                  : 'text-emerald-600 dark:text-[#10B981]'
                              }`}
                            >
                              شدت: {sevText}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 tabular-nums">
                            {player ? getAgeGroupLabel(player.ageGroup) : ''} · ثبت:{' '}
                            {toPersianDigits(inj.createdAt)} · نیاز به فیزیوتراپی:{' '}
                            <strong
                              className={
                                inj.needsPhysio
                                  ? 'text-red-600 dark:text-[#EF4444]'
                                  : 'text-slate-800 dark:text-zinc-200'
                              }
                            >
                              {inj.needsPhysio ? 'بله' : 'خیر'}
                            </strong>
                          </p>
                        </div>

                        <span
                          className={`text-xs font-black ${
                            inj.status === 'reviewed'
                              ? 'text-emerald-600 dark:text-[#10B981]'
                              : 'text-red-600 dark:text-[#EF4444]'
                          }`}
                        >
                          {inj.status === 'reviewed'
                            ? 'بررسی شد / در حال ریکاوری'
                            : 'در انتظار بررسی مربی'}
                        </span>
                      </div>

                      <p className="text-sm text-slate-700 dark:text-zinc-200 mt-3.5 leading-relaxed bg-slate-50 dark:bg-[#0B0D13] p-3.5 rounded-xl border border-slate-200 dark:border-white/8">
                        {inj.description}
                      </p>

                      <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="text"
                          value={draft}
                          onChange={(e) =>
                            setInstructionDrafts((prev) => ({ ...prev, [inj.id]: e.target.value }))
                          }
                          placeholder="دستور ریکاوری مربی (مثلاً: ۳ جلسه تمرین سبک اختصاصی و کمپرس یخ)"
                          className={`flex-1 ${inputClass} px-3.5 py-2.5`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const instruction =
                              draft.trim() || '۳ جلسه تمرین سبک اختصاصی زیر نظر مربی بدنساز';
                            onReviewInjury(
                              inj.id,
                              instruction,
                              isAdmin ? 'مدیریت فنی آکادمی' : 'مربی رده نوجوانان'
                            );
                            onNotify(
                              'success',
                              'وضعیت مصدومیت به‌روزرسانی شد',
                              `دستور ریکاوری برای ${player?.fullName} ثبت و در پنل او نمایش داده شد.`
                            );
                          }}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 dark:bg-[#10B981] text-white dark:text-[#07080A] font-black text-xs hover:brightness-110 transition-all whitespace-nowrap shrink-0"
                        >
                          {inj.status === 'reviewed'
                            ? 'به‌روزرسانی دستور ریکاوری'
                            : 'تأیید بررسی و ثبت دستور ریکاوری'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* تب ۴: تخصیص برنامه تمرینی PDF */}
        {activeTab === 'programs' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAssignProgramSubmit}
              className="lg:col-span-6 glass-panel rounded-2xl p-6 space-y-4"
            >
              <div>
                <h1 className="text-lg font-black text-slate-900 dark:text-white">
                  تخصیص برنامه تمرینی هفتگی (PDF)
                </h1>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                  برنامه را برای یک بازیکن خاص یا کل یک رده سنی بارگذاری کنید تا بلافاصله در پنل آن‌ها قرار گیرد.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  محدوده تخصیص
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setProgramTargetType('player')}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                      programTargetType === 'player'
                        ? 'bg-[#F5B800] text-slate-950 border-[#F5B800] font-black'
                        : 'bg-slate-50 dark:bg-[#0B0D13] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/10'
                    }`}
                  >
                    بازیکن مشخص
                  </button>
                  <button
                    type="button"
                    onClick={() => setProgramTargetType('ageGroup')}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                      programTargetType === 'ageGroup'
                        ? 'bg-[#F5B800] text-slate-950 border-[#F5B800] font-black'
                        : 'bg-slate-50 dark:bg-[#0B0D13] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/10'
                    }`}
                  >
                    کل یک رده سنی
                  </button>
                </div>
              </div>

              {programTargetType === 'player' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    انتخاب بازیکن
                  </label>
                  <select
                    value={programTargetPlayerId}
                    onChange={(e) => setProgramTargetPlayerId(e.target.value)}
                    className={`${inputClass} px-3.5 py-2.5 text-sm`}
                  >
                    {players.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.fullName} — {getAgeGroupShortLabel(p.ageGroup)} ({p.position})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    انتخاب رده سنی
                  </label>
                  <select
                    value={programTargetGroup}
                    onChange={(e) => setProgramTargetGroup(e.target.value as AgeGroup)}
                    className={`${inputClass} px-3.5 py-2.5 text-sm`}
                  >
                    <option value="U10">{getAgeGroupLabel('U10')}</option>
                    <option value="U13">{getAgeGroupLabel('U13')}</option>
                    <option value="U16">{getAgeGroupLabel('U16')}</option>
                    <option value="U19">{getAgeGroupLabel('U19')}</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                  عنوان برنامه تمرینی
                </label>
                <input
                  type="text"
                  value={programTitle}
                  onChange={(e) => setProgramTitle(e.target.value)}
                  className={`${inputClass} px-3.5 py-2.5 text-sm`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                  شرح کوتاه تمرینات هفته
                </label>
                <textarea
                  rows={2}
                  value={programSummary}
                  onChange={(e) => setProgramSummary(e.target.value)}
                  className={`${inputClass} px-3.5 py-2 resize-none`}
                />
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingPdf(true);
                }}
                onDragLeave={() => setIsDraggingPdf(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingPdf(false);
                  handlePdfFile(e.dataTransfer.files?.[0] || null);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`p-5 rounded-xl border-2 border-dashed text-center cursor-pointer transition-colors ${
                  isDraggingPdf
                    ? 'border-amber-500 bg-amber-50 dark:bg-[#F5B800]/10'
                    : 'border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0B0D13] hover:border-amber-500/70 dark:hover:border-[#F5B800]/50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => handlePdfFile(e.target.files?.[0] || null)}
                />
                <UploadCloud className="w-7 h-7 text-amber-600 dark:text-[#F5B800] mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  {uploadedFileName
                    ? `فایل انتخاب‌شده: ${uploadedFileName}`
                    : 'فایل PDF را اینجا رها کنید یا برای انتخاب کلیک کنید'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                  در صورت عدم انتخاب فایل، فایل PDF رسمی آکادمی به‌صورت خودکار تولید و اختصاص داده می‌شود.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-l from-[#EAB308] to-[#FFD43B] text-slate-950 font-black text-sm hover:brightness-105 transition-all shadow-sm"
              >
                انتشار و تخصیص برنامه تمرینی
              </button>
            </form>

            <div className="lg:col-span-6 glass-panel rounded-2xl p-6">
              <h2 className="text-base font-black text-slate-900 dark:text-white mb-4">
                وضعیت برنامه تمرینی بازیکنان
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-white/8">
                {players.map((p) => (
                  <div
                    key={p.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {p.fullName}{' '}
                        <span className="text-xs font-normal text-slate-500 dark:text-zinc-400">
                          ({getAgeGroupShortLabel(p.ageGroup)})
                        </span>
                      </p>
                      <p className="text-xs text-amber-700 dark:text-[#FFD43B] font-medium truncate mt-0.5">
                        {p.program ? p.program.title : 'برنامه‌ای ثبت نشده است'}
                      </p>
                      {p.program && (
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums">
                          تاریخ بارگذاری: {toPersianDigits(p.program.uploadedAt)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onImpersonatePlayer(p.id, role)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-bold text-slate-700 dark:text-zinc-200 whitespace-nowrap shrink-0"
                    >
                      بررسی در پنل
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* تب ۵: سیستم مالی و کارت‌خوان حضوری */}
        {activeTab === 'finance' && isAdmin && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                  مدیریت مالی و تسویه کارت‌خوان حضوری
                </h1>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                  صدور فاکتور شهریه بدون درگاه آنلاین + تأیید کارت کشیدن در دفتر باشگاه و شارژ خودکار اعتبار دوره
                </p>
              </div>
              <div className="text-left tabular-nums">
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">درآمد تسویه‌شده این ماه</p>
                <p className="text-xl font-black text-emerald-600 dark:text-[#10B981]">
                  {formatToman(settledRevenue)}
                </p>
              </div>
            </div>

            <form onSubmit={handleIssueInvoiceSubmit} className="glass-panel rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                مرحله ۱ — صدور فاکتور شهریه جدید
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    انتخاب بازیکن
                  </label>
                  <select
                    value={invoicePlayerId}
                    onChange={(e) => setInvoicePlayerId(e.target.value)}
                    className={`${inputClass} px-3 py-2.5`}
                  >
                    {players.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.fullName} (باقی‌مانده: {toPersianDigits(p.remainingDays)} روز)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    نوع دوره اشتراک
                  </label>
                  <select
                    value={invoicePeriod}
                    onChange={(e) => {
                      const val = e.target.value as InvoicePeriodType;
                      setInvoicePeriod(val);
                      if (val === 'weekly') {
                        setInvoiceAmount('750000');
                        setInvoiceDesc('شهریه دوره هفتگی (۷ روزه) — آکادمی حزباوی');
                      } else {
                        setInvoiceAmount('2500000');
                        setInvoiceDesc('شهریه دوره ماهانه (۳۰ روزه) — آکادمی حزباوی');
                      }
                    }}
                    className={`${inputClass} px-3 py-2.5`}
                  >
                    <option value="monthly">دوره ماهانه — ۳۰ روزه</option>
                    <option value="weekly">دوره هفتگی — ۷ روزه</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    مبلغ (تومان)
                  </label>
                  <input
                    type="text"
                    value={toPersianDigits(invoiceAmount)}
                    onChange={(e) =>
                      setInvoiceAmount(toEnglishDigits(e.target.value).replace(/\D/g, ''))
                    }
                    className={`${inputClass} px-3 py-2.5 tabular-nums`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    توضیحات فاکتور
                  </label>
                  <input
                    type="text"
                    value={invoiceDesc}
                    onChange={(e) => setInvoiceDesc(e.target.value)}
                    className={`${inputClass} px-3 py-2.5`}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#F5B800] text-slate-950 font-black text-xs hover:bg-[#FFD43B] transition-colors flex items-center gap-2 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>صدور فاکتور (در انتظار کارت‌خوان دفتر)</span>
                </button>
              </div>
            </form>

            <div className="glass-panel rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  مرحله ۲ — دفتر کل فاکتورها و تأیید کارت‌خوان ({toPersianDigits(invoices.length)})
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1017]/80 text-[11px] text-slate-500 dark:text-zinc-400">
                      <th className="py-3 px-4 font-bold">بازیکن / شرح</th>
                      <th className="py-3 px-3 font-bold">مبلغ</th>
                      <th className="py-3 px-3 font-bold">دوره شارژ</th>
                      <th className="py-3 px-3 font-bold">تاریخ صدور / تسویه</th>
                      <th className="py-3 px-3 font-bold">وضعیت</th>
                      <th className="py-3 px-4 font-bold text-left">اقدام مالی</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/8 text-xs">
                    {invoices.map((inv) => {
                      const p = players.find((pl) => pl.id === inv.playerId);
                      return (
                        <tr
                          key={inv.id}
                          className="hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                        >
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-slate-900 dark:text-white">
                              {p?.fullName || 'بازیکن'}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                              {inv.description}
                            </p>
                          </td>
                          <td className="py-3.5 px-3 font-black text-amber-700 dark:text-[#FFD43B] whitespace-nowrap tabular-nums">
                            {formatToman(inv.amountToman)}
                          </td>
                          <td className="py-3.5 px-3 text-slate-700 dark:text-zinc-200 whitespace-nowrap tabular-nums font-bold">
                            +{toPersianDigits(inv.daysAdded)} روز
                          </td>
                          <td className="py-3.5 px-3 text-slate-600 dark:text-zinc-300 whitespace-nowrap tabular-nums">
                            <span className="block">صدور: {toPersianDigits(inv.issuedAt)}</span>
                            {inv.settledAt && (
                              <span className="block text-[11px] text-emerald-600 dark:text-[#10B981] font-bold">
                                تسویه: {toPersianDigits(inv.settledAt)}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            {inv.status === 'paid' ? (
                              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-[#10B981] font-bold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>تسویه‌شده (کارت‌خوان)</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-[#F59E0B] font-bold">
                                <Clock className="w-3.5 h-3.5" />
                                <span>در انتظار کارت‌خوان دفتر</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap text-left">
                            {inv.status === 'pending' ? (
                              <button
                                type="button"
                                onClick={() => onSettleInvoice(inv.id)}
                                className="px-3.5 py-2 rounded-xl bg-gradient-to-l from-[#10B981] to-[#F5B800] text-slate-950 font-black text-xs hover:brightness-105 transition-all inline-flex items-center gap-1.5 shadow-sm"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>تأیید تسویه کارت‌خوان و شارژ دوره</span>
                              </button>
                            ) : (
                              <span className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
                                کد پیگیری: {toPersianDigits(inv.trackingCode)}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* تب ۶: اعلانات و تیکت‌های والدین */}
        {activeTab === 'communications' && isAdmin && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-4">
              <div>
                <h1 className="text-base font-black text-slate-900 dark:text-white">
                  انتشار اطلاعیه جدید روی تابلو اعلانات
                </h1>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                  اطلاعیه پس از انتشار بلافاصله در پنل تمام بازیکنان نمایش داده می‌شود.
                </p>
              </div>

              <form onSubmit={handlePublishAnnouncementSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    دسته‌بندی اطلاعیه
                  </label>
                  <select
                    value={annCategory}
                    onChange={(e) => setAnnCategory(e.target.value as AnnouncementCategory)}
                    className={`${inputClass} px-3.5 py-2.5`}
                  >
                    <option value="فوری">فوری</option>
                    <option value="مسابقه دوستانه">مسابقه دوستانه</option>
                    <option value="برنامه تمرینی">برنامه تمرینی</option>
                    <option value="شرایط جوی اهواز">شرایط جوی اهواز</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    عنوان اطلاعیه
                  </label>
                  <input
                    type="text"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="مثلاً: زمان برگزاری مسابقه تدارکاتی رده نوجوانان"
                    className={`${inputClass} px-3.5 py-2.5`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    تاریخ و ساعت رویداد
                  </label>
                  <input
                    type="text"
                    value={toPersianDigits(annEventDate)}
                    onChange={(e) => setAnnEventDate(e.target.value)}
                    className={`${inputClass} px-3.5 py-2.5 tabular-nums`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    متن کامل اطلاعیه
                  </label>
                  <textarea
                    rows={4}
                    value={annBody}
                    onChange={(e) => setAnnBody(e.target.value)}
                    placeholder="جزئیات کامل اطلاعیه برای بازیکنان و والدین..."
                    className={`${inputClass} px-3.5 py-2.5 resize-none`}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#F5B800] text-slate-950 font-black text-xs hover:bg-[#FFD43B] transition-colors shadow-sm"
                >
                  انتشار آنی در تابلو اعلانات
                </button>
              </form>

              <div className="pt-4 border-t border-slate-200 dark:border-white/10">
                <p className="text-xs font-bold text-slate-700 dark:text-zinc-300 mb-2">
                  اطلاعیه‌های فعال ({toPersianDigits(announcements.length)})
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-zinc-400">
                  {announcements.map((a) => (
                    <li key={a.id} className="truncate">
                      <span className="text-amber-700 dark:text-[#FFD43B] font-bold">
                        {a.category}:
                      </span>{' '}
                      {a.title}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="lg:col-span-7 glass-panel rounded-2xl p-6">
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                تیکت‌ها و پیام‌های بازیکنان و والدین ({toPersianDigits(supportMessages.length)})
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                پاسخ ثبت‌شده بلافاصله در بخش «ارتباط مستقیم» پنل همان بازیکن نمایش داده می‌شود.
              </p>

              <div className="mt-5 space-y-4">
                {supportMessages.map((msg) => {
                  const p = players.find((pl) => pl.id === msg.playerId);
                  const draft = replyDrafts[msg.id] ?? '';
                  return (
                    <article
                      key={msg.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-[#0D1017] border border-slate-200 dark:border-white/10"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {p?.fullName || 'بازیکن'}{' '}
                          <span className="text-amber-700 dark:text-[#FFD43B] font-medium">
                            ← {msg.department}
                          </span>
                        </span>
                        <span className="text-slate-500 dark:text-zinc-400 tabular-nums">
                          {toPersianDigits(msg.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 dark:text-zinc-100 mt-1.5">
                        {msg.subject}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-zinc-300 mt-1 leading-relaxed">
                        {msg.message}
                      </p>

                      {msg.reply ? (
                        <div className="mt-3 p-3 rounded-lg bg-emerald-50 dark:bg-[#10B981]/10 border border-emerald-300 dark:border-[#10B981]/25">
                          <p className="text-[11px] font-bold text-emerald-700 dark:text-[#10B981]">
                            پاسخ ثبت‌شده ({msg.reply.responder} · {toPersianDigits(msg.reply.repliedAt)})
                          </p>
                          <p className="text-xs text-slate-800 dark:text-zinc-100 mt-1">
                            {msg.reply.text}
                          </p>
                        </div>
                      ) : (
                        <div className="mt-3 flex gap-2">
                          <input
                            type="text"
                            value={draft}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [msg.id]: e.target.value }))
                            }
                            placeholder="پاسخ مدیریت یا کادر فنی را بنویسید..."
                            className="flex-1 bg-white dark:bg-[#161922] border border-slate-300 dark:border-white/12 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-amber-500 dark:focus:border-[#F5B800]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (draft.trim().length < 3) {
                                onNotify('warning', 'متن پاسخ را وارد کنید');
                                return;
                              }
                              onReplySupportMessage(
                                msg.id,
                                draft.trim(),
                                'مدیریت آکادمی حزباوی'
                              );
                              setReplyDrafts((prev) => ({ ...prev, [msg.id]: '' }));
                              onNotify(
                                'success',
                                'پاسخ مدیریتی ثبت شد',
                                `پاسخ برای ${p?.fullName} ارسال گردید.`
                              );
                            }}
                            className="px-3.5 py-2 rounded-lg bg-[#F5B800] text-slate-950 font-black text-xs hover:bg-[#FFD43B] flex items-center gap-1 whitespace-nowrap"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>ارسال پاسخ</span>
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>

      <ScoutingDrawer
        player={scoutingPlayer}
        notes={scoutingNotes}
        defaultCoachName={
          isAdmin ? 'مدیریت فنی آکادمی حزباوی' : 'فرهاد حیدری (سرمربی نوجوانان)'
        }
        onClose={() => setScoutingPlayerId(null)}
        onAddNote={(note) => {
          onAddScoutingNote(note);
          onNotify(
            'success',
            'یادداشت محرمانه استعدادیابی ثبت شد',
            `در پرونده فنی ${scoutingPlayer?.fullName} ذخیره گردید.`
          );
        }}
      />
    </div>
  );
};
