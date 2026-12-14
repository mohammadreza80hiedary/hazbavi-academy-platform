import React, { useEffect, useState } from 'react';
import { X, Lock, PlusCircle, Clock, UserCheck } from 'lucide-react';
import { Player, ScoutingCategory, ScoutingNote } from '../types';
import { getAgeGroupLabel, getNowJalaliDateTime, toPersianDigits } from '../utils/persian';

interface ScoutingDrawerProps {
  player: Player | null;
  notes: ScoutingNote[];
  defaultCoachName: string;
  onClose: () => void;
  onAddNote: (note: ScoutingNote) => void;
}

const CATEGORIES: ScoutingCategory[] = [
  'فنی و تاکتیکی',
  'آمادگی جسمانی',
  'انضباط و اخلاق',
  'پیشنهاد معرفی به باشگاه لیگ برتری',
];

export const ScoutingDrawer: React.FC<ScoutingDrawerProps> = ({
  player,
  notes,
  defaultCoachName,
  onClose,
  onAddNote,
}) => {
  const [category, setCategory] = useState<ScoutingCategory>('فنی و تاکتیکی');
  const [coachName, setCoachName] = useState(defaultCoachName);
  const [content, setContent] = useState('');

  useEffect(() => {
    setCoachName(defaultCoachName);
  }, [defaultCoachName]);

  useEffect(() => {
    setContent('');
    setCategory('فنی و تاکتیکی');
  }, [player?.id]);

  useEffect(() => {
    if (!player) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [player, onClose]);

  if (!player) return null;

  const playerNotes = notes.filter((n) => n.playerId === player.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim().length < 5) return;

    const newNote: ScoutingNote = {
      id: `scout-${Date.now()}`,
      playerId: player.id,
      coachName: coachName.trim() || defaultCoachName,
      createdAt: getNowJalaliDateTime(),
      category,
      content: content.trim(),
    };

    onAddNote(newNote);
    setContent('');
  };

  const getCategoryTone = (cat: ScoutingCategory) => {
    switch (cat) {
      case 'پیشنهاد معرفی به باشگاه لیگ برتری':
        return 'text-amber-700 dark:text-[#FFD43B]';
      case 'فنی و تاکتیکی':
        return 'text-sky-700 dark:text-sky-400';
      case 'آمادگی جسمانی':
        return 'text-emerald-700 dark:text-[#10B981]';
      case 'انضباط و اخلاق':
        return 'text-slate-700 dark:text-zinc-200';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#F8FAFC] dark:bg-[#11141B] border-r border-slate-200 dark:border-[#F5B800]/25 h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* هدر کشوی محرمانه */}
        <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-white/10 flex items-start justify-between gap-4 bg-white dark:bg-[#161922]">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-[#FFD43B]">
              <Lock className="w-3.5 h-3.5" />
              <span>پرونده محرمانه استعدادیابی · ویژه کادر فنی و مدیریت</span>
            </div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white mt-1.5">
              {player.fullName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 tabular-nums">
              {getAgeGroupLabel(player.ageGroup)} · پست {player.position} · پیراهن شماره{' '}
              {toPersianDigits(player.jerseyNumber)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
            aria-label="بستن پرونده محرمانه"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* بدنه کشو */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          <form
            onSubmit={handleSubmit}
            className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#161922] border border-amber-300/70 dark:border-[#F5B800]/20 space-y-3.5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                ثبت یادداشت فنی / استعدادیابی جدید
              </h3>
              <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                غیرقابل مشاهده برای بازیکن
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                  دسته‌بندی ارزیابی
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ScoutingCategory)}
                  className="w-full bg-slate-50 dark:bg-[#0B0D13] border border-slate-200 dark:border-white/12 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-amber-500 dark:focus:border-[#F5B800]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                  نام مربی ثبت‌کننده
                </label>
                <input
                  type="text"
                  value={coachName}
                  onChange={(e) => setCoachName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#0B0D13] border border-slate-200 dark:border-white/12 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-amber-500 dark:focus:border-[#F5B800]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                متن گزارش فنی و ارزیابی
              </label>
              <textarea
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="نقاط قوت، ضعف‌های نیازمند تمرین، میزان آمادگی برای معرفی به تیم‌های لیگ برتری..."
                className="w-full bg-slate-50 dark:bg-[#0B0D13] border border-slate-200 dark:border-white/12 rounded-lg px-3 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:border-amber-500 dark:focus:border-[#F5B800] resize-none leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={content.trim().length < 5}
              className="w-full py-2.5 px-4 rounded-lg bg-[#F5B800] disabled:bg-slate-200 dark:disabled:bg-zinc-700 disabled:text-slate-400 dark:disabled:text-zinc-400 text-slate-950 font-black text-xs hover:bg-[#FFD43B] transition-colors flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>ثبت در تایم‌لاین محرمانه بازیکن</span>
            </button>
          </form>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                تاریخچه نظرات و گزارش‌های کادر فنی ({toPersianDigits(playerNotes.length)})
              </h3>
            </div>

            {playerNotes.length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-white/12 text-center bg-white/60 dark:bg-transparent">
                <p className="text-sm font-medium text-slate-700 dark:text-zinc-300">
                  هنوز گزارشی برای این بازیکن ثبت نشده است.
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">
                  از فرم بالا اولین ارزیابی فنی یا استعدادیابی را ثبت نمایید.
                </p>
              </div>
            ) : (
              <div className="space-y-4 relative before:content-[''] before:absolute before:top-2 before:bottom-2 before:right-2.5 before:w-px before:bg-slate-300 dark:before:bg-white/12">
                {playerNotes.map((note) => (
                  <article key={note.id} className="relative pr-7">
                    <span className="absolute right-1.5 top-1.5 w-2.5 h-2.5 rounded-full bg-[#F5B800] ring-4 ring-[#F8FAFC] dark:ring-[#11141B]" />
                    <div className="p-4 rounded-xl bg-white dark:bg-[#161922] border border-slate-200 dark:border-white/8 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className={`font-bold ${getCategoryTone(note.category)}`}>
                          {note.category}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
                          <Clock className="w-3 h-3" />
                          {toPersianDigits(note.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-zinc-200 mt-2.5 leading-relaxed">
                        {note.content}
                      </p>
                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-white/8 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
                        <UserCheck className="w-3.5 h-3.5 text-amber-600 dark:text-[#F5B800]" />
                        <span>ثبت‌شده توسط:</span>
                        <span className="text-slate-900 dark:text-zinc-200 font-bold">
                          {note.coachName}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
