import React, { useEffect, useState } from 'react';
import {
  FileText,
  Download,
  AlertTriangle,
  Activity,
  Bell,
  MessageSquare,
  ChevronDown,
  Phone,
  Edit3,
  X,
  ArrowRight,
  Receipt,
  CheckCircle2,
  Clock,
  Send,
  Copy,
  LogOut,
  Calendar,
} from 'lucide-react';
import {
  Announcement,
  AnnouncementCategory,
  AttendanceSession,
  InjurySeverity,
  InjuryTicket,
  Invoice,
  Player,
  SupportDepartment,
  SupportMessage,
} from '../types';
import { ACADEMY_INFO, FAQ_ITEMS, INJURY_AREAS } from '../data/initialState';
import {
  calculatePlayerAttendance,
  downloadProgramPDF,
  formatToman,
  getAgeGroupLabel,
  getNowJalaliDateTime,
  toEnglishDigits,
  toPersianDigits,
} from '../utils/persian';
import { AcademyCrest } from './AcademyCrest';

interface PlayerPanelProps {
  player: Player;
  sessions: AttendanceSession[];
  invoices: Invoice[];
  injuries: InjuryTicket[];
  announcements: Announcement[];
  supportMessages: SupportMessage[];
  impersonatedFrom: 'coach' | 'admin' | null;
  onExitImpersonation: () => void;
  onLogout: () => void;
  onUpdateProfile: (playerId: string, updates: Partial<Player>) => void;
  onSubmitInjury: (ticket: InjuryTicket) => void;
  onSubmitSupportMessage: (msg: SupportMessage) => void;
  onNotify: (type: 'success' | 'error' | 'warning' | 'info', title: string, message?: string) => void;
}

type PlayerTab = 'overview' | 'injury' | 'notices' | 'support';

