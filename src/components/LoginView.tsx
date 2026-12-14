import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Phone,
  MapPin,
  Copy,
  Check,
  Navigation,
  X,
  Lock,
  Smartphone,
  UserPlus,
  LogIn,
  ShieldCheck,
  ClipboardCheck,
  User,
} from 'lucide-react';
import { ActiveView, AgeGroup, Player } from '../types';
import { ACADEMY_INFO, ACADEMY_MEDIA } from '../data/initialState';
import {
  getAgeGroupLabel,
  getNowJalaliDate,
  isValidIranMobile,
  toEnglishDigits,
  toPersianDigits,
} from '../utils/persian';
import { AcademyCrest } from './AcademyCrest';

interface LoginViewProps {
  players: Player[];
  onLoginSuccess: (view: ActiveView, playerId?: string) => void;
  onRegisterPlayer: (player: Player) => void;
  onNotify: (type: 'success' | 'error' | 'warning' | 'info', title: string, message?: string) => void;
}

type AuthRole = 'player' | 'coach' | 'admin';

export const LoginView: React.FC<LoginViewProps> = ({
  players,
  onLoginSuccess,
  onRegisterPlayer,
  onNotify,
}) => {
  const [role, setRole] = useState<AuthRole>('player');
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');

  const [phone, setPhone] = useState('09164201855');
  const [password, setPassword] = useState('Hazbavi@1405');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAgeGroup, setRegAgeGroup] = useState<AgeGroup>('U16');
  const [regPosition, setRegPosition] = useState('هافبک میانی');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotPhone, setForgotPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);

  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);
  const [pitchImgError, setPitchImgError] = useState(false);

  useEffect(() => {
    if (otpTimer <= 0) return;
    const id = window.setInterval(() => {
      setOtpTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [otpTimer]);

  useEffect(() => {
    if (!forgotOpen && !mapModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setForgotOpen(false);
        setMapModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [forgotOpen, mapModalOpen]);

  const normalizedLoginPhone = toEnglishDigits(phone).replace(/\s|-/g, '');
  const loginPhoneValid = isValidIranMobile(normalizedLoginPhone);

  const normalizedRegPhone = toEnglishDigits(regPhone).replace(/\s|-/g, '');
  const regPhoneValid = isValidIranMobile(normalizedRegPhone);

  const getPasswordStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd) || /\d/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    return score;
  };
  const regStrength = getPasswordStrength(regPassword);

  const handleCopyPhone = async (num: string) => {
    try {
      await navigator.clipboard.writeText(num);
      setCopiedPhone(num);
      onNotify('success', 'شماره تماس کپی شد', `شماره ${toPersianDigits(num)} در حافظه کپی گردید.`);
      window.setTimeout(() => setCopiedPhone(null), 2000);
    } catch {
      onNotify('info', 'شماره تماس دفتر باشگاه', toPersianDigits(num));
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginPhoneValid) {
      onNotify('error', 'شماره موبایل نامعتبر است', 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.');
      return;
    }
    if (password.trim().length < 4) {
      onNotify('error', 'رمز عبور کوتاه است', 'لطفاً رمز عبور خود را به درستی وارد نمایید.');
      return;
    }

    if (role === 'player') {
      const exactMatch = players.find((p) => p.phone === normalizedLoginPhone);
      if (exactMatch) {
        onNotify(
          'success',
          `خوش آمدید، ${exactMatch.fullName}`,
          'ورود به پنل اختصاصی بازیکن با موفقیت انجام شد.'
        );
        onLoginSuccess('player', exactMatch.id);
      } else {
        const samplePlayer = players[0];
        onNotify(
          'info',
          `ورود در حالت دمو با حساب ${samplePlayer.fullName}`,
          'این شماره در لیست نمونه نبود؛ برای ثبت شماره جدید می‌توانید از تب «ثبت‌نام بازیکن جدید» استفاده کنید.'
        );
        onLoginSuccess('player', samplePlayer.id);
      }
    } else if (role === 'coach') {
      onNotify('success', 'ورود موفق به پنل کادر فنی', 'به داشبورد مدیریت تمرین و استعدادیابی خوش آمدید.');
      onLoginSuccess('coach');
    } else {
      onNotify('success', 'ورود موفق مدیر کل آکادمی', 'دسترسی کامل مالی، فنی و مدیریتی فعال شد.');
      onLoginSuccess('admin');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (regName.trim().length < 3) {
      onNotify('error', 'نام و نام خانوادگی را وارد کنید', 'لطفاً نام کامل بازیکن را وارد نمایید.');
      return;
    }
    if (!regPhoneValid) {
      onNotify('error', 'شماره موبایل نامعتبر است', 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.');
      return;
    }
    if (regPassword.length < 6) {
      onNotify('error', 'رمز عبور ضعیف است', 'رمز عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }

    const existing = players.find((p) => p.phone === normalizedRegPhone);
    if (existing) {
      onNotify('warning', 'این شماره قبلاً ثبت شده است', 'لطفاً از تب ورود به حساب استفاده نمایید.');
      return;
    }

    const ageByGroup: Record<AgeGroup, number> = { U10: 9, U13: 12, U16: 15, U19: 18 };
    const newPlayer: Player = {
      id: `p-${Date.now()}`,
      fullName: regName.trim(),
      phone: normalizedRegPhone,
      ageGroup: regAgeGroup,
      age: ageByGroup[regAgeGroup],
      heightCm: regAgeGroup === 'U10' ? 138 : regAgeGroup === 'U13' ? 156 : regAgeGroup === 'U16' ? 173 : 180,
      weightKg: regAgeGroup === 'U10' ? 33 : regAgeGroup === 'U13' ? 47 : regAgeGroup === 'U16' ? 63 : 72,
      position: regPosition.trim() || 'هافبک میانی',
      preferredFoot: 'راست',
      jerseyNumber: Math.floor(11 + Math.random() * 80),
      periodLabel: 'دوره آزمایشی ورود',
      remainingDays: 7,
      totalPeriodDays: 30,
      joinedAt: getNowJalaliDate(),
      program: null,
    };

    onRegisterPlayer(newPlayer);
    onNotify(
      'success',
      'ثبت‌نام بازیکن با موفقیت انجام شد',
      `پروفایل ${newPlayer.fullName} با ۷ روز اعتبار اولیه ایجاد گردید.`
    );
    onLoginSuccess('player', newPlayer.id);
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const norm = toEnglishDigits(forgotPhone).replace(/\s|-/g, '');
    if (!isValidIranMobile(norm)) {
      onNotify('error', 'شماره موبایل معتبر نیست', 'شماره موبایل ثبت‌شده در باشگاه را وارد کنید.');
      return;
    }
    setForgotStep(2);
    setOtpTimer(90);
    onNotify('info', 'کد تأیید پیامکی ارسال شد', 'در حالت دمو می‌توانید کد ۱۲۳۴ را وارد کنید.');
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOtp = toEnglishDigits(otpCode).trim();
    if (cleanOtp.length !== 4) {
      onNotify('error', 'کد تأیید ۴ رقمی است', 'لطفاً کد ارسال‌شده را کامل وارد کنید.');
      return;
    }
    if (newPassword.length < 6) {
      onNotify('error', 'رمز جدید کوتاه است', 'رمز عبور جدید حداقل ۶ کاراکتر باشد.');
      return;
    }
    setForgotOpen(false);
    setForgotStep(1);
    setOtpCode('');
    setNewPassword('');
    onNotify('success', 'رمز عبور با موفقیت تغییر یافت', 'اکنون می‌توانید با رمز عبور جدید وارد شوید.');
  };

  const inputBaseClass =
    'w-full bg-slate-50 dark:bg-[#0C0E14] border border-slate-200 dark:border-white/12 rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:border-amber-500 dark:focus:border-[#F5B800] transition-colors';

  return (
    <div className="min-h-[calc(100vh-52px)] tactical-pitch-bg relative">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* ستون راست: فرم احراز هویت */}
          <section className="lg:col-span-5 flex flex-col justify-between glass-panel rounded-2xl p-6 sm:p-8">
            <div>
              <div className="flex items-center gap-3.5 pb-6 border-b border-slate-200 dark:border-white/10">
                <AcademyCrest className="w-14 h-16 shrink-0 drop-shadow-sm" />
                <div className="min-w-0">
                  <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight text-balance">
                    {ACADEMY_INFO.brandTitle}
                  </h1>
                  <p className="text-xs text-amber-700 dark:text-[#FFD43B] mt-1 font-bold">
                    سامانه هوشمند بازیکنان و کادر فنی · {ACADEMY_INFO.city}
                  </p>
                </div>
              </div>

              {/* سوئیچر نقش انیمیشنی */}
              <div className="mt-6">
                <p className="text-xs text-slate-500 dark:text-zinc-400 mb-2 font-medium">
                  انتخاب نقش کاربری جهت ورود
                </p>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B0D13] border border-slate-200 dark:border-white/10">
                  {(
                    [
                      { id: 'player', label: 'ورود بازیکن', icon: <User className="w-3.5 h-3.5" /> },
                      { id: 'coach', label: 'ورود مربی', icon: <ClipboardCheck className="w-3.5 h-3.5" /> },
                      { id: 'admin', label: 'مدیر کل', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
                    ] as const
                  ).map((item) => {
                    const active = role === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setRole(item.id);
                          if (item.id !== 'player') setAuthTab('login');
                        }}
                        className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                          active
                            ? 'bg-[#F5B800] text-[#07080A] shadow-sm font-black'
                            : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {role === 'player' && (
                <div className="flex items-center gap-6 mt-5 border-b border-slate-200 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setAuthTab('login')}
                    className={`pb-2.5 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                      authTab === 'login'
                        ? 'border-amber-500 dark:border-[#F5B800] text-amber-700 dark:text-[#FFD43B]'
                        : 'border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    ورود به حساب
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthTab('register')}
                    className={`pb-2.5 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                      authTab === 'register'
                        ? 'border-amber-500 dark:border-[#F5B800] text-amber-700 dark:text-[#FFD43B]'
                        : 'border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    ثبت‌نام بازیکن جدید
                  </button>
                </div>
              )}

              {authTab === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                      شماره موبایل (۱۱ رقمی)
                    </label>
                    <div className="relative">
                      <Smartphone className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="tel"
                        dir="ltr"
                        value={toPersianDigits(phone)}
                        onChange={(e) => setPhone(toEnglishDigits(e.target.value))}
                        placeholder="۰۹۱۶۱۲۳۴۵۶۷"
                        className={`${inputBaseClass} pr-10 pl-14 py-3 text-right tabular-nums`}
                      />
                      {phone.length > 0 && (
                        <span
                          className={`absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold ${
                            loginPhoneValid
                              ? 'text-emerald-600 dark:text-[#10B981]'
                              : 'text-amber-600 dark:text-[#F59E0B]'
                          }`}
                        >
                          {loginPhoneValid ? 'معتبر' : 'ناقص'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                      رمز عبور
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        dir="ltr"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`${inputBaseClass} pr-10 pl-11 py-3 text-right`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-[#FFD43B] p-1"
                        aria-label="نمایش یا مخفی‌سازی رمز عبور"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-300 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded accent-[#F5B800]"
                      />
                      <span>مرا به خاطر بسپار</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotPhone(phone);
                        setForgotStep(1);
                        setForgotOpen(true);
                      }}
                      className="text-xs font-bold text-amber-700 dark:text-[#FFD43B] hover:underline"
                    >
                      فراموشی رمز عبور؟
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-l from-[#EAB308] to-[#FFD43B] text-slate-950 font-black text-sm hover:brightness-105 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-md shadow-amber-500/20"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>
                      {role === 'player'
                        ? 'ورود به پنل بازیکن'
                        : role === 'coach'
                        ? 'ورود به پنل کادر فنی'
                        : 'ورود به پنل مدیر کل'}
                    </span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      نام و نام خانوادگی بازیکن
                    </label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="مثلاً: محمدرضا حیدری"
                      className={`${inputBaseClass} px-3.5 py-2.5`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                        شماره موبایل
                      </label>
                      <input
                        type="tel"
                        dir="ltr"
                        value={toPersianDigits(regPhone)}
                        onChange={(e) => setRegPhone(toEnglishDigits(e.target.value))}
                        placeholder="۰۹۱۶xxxxxxx"
                        className={`${inputBaseClass} px-3.5 py-2.5 text-right tabular-nums`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                        رده سنی
                      </label>
                      <select
                        value={regAgeGroup}
                        onChange={(e) => setRegAgeGroup(e.target.value as AgeGroup)}
                        className={`${inputBaseClass} px-3 py-2.5`}
                      >
                        <option value="U10">{getAgeGroupLabel('U10')}</option>
                        <option value="U13">{getAgeGroupLabel('U13')}</option>
                        <option value="U16">{getAgeGroupLabel('U16')}</option>
                        <option value="U19">{getAgeGroupLabel('U19')}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      پست تخصصی
                    </label>
                    <input
                      type="text"
                      value={regPosition}
                      onChange={(e) => setRegPosition(e.target.value)}
                      placeholder="دفاع میانی، هافبک طراح، مهاجم..."
                      className={`${inputBaseClass} px-3.5 py-2.5`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      رمز عبور دلخواه
                    </label>
                    <div className="relative">
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        dir="ltr"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="حداقل ۶ کاراکتر"
                        className={`${inputBaseClass} px-3.5 pl-10 py-2.5 text-right`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((v) => !v)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-600 dark:hover:text-[#FFD43B]"
                        aria-label="نمایش رمز عبور"
                      >
                        {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {regPassword.length > 0 && (
                      <div className="mt-2">
                        <div className="grid grid-cols-4 gap-1.5 h-1.5">
                          {[1, 2, 3, 4].map((lvl) => (
                            <div
                              key={lvl}
                              className={`rounded-full transition-colors ${
                                regStrength >= lvl
                                  ? regStrength <= 1
                                    ? 'bg-[#EF4444]'
                                    : regStrength <= 2
                                    ? 'bg-[#F59E0B]'
                                    : 'bg-[#10B981]'
                                  : 'bg-slate-200 dark:bg-white/10'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                          قدرت رمز عبور:{' '}
                          <span className="text-slate-900 dark:text-zinc-200 font-bold">
                            {regStrength <= 1
                              ? 'ضعیف'
                              : regStrength === 2
                              ? 'متوسط'
                              : regStrength === 3
                              ? 'خوب'
                              : 'قوی'}
                          </span>
                        </p>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-5 rounded-xl bg-gradient-to-l from-[#EAB308] to-[#FFD43B] text-slate-950 font-black text-sm hover:brightness-105 transition-all flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>تکمیل ثبت‌نام و ورود به پنل</span>
                  </button>
                </form>
              )}
            </div>

            {/* ورود سریع دمو */}
            <div className="mt-7 pt-5 border-t border-slate-200 dark:border-white/10">
              <p className="text-xs text-slate-500 dark:text-zinc-400 mb-3">
                ورود سریع جهت مشاهده و تست دمو:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onLoginSuccess('player', 'p-1')}
                  className="py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-[#0D1017] border border-slate-200 dark:border-white/10 hover:border-amber-500/60 dark:hover:border-[#F5B800]/50 text-xs font-bold text-slate-700 dark:text-zinc-200 hover:text-amber-800 dark:hover:text-[#FFD43B] transition-colors whitespace-nowrap"
                >
                  پنل بازیکن نمونه
                </button>
                <button
                  type="button"
                  onClick={() => onLoginSuccess('coach')}
                  className="py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-[#0D1017] border border-slate-200 dark:border-white/10 hover:border-amber-500/60 dark:hover:border-[#F5B800]/50 text-xs font-bold text-slate-700 dark:text-zinc-200 hover:text-amber-800 dark:hover:text-[#FFD43B] transition-colors whitespace-nowrap"
                >
                  پنل مربی نوجوانان
                </button>
                <button
                  type="button"
                  onClick={() => onLoginSuccess('admin')}
                  className="py-2.5 px-3 rounded-xl bg-amber-50 dark:bg-[#F5B800]/12 border border-amber-400/70 dark:border-[#F5B800]/35 hover:bg-amber-100 dark:hover:bg-[#F5B800]/20 text-xs font-black text-amber-800 dark:text-[#FFD43B] transition-colors whitespace-nowrap"
                >
                  پنل مدیر کل
                </button>
              </div>
            </div>
          </section>

          {/* ستون چپ: ویترین برند محمدامین حزباوی */}
          <section className="lg:col-span-7 flex flex-col justify-between glass-panel rounded-2xl p-6 sm:p-8 relative overflow-hidden">
            <div
              className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full opacity-20 dark:opacity-20 blur-3xl"
              style={{ background: 'radial-gradient(circle, #F5B800 0%, transparent 70%)' }}
            />

            <div className="relative z-10">
              <p className="text-xs font-bold text-amber-700 dark:text-[#FFD43B]">
                پرستیژ فوتبال حرفه‌ای خوزستان · استاندارد آموزشی مدرن
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-[2rem] font-black text-slate-900 dark:text-white mt-2 leading-tight text-balance">
                مسیر حرفه‌ای از چمن اهواز تا تیم‌های لیگ برتر ایران
              </h2>
              <p className="text-sm text-slate-600 dark:text-zinc-300 mt-3 leading-relaxed max-w-2xl">
                {ACADEMY_INFO.tagline}
              </p>

              {/* ۲ قاب تصویر حرفه‌ای با کادر طلایی */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <figure className="relative rounded-xl overflow-hidden gold-glow-frame bg-[#0B0D13] aspect-[4/3] group">
                  {!heroImgError ? (
                    <img
                      src={ACADEMY_MEDIA.heroPortraitUrl}
                      alt={ACADEMY_INFO.supervisionCaption}
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#1A1D26] to-[#090B10]">
                      <AcademyCrest className="w-16 h-18 mb-3" />
                      <span className="text-sm font-bold text-[#FFD43B]">محمدامین حزباوی</span>
                    </div>
                  )}
                  <figcaption className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/92 via-black/65 to-transparent">
                    <p className="text-xs sm:text-sm font-bold text-[#FFD43B] leading-snug">
                      {ACADEMY_INFO.supervisionCaption}
                    </p>
                    <p className="text-[11px] text-zinc-200 mt-1">
                      مدافع تیم ملی فوتبال ایران · الگوی انضباط و پیشرفت
                    </p>
                  </figcaption>
                </figure>

                <figure className="relative rounded-xl overflow-hidden gold-glow-frame bg-[#0B0D13] aspect-[4/3] group">
                  {!pitchImgError ? (
                    <img
                      src={ACADEMY_MEDIA.trainingFacilityUrl}
                      alt="فضای تمرین و استعدادیابی آکادمی فوتبال محمدامین حزباوی اهواز"
                      referrerPolicy="no-referrer"
                      onError={() => setPitchImgError(true)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#141A16] to-[#090B10]">
                      <AcademyCrest className="w-16 h-18 mb-3" />
                      <span className="text-sm font-bold text-zinc-200">مجموعه ورزشی ۱۶ هکتاری اهواز</span>
                    </div>
                  )}
                  <figcaption className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/92 via-black/65 to-transparent">
                    <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                      زمین چمن استاندارد تمرین و استعدادیابی
                    </p>
                    <p className="text-[11px] text-zinc-200 mt-1">
                      تمرینات تخصصی روزهای زوج · پایش فنی و بدنسازی مدرن
                    </p>
                  </figcaption>
                </figure>
              </div>

              {/* شاخص‌های کلیدی آکادمی */}
              <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-slate-200 dark:border-white/10">
                <div>
                  <p className="text-lg sm:text-xl font-black text-amber-700 dark:text-[#FFD43B] tabular-nums">
                    {toPersianDigits('۴')} رده سنی
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    از زیر ۱۰ سال تا جوانان
                  </p>
                </div>
                <div className="border-r border-slate-200 dark:border-white/10 pr-4">
                  <p className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tabular-nums">
                    روزهای زوج
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    شنبه، دوشنبه و چهارشنبه
                  </p>
                </div>
                <div className="border-r border-slate-200 dark:border-white/10 pr-4">
                  <p className="text-lg sm:text-xl font-black text-emerald-600 dark:text-[#10B981] tabular-nums">
                    استعدادیابی
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    معرفی به تیم‌های لیگ برتر
                  </p>
                </div>
              </div>
            </div>

            {/* نشانی و تماس دفتر باشگاه */}
            <div className="relative z-10 mt-6 pt-5 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-800 dark:text-zinc-200 font-bold">
                  <MapPin className="w-4 h-4 text-amber-600 dark:text-[#F5B800] shrink-0" />
                  <span>{ACADEMY_INFO.address}</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-zinc-300">
                  {ACADEMY_INFO.phones.map((num) => (
                    <div key={num} className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-amber-600 dark:text-[#F5B800]" />
                      <a
                        href={`tel:${num}`}
                        className="font-bold text-slate-900 dark:text-white hover:text-amber-700 dark:hover:text-[#FFD43B] tabular-nums transition-colors"
                      >
                        {toPersianDigits(num)}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyPhone(num)}
                        className="p-1 text-slate-400 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-[#FFD43B] transition-colors"
                        title="کپی شماره تماس"
                        aria-label={`کپی شماره ${toPersianDigits(num)}`}
                      >
                        {copiedPhone === num ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-[#10B981]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMapModalOpen(true)}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-[#0D1017] border border-amber-400/70 dark:border-[#F5B800]/35 hover:bg-amber-100 dark:hover:bg-[#F5B800]/12 text-xs font-black text-amber-800 dark:text-[#FFD43B] transition-colors whitespace-nowrap shrink-0"
              >
                <Navigation className="w-4 h-4" />
                <span>نمایش نقشه و مسیریابی</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* مودال بازیابی رمز عبور */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setForgotOpen(false)}
        >
          <div
            className="glass-panel rounded-2xl max-w-md w-full p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="absolute top-4 left-4 p-1.5 rounded-lg text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
              aria-label="بستن پنجره"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-black text-slate-900 dark:text-white">بازیابی رمز عبور</h3>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1">
              {forgotStep === 1
                ? 'شماره موبایل ثبت‌شده در دفتر آکادمی را وارد کنید تا کد تأیید پیامک شود.'
                : 'کد تأیید ۴ رقمی پیامک‌شده و رمز عبور جدید خود را وارد نمایید.'}
            </p>

            {forgotStep === 1 ? (
              <form onSubmit={handleSendOtp} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                    شماره موبایل
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={toPersianDigits(forgotPhone)}
                    onChange={(e) => setForgotPhone(toEnglishDigits(e.target.value))}
                    placeholder="۰۹۱۶۱۲۳۴۵۶۷"
                    className={`${inputBaseClass} px-4 py-3 text-right tabular-nums`}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#F5B800] text-slate-950 font-black text-sm hover:bg-[#FFD43B] transition-colors"
                >
                  ارسال کد تأیید پیامکی
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="mt-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                      کد تأیید ۴ رقمی
                    </label>
                    <span className="text-xs font-bold text-amber-700 dark:text-[#FFD43B] tabular-nums">
                      {otpTimer > 0
                        ? `ارسال مجدد تا ${toPersianDigits(otpTimer)} ثانیه`
                        : 'کد منقضی شد'}
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={4}
                    dir="ltr"
                    value={toPersianDigits(otpCode)}
                    onChange={(e) => setOtpCode(toEnglishDigits(e.target.value).replace(/\D/g, ''))}
                    placeholder="۱۲۳۴"
                    className={`${inputBaseClass} px-4 py-3 text-center text-lg tracking-[0.5em] font-bold tabular-nums`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                    رمز عبور جدید
                  </label>
                  <input
                    type="password"
                    dir="ltr"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="حداقل ۶ کاراکتر"
                    className={`${inputBaseClass} px-4 py-3 text-right`}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl bg-[#F5B800] text-slate-950 font-black text-sm hover:bg-[#FFD43B] transition-colors"
                  >
                    تأیید و ثبت رمز جدید
                  </button>
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="px-4 py-3 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-zinc-300 text-xs font-bold hover:bg-slate-200 dark:hover:bg-white/10"
                  >
                    بازگشت
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* مودال نمایش نقشه و مسیریابی */}
      {mapModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setMapModalOpen(false)}
        >
          <div
            className="glass-panel rounded-2xl max-w-xl w-full p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMapModalOpen(false)}
              className="absolute top-4 left-4 p-1.5 rounded-lg text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
              aria-label="بستن نقشه"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              موقعیت مکانی و مسیریابی آکادمی
            </h3>
            <p className="text-xs text-slate-600 dark:text-zinc-300 mt-1">{ACADEMY_INFO.address}</p>

            <div className="mt-4 rounded-xl overflow-hidden border border-amber-500/35 bg-[#0A0E14] relative">
              <svg
                viewBox="0 0 560 240"
                className="w-full h-52 block"
                aria-label="کروکی مجموعه ورزشی ۱۶ هکتاری سلطان منش اهواز"
              >
                <rect width="560" height="240" fill="#0C1118" />
                <path d="M0 60H560M0 130H560M0 195H560" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
                <path d="M120 0V240M290 0V240M445 0V240" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
                <path d="M20 210C150 185 240 140 540 80" stroke="rgba(245,184,0,0.45)" strokeWidth="5" fill="none" />
                <rect x="215" y="72" width="135" height="82" rx="8" fill="#0F2A1F" stroke="#10B981" strokeWidth="1.5" />
                <line x1="282" y1="72" x2="282" y2="154" stroke="rgba(16,185,129,0.4)" strokeWidth="1" />
                <circle cx="282" cy="113" r="14" stroke="rgba(16,185,129,0.4)" strokeWidth="1" fill="none" />
                <circle cx="282" cy="108" r="16" fill="rgba(245,184,0,0.22)" />
                <circle cx="282" cy="108" r="7" fill="#F5B800" stroke="#07080A" strokeWidth="2" />
                <text x="282" y="176" textAnchor="middle" fill="#FFD43B" fontSize="12" fontWeight="700">
                  مجموعه ورزشی ۱۶ هکتاری سلطان منش — زمین چمن شماره ۱
                </text>
              </svg>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0C0E14] border border-slate-200 dark:border-white/8">
                <p className="text-slate-500 dark:text-zinc-400">مختصات جغرافیایی (GPS)</p>
                <p className="font-bold text-slate-900 dark:text-white mt-1 tabular-nums" dir="ltr">
                  {toPersianDigits(ACADEMY_INFO.coordinates.lat)}° N,{' '}
                  {toPersianDigits(ACADEMY_INFO.coordinates.lng)}° E
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0C0E14] border border-slate-200 dark:border-white/8">
                <p className="text-slate-500 dark:text-zinc-400">ساعات پاسخ‌گویی دفتر باشگاه</p>
                <p className="font-bold text-slate-900 dark:text-white mt-1">
                  روزهای زوج · ۱۶:۰۰ تا ۲۰:۳۰
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      `${ACADEMY_INFO.address} (${ACADEMY_INFO.coordinates.lat}, ${ACADEMY_INFO.coordinates.lng})`
                    );
                    onNotify(
                      'success',
                      'نشانی و مختصات کپی شد',
                      'می‌توانید در بلد، نشان یا گوگل‌مپ جای‌گذاری کنید.'
                    );
                  } catch {
                    onNotify('info', 'نشانی آکادمی', ACADEMY_INFO.address);
                  }
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5B800] text-slate-950 font-black text-xs hover:bg-[#FFD43B] transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>کپی نشانی و مختصات برای مسیریاب</span>
              </button>
              <button
                type="button"
                onClick={() => setMapModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-zinc-300 text-xs font-bold hover:bg-slate-200 dark:hover:bg-white/10"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
