import React, { useState } from 'react';
import {
  ChevronUp,
  ChevronDown,
  RotateCcw,
  LogIn,
  User,
  ClipboardCheck,
  ShieldCheck,
  Sun,
  Moon,
} from 'lucide-react';
import { ActiveView, ThemeMode } from '../types';

interface DemoSwitcherBarProps {
  activeView: ActiveView;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSwitchView: (view: ActiveView) => void;
  onResetDemo: () => void;
}

const DEMO_TABS: { id: ActiveView; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  {
    id: 'login',
    label: 'صفحه ورود',
    shortLabel: 'ورود',
    icon: <LogIn className="w-3.5 h-3.5 shrink-0" />,
  },
  {
    id: 'player',
    label: 'پنل بازیکن (امیرحسین کاظمی)',
    shortLabel: 'بازیکن',
    icon: <User className="w-3.5 h-3.5 shrink-0" />,
  },
  {
    id: 'coach',
    label: 'پنل مربی (نوجوانان)',
    shortLabel: 'مربی',
    icon: <ClipboardCheck className="w-3.5 h-3.5 shrink-0" />,
  },
  {
    id: 'admin',
    label: 'پنل مدیر کل (سوپرادمین)',
    shortLabel: 'مدیر کل',
    icon: <ShieldCheck className="w-3.5 h-3.5 shrink-0" />,
  },
];

export const DemoSwitcherBar: React.FC<DemoSwitcherBarProps> = ({
  activeView,
  theme,
  onToggleTheme,
  onSwitchView,
  onResetDemo,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const isDark = theme === 'dark';

  if (collapsed) {
    return (
      <div className="fixed top-2.5 left-3 z-50 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/95 dark:bg-[#161922]/95 border border-amber-500/35 dark:border-[#F5B800]/35 text-xs font-bold text-slate-800 dark:text-[#FFD43B] shadow-lg backdrop-blur-md hover:bg-amber-50 dark:hover:bg-[#1E2230] transition-colors whitespace-nowrap"
          aria-label={isDark ? 'تغییر به تم روز' : 'تغییر به تم شب'}
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          <span>{isDark ? 'تم روز' : 'تم شب'}</span>
        </button>
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/95 dark:bg-[#161922]/95 border border-amber-500/35 dark:border-[#F5B800]/35 text-xs font-bold text-amber-800 dark:text-[#FFD43B] shadow-lg backdrop-blur-md hover:bg-amber-50 dark:hover:bg-[#1E2230] transition-colors whitespace-nowrap"
          aria-label="باز کردن نوار پیش‌نمایش دمو ۲"
        >
          <span>حالت پیش‌نمایش دمو ۲</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="sticky top-0 z-50 w-full bg-white/95 dark:bg-[#0A0C11]/95 border-b border-slate-200 dark:border-[#F5B800]/22 backdrop-blur-md transition-colors">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 overflow-x-auto">
          <span className="text-xs font-black text-amber-700 dark:text-[#FFD43B] whitespace-nowrap shrink-0 pl-2.5 border-l border-slate-200 dark:border-white/10">
            حالت پیش‌نمایش دمو ۲
          </span>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#131722] border border-slate-200 dark:border-white/8">
            {DEMO_TABS.map((tab) => {
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSwitchView(tab.id)}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#F5B800] text-[#07080A] font-black shadow-sm'
                      : 'text-slate-600 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/5'
                  }`}
                >
                  {tab.icon}
                  <span className="hidden xl:inline">{tab.label}</span>
                  <span className="xl:hidden">{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* سوئیچر دوگانه تم شب و روز */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-bold bg-amber-50 dark:bg-[#F5B800]/12 text-amber-800 dark:text-[#FFD43B] border border-amber-300/70 dark:border-[#F5B800]/30 hover:bg-amber-100 dark:hover:bg-[#F5B800]/20 transition-colors whitespace-nowrap shrink-0"
            title={isDark ? 'تغییر به تم روز (سفید و طلایی)' : 'تغییر به تم شب (مشکی و طلایی)'}
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isDark ? 'تم روز' : 'تم شب'}</span>
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-zinc-300 hover:text-amber-800 dark:hover:text-[#FFD43B] bg-slate-100 dark:bg-white/5 hover:bg-slate-200/70 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 transition-colors whitespace-nowrap shrink-0"
            title="بازنشانی تمام داده‌ها به حالت اولیه دمو"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">بازنشانی داده‌های دمو</span>
          </button>

          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="p-1.5 rounded-md text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors shrink-0"
            aria-label="جمع کردن نوار دمو"
            title="جمع کردن نوار دمو"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