export const PlayerPanel: React.FC<PlayerPanelProps> = ({
  player,
  sessions,
  invoices,
  injuries,
  announcements,
  supportMessages,
  impersonatedFrom,
  onExitImpersonation,
  onLogout,
  onUpdateProfile,
  onSubmitInjury,
  onSubmitSupportMessage,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<PlayerTab>('overview');

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editAge, setEditAge] = useState(String(player.age));
  const [editHeight, setEditHeight] = useState(String(player.heightCm));
  const [editWeight, setEditWeight] = useState(String(player.weightKg));
  const [editPosition, setEditPosition] = useState(player.position);

  const [injuryArea, setInjuryArea] = useState(INJURY_AREAS[0]);
  const [injurySeverity, setInjurySeverity] = useState<InjurySeverity>('mild');
  const [needsPhysio, setNeedsPhysio] = useState(false);
  const [injuryDesc, setInjuryDesc] = useState('');

  const [supportDept, setSupportDept] = useState<SupportDepartment>('کادر فنی (مربی)');
  const [supportSubject, setSupportSubject] = useState('');
  const [supportText, setSupportText] = useState('');

  const [noticeFilter, setNoticeFilter] = useState<AnnouncementCategory | 'all'>('all');
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  const playerInvoices = invoices.filter((inv) => inv.playerId === player.id);
  const playerInjuries = injuries.filter((inj) => inj.playerId === player.id);
  const playerMessages = supportMessages.filter((m) => m.playerId === player.id);
  const attendanceStats = calculatePlayerAttendance(player.id, sessions);

  const totalPeriod = Math.max(player.totalPeriodDays, player.remainingDays, 1);
  const progressPercent = Math.min(100, Math.round((player.remainingDays / totalPeriod) * 100));
  const isExpired = player.remainingDays <= 0;
  const isLowCredit = player.remainingDays > 0 && player.remainingDays < 5;

  const filteredAnnouncements =
    noticeFilter === 'all'
      ? announcements
      : announcements.filter((a) => a.category === noticeFilter);

  const inputClass =
    'w-full bg-slate-50 dark:bg-[#0B0D13] border border-slate-200 dark:border-white/12 rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:border-amber-500 dark:focus:border-[#F5B800] transition-colors';

  const handleOpenEditModal = () => {
    setEditAge(String(player.age));
    setEditHeight(String(player.heightCm));
    setEditWeight(String(player.weightKg));
    setEditPosition(player.position);
    setEditProfileOpen(true);
  };

  useEffect(() => {
    if (!editProfileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditProfileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editProfileOpen]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const ageNum = Number(toEnglishDigits(editAge));
    const heightNum = Number(toEnglishDigits(editHeight));
    const weightNum = Number(toEnglishDigits(editWeight));
    if (
      !Number.isFinite(ageNum) ||
      ageNum < 5 ||
      ageNum > 35 ||
      !Number.isFinite(heightNum) ||
      heightNum < 100 ||
      heightNum > 220 ||
      !Number.isFinite(weightNum) ||
      weightNum < 18 ||
      weightNum > 130
    ) {
      onNotify(
        'error',
        'مقادیر واردشده خارج از بازه مجاز است',
        'سن (۵ تا ۳۵ سال)، قد (۱۰۰ تا ۲۲۰ سانتی‌متر) و وزن (۱۸ تا ۱۳۰ کیلوگرم) را به‌درستی وارد کنید.'
      );
      return;
    }
    onUpdateProfile(player.id, {
      age: ageNum,
      heightCm: heightNum,
      weightKg: weightNum,
      position: editPosition.trim() || player.position,
    });
    setEditProfileOpen(false);
    onNotify('success', 'مشخصات فیزیکی به‌روزرسانی شد', 'اطلاعات جدید در پرونده شما ذخیره گردید.');
  };

  const handleInjurySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (injuryDesc.trim().length < 6) {
      onNotify(
        'warning',
        'توضیحات را کامل‌تر بنویسید',
        'لطفاً شرح کوتاهی از وضعیت درد یا زمان بروز آن وارد کنید.'
      );
      return;
    }
    const newTicket: InjuryTicket = {
      id: `inj-${Date.now()}`,
      playerId: player.id,
      area: injuryArea,
      severity: injurySeverity,
      needsPhysio,
      description: injuryDesc.trim(),
      createdAt: getNowJalaliDateTime(),
      status: 'pending',
    };
    onSubmitInjury(newTicket);
    setInjuryDesc('');
    setNeedsPhysio(false);
    setInjurySeverity('mild');
    onNotify(
      'success',
      'تیکت گزارش مصدومیت ثبت شد',
      'گزارش شما به صورت لحظه‌ای برای کادر فنی و مدیریت ارسال گردید.'
    );
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (supportSubject.trim().length < 3 || supportText.trim().length < 5) {
      onNotify('warning', 'موضوع و متن پیام الزامی است', 'لطفاً هر دو فیلد را تکمیل نمایید.');
      return;
    }
    const newMsg: SupportMessage = {
      id: `msg-${Date.now()}`,
      playerId: player.id,
      department: supportDept,
      subject: supportSubject.trim(),
      message: supportText.trim(),
      createdAt: getNowJalaliDateTime(),
    };
    onSubmitSupportMessage(newMsg);
    setSupportSubject('');
    setSupportText('');
    onNotify('success', 'پیام شما ارسال شد', `پیام برای «${supportDept}» ثبت گردید.`);
  };

  const handleDownloadPdf = () => {
    if (!player.program) {
      onNotify('info', 'برنامه‌ای ثبت نشده است', 'هنوز برنامه تمرینی هفتگی توسط مربی بارگذاری نشده است.');
      return;
    }
    downloadProgramPDF(player);
    onNotify('success', 'دانلود برنامه تمرینی آغاز شد', `فایل ${player.program.fileName} ذخیره گردید.`);
  };

  const getSeverityLabel = (s: InjurySeverity) => {
    if (s === 'mild') return { text: 'خفیف', color: 'text-emerald-600 dark:text-[#10B981]' };
    if (s === 'moderate') return { text: 'متوسط', color: 'text-amber-600 dark:text-[#F59E0B]' };
    return { text: 'شدید — نیاز به معاینه', color: 'text-red-600 dark:text-[#EF4444]' };
  };

  const getCategoryColor = (cat: AnnouncementCategory) => {
    switch (cat) {
      case 'فوری':
        return 'text-red-600 dark:text-[#EF4444]';
      case 'مسابقه دوستانه':
        return 'text-emerald-600 dark:text-[#10B981]';
      case 'شرایط جوی اهواز':
        return 'text-amber-600 dark:text-[#F59E0B]';
      default:
        return 'text-amber-700 dark:text-[#FFD43B]';
    }
  };

  return (
    <div className="min-h-[calc(100vh-52px)] pb-12">
      {/* بنر بازرسی نمای بازیکن */}
      {impersonatedFrom && (
        <div className="bg-amber-100/90 dark:bg-[#F5B800]/14 border-b border-amber-400/60 dark:border-[#F5B800]/35">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-bold text-amber-900 dark:text-[#FFD43B]">
              در حال مشاهده دقیق نمای پنل بازیکن:{' '}
              <span className="text-slate-950 dark:text-white">{player.fullName}</span>{' '}
              <span className="text-slate-700 dark:text-zinc-300 font-normal">
                (مشاهده اعتبار شارژشده، فاکتورها، تیکت مصدومیت و فایل PDF)
              </span>
            </p>
            <button
              type="button"
              onClick={onExitImpersonation}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F5B800] text-slate-950 text-xs font-black hover:bg-[#FFD43B] transition-colors whitespace-nowrap"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>بازگشت به {impersonatedFrom === 'admin' ? 'پنل مدیر کل' : 'پنل مربی'}</span>
            </button>
          </div>
        </div>
      )}

      {/* هدر ۳ ناحیه‌ای پنل بازیکن */}
      <header className="border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0B0D13]/85 backdrop-blur-md">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 shrink-0">
            <AcademyCrest className="w-10 h-11 shrink-0" />
            <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white whitespace-nowrap">
              پورتال بازیکن آکادمی حزباوی
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {(
              [
                { id: 'overview', label: 'نمای کلی و شهریه' },
                { id: 'injury', label: 'گزارش مصدومیت' },
                { id: 'notices', label: 'تابلو اعلانات' },
                { id: 'support', label: 'ارتباط و سوالات پرتکرار' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === item.id
                    ? 'border-amber-500 dark:border-[#F5B800] text-amber-700 dark:text-[#FFD43B] font-bold'
                    : 'border-transparent text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-zinc-200 transition-colors whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>خروج</span>
          </button>
        </div>

        {/* ناوبری موبایل */}
        <div className="md:hidden px-4 pb-3 flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              { id: 'overview', label: 'شهریه و برنامه' },
              { id: 'injury', label: 'مصدومیت' },
              { id: 'notices', label: 'اعلانات' },
              { id: 'support', label: 'پیام و FAQ' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                activeTab === item.id
                  ? 'bg-[#F5B800] text-slate-950'
                  : 'bg-slate-100 dark:bg-[#161922] text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/8'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 mt-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {getAgeGroupLabel(player.ageGroup)} · پست {player.position} · پیراهن شماره{' '}
              <span className="tabular-nums">{toPersianDigits(player.jerseyNumber)}</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
              {player.fullName}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-slate-600 dark:text-zinc-300 tabular-nums">
            <span>
              درصد حضور:{' '}
              <strong className="text-emerald-600 dark:text-[#10B981] font-black">
                {attendanceStats.hasRecords
                  ? `${toPersianDigits(attendanceStats.attendanceRate)}٪`
                  : 'ثبت نشده'}
              </strong>
            </span>
            <span className="text-slate-300 dark:text-white/20">/</span>
            <span>
              غیبت کل:{' '}
              <strong
                className={
                  attendanceStats.absent > 0
                    ? 'text-red-600 dark:text-[#EF4444]'
                    : 'text-slate-900 dark:text-white'
                }
              >
                {toPersianDigits(attendanceStats.absent)} جلسه
              </strong>
            </span>
            <span className="text-slate-300 dark:text-white/20">/</span>
            <button
              type="button"
              onClick={handleOpenEditModal}
              className="flex items-center gap-1 text-amber-700 dark:text-[#FFD43B] hover:underline font-bold"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>ویرایش مشخصات</span>
            </button>
          </div>
        </div>

        {/* بنر هشدار اعتبار کمتر از ۵ روز یا منقضی */}
        {(isLowCredit || isExpired) && (
          <div
            className={`rounded-xl p-4 flex items-start gap-3 border ${
              isExpired
                ? 'bg-red-50 dark:bg-[#EF4444]/12 border-red-300 dark:border-[#EF4444]/40 text-red-900 dark:text-red-100'
                : 'bg-amber-50 dark:bg-[#F59E0B]/12 border-amber-300 dark:border-[#F59E0B]/40 text-amber-950 dark:text-amber-100'
            }`}
          >
            <AlertTriangle
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                isExpired
                  ? 'text-red-600 dark:text-[#EF4444]'
                  : 'text-amber-600 dark:text-[#F59E0B]'
              }`}
            />
            <div className="text-xs sm:text-sm leading-relaxed">
              <p className="font-bold">
                {isExpired
                  ? 'اعتبار دوره ورزشی شما به پایان رسیده است!'
                  : `اعتبار دوره شما رو به اتمام است (${toPersianDigits(player.remainingDays)} روز باقی‌مانده).`}
              </p>
              <p className="text-slate-700 dark:text-zinc-200 mt-0.5">
                اعتبار دوره شما رو به اتمام است؛ لطفاً جهت تمدید و کارت‌خوان به دفتر باشگاه مراجعه کنید.
              </p>
            </div>
          </div>
        )}

        {/* تب ۱: نمای کلی، اشتراک، فاکتورها و برنامه PDF */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              <section className="glass-panel rounded-2xl p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      وضعیت اشتراک و شهریه حضوری
                    </p>
                    <h2 className="text-lg font-black text-slate-900 dark:text-white mt-1 tabular-nums">
                      {player.periodLabel} — {toPersianDigits(player.remainingDays)} روز باقی‌مانده از{' '}
                      {toPersianDigits(totalPeriod)} روز
                    </h2>
                  </div>
                  <span
                    className={`text-xs font-bold tabular-nums ${
                      isExpired
                        ? 'text-red-600 dark:text-[#EF4444]'
                        : isLowCredit
                        ? 'text-amber-600 dark:text-[#F59E0B]'
                        : 'text-emerald-600 dark:text-[#10B981]'
                    }`}
                  >
                    {isExpired
                      ? 'وضعیت: منقضی‌شده'
                      : isLowCredit
                      ? 'وضعیت: رو به اتمام'
                      : 'وضعیت: فعال و معتبر'}
                  </span>
                </div>

                <div className="mt-5">
                  <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-[#0B0D13] overflow-hidden border border-slate-200 dark:border-white/8">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isExpired
                          ? 'bg-[#EF4444]'
                          : isLowCredit
                          ? 'bg-[#F59E0B]'
                          : 'bg-gradient-to-l from-[#EAB308] to-[#10B981]'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400 mt-2 tabular-nums">
                    <span>عضویت از تاریخ {toPersianDigits(player.joinedAt)}</span>
                    <span>
                      {toPersianDigits(progressPercent)}٪ اعتبار باقی‌مانده · تسویه صرفاً از طریق کارت‌خوان دفتر باشگاه
                    </span>
                  </div>
                </div>

                <div className="mt-7 pt-6 border-t border-slate-200 dark:border-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Receipt className="w-4 h-4 text-amber-600 dark:text-[#F5B800]" />
                      <span>لیست فاکتورهای من ({toPersianDigits(playerInvoices.length)})</span>
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-zinc-400">
                      بدون درگاه آنلاین · کارت‌خوان حضوری
                    </span>
                  </div>

                  {playerInvoices.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-zinc-400 py-6 text-center border border-dashed border-slate-300 dark:border-white/10 rounded-xl">
                      هنوز فاکتوری برای شما صادر نشده است.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-right border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-white/10 text-[11px] text-slate-500 dark:text-zinc-400">
                            <th className="py-2.5 pl-3 font-medium">شرح دوره</th>
                            <th className="py-2.5 px-3 font-medium">مبلغ</th>
                            <th className="py-2.5 px-3 font-medium">تاریخ صدور</th>
                            <th className="py-2.5 px-3 font-medium">کد پیگیری</th>
                            <th className="py-2.5 pr-3 font-medium">وضعیت تسویه</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/8 text-xs">
                          {playerInvoices.map((inv) => (
                            <tr
                              key={inv.id}
                              className="hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors"
                            >
                              <td className="py-3.5 pl-3">
                                <p className="font-bold text-slate-900 dark:text-zinc-100">
                                  {inv.description}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums">
                                  اعتبار: +{toPersianDigits(inv.daysAdded)} روز
                                </p>
                              </td>
                              <td className="py-3.5 px-3 font-black text-amber-700 dark:text-[#FFD43B] whitespace-nowrap tabular-nums">
                                {formatToman(inv.amountToman)}
                              </td>
                              <td className="py-3.5 px-3 text-slate-600 dark:text-zinc-300 whitespace-nowrap tabular-nums">
                                {toPersianDigits(inv.issuedAt)}
                              </td>
                              <td className="py-3.5 px-3 text-slate-600 dark:text-zinc-300 whitespace-nowrap tabular-nums">
                                {toPersianDigits(inv.trackingCode)}
                              </td>
                              <td className="py-3.5 pr-3 whitespace-nowrap">
                                {inv.status === 'paid' ? (
                                  <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-[#10B981] font-bold">
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                    <span>تسویه‌شده (کارت‌خوان حضوری)</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-[#F59E0B] font-bold">
                                    <Clock className="w-3.5 h-3.5 shrink-0" />
                                    <span>در انتظار پرداخت در دفتر باشگاه</span>
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <section className="glass-panel rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-amber-600 dark:text-[#F5B800]" />
                    <span>برنامه تمرینی هفتگی</span>
                  </h2>
                  <span className="text-xs font-bold text-slate-500 dark:text-zinc-400">PDF</span>
                </div>

                {player.program ? (
                  <div className="mt-4 space-y-4">
                    <div>
                      <p className="text-sm font-bold text-amber-800 dark:text-[#FFD43B] leading-snug">
                        {player.program.title}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-zinc-300 mt-2 leading-relaxed">
                        {player.program.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-1.5 text-xs text-slate-500 dark:text-zinc-400 tabular-nums">
                      <div className="flex justify-between">
                        <span>تاریخ بارگذاری:</span>
                        <span className="text-slate-900 dark:text-zinc-200 font-bold">
                          {toPersianDigits(player.program.uploadedAt)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>تنظیم‌کننده:</span>
                        <span className="text-slate-900 dark:text-zinc-200 font-bold">
                          {player.program.assignedBy}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>نام فایل:</span>
                        <span
                          className="text-slate-800 dark:text-zinc-200 font-medium truncate max-w-[180px]"
                          dir="ltr"
                        >
                          {player.program.fileName}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-l from-[#EAB308] to-[#FFD43B] text-slate-950 font-black text-xs hover:brightness-105 transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>دانلود مستقیم برنامه تمرینی (PDF)</span>
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-4 leading-relaxed">
                    هنوز برنامه اختصاصی برای این هفته بارگذاری نشده است. پس از تخصیص توسط مربی، لینک دانلود اینجا فعال می‌شود.
                  </p>
                )}
              </section>

              <section className="glass-panel rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-black text-slate-900 dark:text-white">
                    پروفایل فیزیکی بازیکن
                  </h2>
                  <button
                    type="button"
                    onClick={handleOpenEditModal}
                    className="text-xs font-bold text-amber-700 dark:text-[#FFD43B] hover:underline"
                  >
                    ویرایش
                  </button>
                </div>

                <dl className="grid grid-cols-2 gap-y-4 gap-x-3 text-xs tabular-nums">
                  <div className="border-b border-slate-100 dark:border-white/8 pb-2.5">
                    <dt className="text-slate-500 dark:text-zinc-400">سن</dt>
                    <dd className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                      {toPersianDigits(player.age)} سال
                    </dd>
                  </div>
                  <div className="border-b border-slate-100 dark:border-white/8 pb-2.5">
                    <dt className="text-slate-500 dark:text-zinc-400">قد</dt>
                    <dd className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                      {toPersianDigits(player.heightCm)} سانتی‌متر
                    </dd>
                  </div>
                  <div className="border-b border-slate-100 dark:border-white/8 pb-2.5">
                    <dt className="text-slate-500 dark:text-zinc-400">وزن</dt>
                    <dd className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                      {toPersianDigits(player.weightKg)} کیلوگرم
                    </dd>
                  </div>
                  <div className="border-b border-slate-100 dark:border-white/8 pb-2.5">
                    <dt className="text-slate-500 dark:text-zinc-400">پای تخصصی</dt>
                    <dd className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                      {player.preferredFoot}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-slate-500 dark:text-zinc-400">شماره تماس ثبت‌شده</dt>
                    <dd className="text-sm font-bold text-amber-700 dark:text-[#FFD43B] mt-0.5">
                      {toPersianDigits(player.phone)}
                    </dd>
                  </div>
                </dl>
              </section>
            </div>
          </div>
        )}

        {/* تب ۲: تیکت گزارش مصدومیت */}
        {activeTab === 'injury' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5 glass-panel rounded-2xl p-6">
              <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-600 dark:text-[#F5B800]" />
                <span>ثبت تیکت گزارش مصدومیت و وضعیت بدنی</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
                در هر روز هفته پیش یا پس از تمرین می‌توانید درد، گرفتگی یا آسیب بدنی خود را جهت بررسی مربی ثبت کنید.
              </p>

              <form onSubmit={handleInjurySubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                    ناحیه آسیب‌دیده
                  </label>
                  <select
                    value={injuryArea}
                    onChange={(e) => setInjuryArea(e.target.value)}
                    className={`${inputClass} px-3.5 py-2.5`}
                  >
                    {INJURY_AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                    میزان درد / شدت وضعیت
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'mild', label: 'خفیف' },
                        { id: 'moderate', label: 'متوسط' },
                        { id: 'severe', label: 'شدید (معاینه)' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setInjurySeverity(opt.id)}
                        className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-colors ${
                          injurySeverity === opt.id
                            ? 'bg-[#F5B800] text-slate-950 border-[#F5B800] font-black'
                            : 'bg-slate-50 dark:bg-[#0B0D13] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/10 hover:border-amber-400 dark:hover:border-white/25'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                    آیا نیاز به مداوا یا فیزیوتراپی دارید؟
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setNeedsPhysio(true)}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                        needsPhysio
                          ? 'bg-red-50 dark:bg-[#EF4444]/20 text-red-700 dark:text-[#EF4444] border-red-400 dark:border-[#EF4444]/50'
                          : 'bg-slate-50 dark:bg-[#0B0D13] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      بله — نیاز به بررسی پزشکی
                    </button>
                    <button
                      type="button"
                      onClick={() => setNeedsPhysio(false)}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                        !needsPhysio
                          ? 'bg-emerald-50 dark:bg-[#10B981]/20 text-emerald-700 dark:text-[#10B981] border-emerald-400 dark:border-[#10B981]/50'
                          : 'bg-slate-50 dark:bg-[#0B0D13] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      خیر — صرفاً اطلاع به مربی
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                    توضیحات تکمیلی بازیکن
                  </label>
                  <textarea
                    rows={4}
                    value={injuryDesc}
                    onChange={(e) => setInjuryDesc(e.target.value)}
                    placeholder="زمان احساس درد، نحوه بروز آسیب و وضعیت فعلی هنگام راه رفتن یا دویدن را بنویسید..."
                    className={`${inputClass} px-3.5 py-2.5 resize-none leading-relaxed`}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-l from-[#EAB308] to-[#FFD43B] text-slate-950 font-black text-sm hover:brightness-105 transition-all"
                >
                  ارسال گزارش به کادر فنی
                </button>
              </form>
            </section>

            <section className="lg:col-span-7 glass-panel rounded-2xl p-6">
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                تیکت‌های مصدومیت من ({toPersianDigits(playerInjuries.length)})
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                پاسخ مربی و دستورالعمل‌های ریکاوری به‌صورت زنده در این لیست به‌روزرسانی می‌شود.
              </p>

              {playerInjuries.length === 0 ? (
                <div className="mt-6 p-8 rounded-xl border border-dashed border-slate-300 dark:border-white/12 text-center">
                  <p className="text-sm font-bold text-emerald-600 dark:text-[#10B981]">
                    وضعیت بدنی شما سالم ثبت شده است
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                    تاکنون هیچ تیکت مصدومیتی برای شما ثبت نشده است.
                  </p>
                </div>
              ) : (
                <div className="mt-5 divide-y divide-slate-200 dark:divide-white/10">
                  {playerInjuries.map((inj) => {
                    const sev = getSeverityLabel(inj.severity);
                    return (
                      <article key={inj.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                            <span>ناحیه: {inj.area}</span>
                            <span className="text-slate-300 dark:text-white/25">·</span>
                            <span className={`text-xs ${sev.color}`}>شدت: {sev.text}</span>
                          </div>
                          <span
                            className={`text-xs font-bold ${
                              inj.status === 'reviewed'
                                ? 'text-emerald-600 dark:text-[#10B981]'
                                : 'text-amber-600 dark:text-[#F59E0B]'
                            }`}
                          >
                            {inj.status === 'reviewed'
                              ? 'بررسی شد — دستور ریکاوری'
                              : 'در انتظار بررسی مربی'}
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 tabular-nums">
                          زمان ثبت: {toPersianDigits(inj.createdAt)} · نیاز به فیزیوتراپی:{' '}
                          {inj.needsPhysio ? 'بله' : 'خیر'}
                        </p>

                        <p className="text-sm text-slate-700 dark:text-zinc-200 mt-2.5 leading-relaxed">
                          {inj.description}
                        </p>

                        {inj.status === 'reviewed' && inj.coachInstruction && (
                          <div className="mt-3 p-3.5 rounded-xl bg-emerald-50 dark:bg-[#10B981]/10 border border-emerald-300 dark:border-[#10B981]/30">
                            <p className="text-xs font-bold text-emerald-700 dark:text-[#10B981]">
                              دستور ریکاوری کادر فنی ({inj.reviewedBy || 'مربی'}):
                            </p>
                            <p className="text-xs text-slate-800 dark:text-zinc-100 mt-1 leading-relaxed">
                              {inj.coachInstruction}
                            </p>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* تب ۳: تابلو اعلانات */}
        {activeTab === 'notices' && (
          <section className="glass-panel rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-white/10">
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-600 dark:text-[#F5B800]" />
                  <span>تابلو اعلانات و تقویم آکادمی</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                  اطلاعیه‌های رسمی، برنامه مسابقات دوستانه و هشدارهای شرایط جوی اهواز
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B0D13] border border-slate-200 dark:border-white/10 overflow-x-auto">
                {(
                  [
                    { id: 'all', label: 'همه' },
                    { id: 'فوری', label: 'فوری' },
                    { id: 'مسابقه دوستانه', label: 'مسابقه دوستانه' },
                    { id: 'برنامه تمرینی', label: 'برنامه تمرینی' },
                    { id: 'شرایط جوی اهواز', label: 'شرایط جوی اهواز' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setNoticeFilter(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                      noticeFilter === cat.id
                        ? 'bg-[#F5B800] text-slate-950 font-black'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredAnnouncements.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-zinc-400 py-10 text-center">
                اطلاعیه‌ای در این دسته‌بندی ثبت نشده است.
              </p>
            ) : (
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredAnnouncements.map((ann) => (
                  <article
                    key={ann.id}
                    className="p-5 rounded-xl bg-slate-50/80 dark:bg-[#11141B] border border-slate-200 dark:border-white/10 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`font-bold ${getCategoryColor(ann.category)}`}>
                          {ann.category}
                        </span>
                        <span className="text-slate-500 dark:text-zinc-400 tabular-nums">
                          {toPersianDigits(ann.publishedAt)}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white mt-2.5 leading-snug">
                        {ann.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-300 mt-2.5 leading-relaxed">
                        {ann.body}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/8 flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
                      <span className="flex items-center gap-1 text-amber-700 dark:text-[#FFD43B] font-bold">
                        <Calendar className="w-3.5 h-3.5" />
                        {toPersianDigits(ann.eventDate)}
                      </span>
                      <span>{ann.author}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* تب ۴: ارتباط مستقیم و FAQ */}
        {activeTab === 'support' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-6">
              <section className="glass-panel rounded-2xl p-6">
                <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-amber-600 dark:text-[#F5B800]" />
                  <span>ارسال پیام مستقیم به کادر فنی یا دفتر باشگاه</span>
                </h2>

                <form onSubmit={handleSupportSubmit} className="mt-4 space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                      گیرنده پیام
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['کادر فنی (مربی)', 'دفتر اداری و مالی'] as const).map((dept) => (
                        <button
                          key={dept}
                          type="button"
                          onClick={() => setSupportDept(dept)}
                          className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors ${
                            supportDept === dept
                              ? 'bg-[#F5B800] text-slate-950 border-[#F5B800] font-black'
                              : 'bg-slate-50 dark:bg-[#0B0D13] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/10'
                          }`}
                        >
                          {dept}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      موضوع پیام
                    </label>
                    <input
                      type="text"
                      value={supportSubject}
                      onChange={(e) => setSupportSubject(e.target.value)}
                      placeholder="مثلاً: هماهنگی ساعت تمرین یا تمدید شهریه"
                      className={`${inputClass} px-3.5 py-2.5`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      متن پیام
                    </label>
                    <textarea
                      rows={3}
                      value={supportText}
                      onChange={(e) => setSupportText(e.target.value)}
                      placeholder="پیام خود را بنویسید..."
                      className={`${inputClass} px-3.5 py-2.5 resize-none`}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-[#F5B800] text-slate-950 font-black text-xs hover:bg-[#FFD43B] transition-colors flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>ثبت و ارسال پیام</span>
                  </button>
                </form>

                <div className="mt-6 pt-5 border-t border-slate-200 dark:border-white/10">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                    پیام‌ها و پاسخ‌های من ({toPersianDigits(playerMessages.length)})
                  </h3>
                  {playerMessages.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      هنوز پیامی ارسال نکرده‌اید.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {playerMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className="p-4 rounded-xl bg-slate-50 dark:bg-[#0D1017] border border-slate-200 dark:border-white/8"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-amber-700 dark:text-[#FFD43B]">
                              {msg.department}
                            </span>
                            <span className="text-slate-500 dark:text-zinc-400 tabular-nums">
                              {toPersianDigits(msg.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
                            {msg.subject}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-zinc-300 mt-1 leading-relaxed">
                            {msg.message}
                          </p>
                          {msg.reply ? (
                            <div className="mt-3 p-3 rounded-lg bg-emerald-50 dark:bg-[#10B981]/10 border border-emerald-300 dark:border-[#10B981]/25">
                              <div className="flex items-center justify-between text-[11px] text-emerald-700 dark:text-[#10B981] font-bold">
                                <span>پاسخ {msg.reply.responder}</span>
                                <span className="tabular-nums">
                                  {toPersianDigits(msg.reply.repliedAt)}
                                </span>
                              </div>
                              <p className="text-xs text-slate-800 dark:text-zinc-100 mt-1 leading-relaxed">
                                {msg.reply.text}
                              </p>
                            </div>
                          ) : (
                            <p className="text-[11px] text-amber-700 dark:text-[#F59E0B] mt-2.5 font-bold">
                              در انتظار پاسخ از سوی {msg.department}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <section className="glass-panel rounded-2xl p-6">
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  سوالات پرتکرار آکادمی (FAQ)
                </h2>
                <div className="mt-4 divide-y divide-slate-200 dark:divide-white/10">
                  {FAQ_ITEMS.map((item) => {
                    const isOpen = openFaqId === item.id;
                    return (
                      <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                        <button
                          type="button"
                          onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                          className="w-full flex items-center justify-between gap-3 text-right py-1"
                        >
                          <span className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                            {item.question}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-amber-600 dark:text-[#F5B800] shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="text-xs text-slate-600 dark:text-zinc-300 mt-2.5 leading-relaxed pl-4">
                            {item.answer}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="glass-panel rounded-2xl p-6">
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  راه‌های ارتباطی سریع با دفتر باشگاه
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">{ACADEMY_INFO.address}</p>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ACADEMY_INFO.phones.map((num, idx) => (
                    <div
                      key={num}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0D1017] border border-slate-200 dark:border-white/10 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                          {idx === 0 ? 'تماس مستقیم دفتر باشگاه' : 'خط دوم و هماهنگی ثبت‌نام'}
                        </p>
                        <a
                          href={`tel:${num}`}
                          className="text-sm font-black text-amber-700 dark:text-[#FFD43B] hover:underline tabular-nums block mt-0.5"
                        >
                          {toPersianDigits(num)}
                        </a>
                      </div>
                      <a
                        href={`tel:${num}`}
                        className="p-2 rounded-lg bg-amber-100 dark:bg-[#F5B800]/15 text-amber-800 dark:text-[#FFD43B] hover:bg-amber-200 dark:hover:bg-[#F5B800]/25 transition-colors"
                        aria-label={`تماس با ${toPersianDigits(num)}`}
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>

                <div className="mt-3 p-4 rounded-xl bg-emerald-50 dark:bg-[#10B981]/10 border border-emerald-300 dark:border-[#10B981]/30 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-emerald-700 dark:text-[#10B981]">
                      پشتیبانی واتساپ آکادمی حزباوی
                    </p>
                    <p className="text-xs text-slate-700 dark:text-zinc-300 mt-0.5 tabular-nums">
                      ارسال مدارک ثبت‌نام و فیش بیمه ورزشی: {toPersianDigits(ACADEMY_INFO.whatsapp)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(ACADEMY_INFO.whatsapp);
                        onNotify(
                          'success',
                          'شماره واتساپ آکادمی کپی شد',
                          `شماره ${toPersianDigits(ACADEMY_INFO.whatsapp)} آماده ارسال پیام در واتساپ است.`
                        );
                      } catch {
                        onNotify('info', 'شماره واتساپ آکادمی', toPersianDigits(ACADEMY_INFO.whatsapp));
                      }
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 dark:bg-[#10B981] text-white dark:text-[#07080A] font-black text-xs hover:brightness-110 transition-all whitespace-nowrap"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>کپی شماره واتساپ</span>
                  </button>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      {/* مودال ویرایش مشخصات فیزیکی */}
      {editProfileOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditProfileOpen(false)}
        >
          <div
            className="glass-panel rounded-2xl max-w-md w-full p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setEditProfileOpen(false)}
              className="absolute top-4 left-4 p-1.5 rounded-lg text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
              aria-label="بستن پنجره"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-black text-slate-900 dark:text-white">
              ویرایش مشخصات فیزیکی بازیکن
            </h3>
            <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1">
                    سن (سال)
                  </label>
                  <input
                    type="text"
                    value={toPersianDigits(editAge)}
                    onChange={(e) => setEditAge(toEnglishDigits(e.target.value).replace(/\D/g, ''))}
                    className={`${inputClass} px-3 py-2 tabular-nums`}
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1">
                    قد (سانتی‌متر)
                  </label>
                  <input
                    type="text"
                    value={toPersianDigits(editHeight)}
                    onChange={(e) => setEditHeight(toEnglishDigits(e.target.value).replace(/\D/g, ''))}
                    className={`${inputClass} px-3 py-2 tabular-nums`}
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1">
                    وزن (کیلوگرم)
                  </label>
                  <input
                    type="text"
                    value={toPersianDigits(editWeight)}
                    onChange={(e) => setEditWeight(toEnglishDigits(e.target.value).replace(/\D/g, ''))}
                    className={`${inputClass} px-3 py-2 tabular-nums`}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-zinc-400 mb-1">
                  پست تخصصی
                </label>
                <input
                  type="text"
                  value={editPosition}
                  onChange={(e) => setEditPosition(e.target.value)}
                  className={`${inputClass} px-3.5 py-2`}
                />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#F5B800] text-slate-950 font-black text-xs hover:bg-[#FFD43B]"
                >
                  ذخیره تغییرات
                </button>
                <button
                  type="button"
                  onClick={() => setEditProfileOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-zinc-300 text-xs font-bold hover:bg-slate-200 dark:hover:bg-white/10"
                >
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
