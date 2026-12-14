import { useCallback, useEffect, useState } from 'react';
import {
  ActiveView,
  Announcement,
  AppState,
  AttendanceSession,
  AttendanceStatus,
  InjuryTicket,
  Invoice,
  Player,
  ScoutingNote,
  SupportMessage,
  ThemeMode,
  ToastItem,
  TrainingProgram,
} from './types';
import { createInitialState, STORAGE_KEY } from './data/initialState';
import { formatToman, getNowJalaliDate, getNowJalaliDateTime, toPersianDigits } from './utils/persian';
import { DemoSwitcherBar } from './components/DemoSwitcherBar';
import { ToastContainer } from './components/ToastContainer';
import { LoginView } from './components/LoginView';
import { PlayerPanel } from './components/PlayerPanel';
import { CoachAdminPanel } from './components/CoachAdminPanel';

const THEME_STORAGE_KEY = 'hazbavi_academy_theme';

function loadInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

function loadSavedState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const fallback = createInitialState();
    const validViews: ActiveView[] = ['login', 'player', 'coach', 'admin'];
    const players =
      Array.isArray(parsed.players) && parsed.players.length > 0
        ? parsed.players
        : fallback.players;
    const activeView = validViews.includes(parsed.activeView as ActiveView)
      ? (parsed.activeView as ActiveView)
      : fallback.activeView;
    const activePlayerId = players.some((p) => p.id === parsed.activePlayerId)
      ? (parsed.activePlayerId as string)
      : players[0].id;

    return {
      ...fallback,
      ...parsed,
      activeView,
      activePlayerId,
      impersonatedFrom:
        parsed.impersonatedFrom === 'coach' || parsed.impersonatedFrom === 'admin'
          ? parsed.impersonatedFrom
          : null,
      players,
      sessions:
        Array.isArray(parsed.sessions) && parsed.sessions.length > 0
          ? parsed.sessions
          : fallback.sessions,
      invoices: Array.isArray(parsed.invoices) ? parsed.invoices : fallback.invoices,
      injuries: Array.isArray(parsed.injuries) ? parsed.injuries : fallback.injuries,
      scoutingNotes: Array.isArray(parsed.scoutingNotes)
        ? parsed.scoutingNotes
        : fallback.scoutingNotes,
      announcements: Array.isArray(parsed.announcements)
        ? parsed.announcements
        : fallback.announcements,
      supportMessages: Array.isArray(parsed.supportMessages)
        ? parsed.supportMessages
        : fallback.supportMessages,
    };
  } catch {
    return createInitialState();
  }
}

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadSavedState());
  const [theme, setTheme] = useState<ThemeMode>(() => loadInitialTheme());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {
      // ignore storage quota errors gracefully
    }
  }, [appState]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (type: ToastItem['type'], title: string, message?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      notify(
        'info',
        next === 'light' ? 'تم روز (سفید و طلایی) فعال شد' : 'تم شب (مشکی و طلایی) فعال شد',
        'تنظیم تم نمایشی شما در مرورگر ذخیره گردید.'
      );
      return next;
    });
  };

  const handleSwitchView = (view: ActiveView) => {
    setAppState((prev) => ({
      ...prev,
      activeView: view,
      activePlayerId: view === 'player' ? 'p-1' : prev.activePlayerId,
      impersonatedFrom: null,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetDemo = () => {
    const fresh = createInitialState();
    setAppState((prev) => {
      const next: AppState = {
        ...fresh,
        activeView: prev.activeView,
        activePlayerId: fresh.activePlayerId,
        impersonatedFrom: null,
      };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    notify(
      'info',
      'داده‌های دمو بازنشانی شدند',
      'تمامی بازیکنان، فاکتورها، حضور و غیاب و تیکت‌ها به حالت اولیه بازگشتند.'
    );
  };

  const handleLoginSuccess = (view: ActiveView, playerId?: string) => {
    setAppState((prev) => ({
      ...prev,
      activeView: view,
      activePlayerId: playerId || prev.activePlayerId,
      impersonatedFrom: null,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegisterPlayer = (newPlayer: Player) => {
    setAppState((prev) => ({
      ...prev,
      players: [newPlayer, ...prev.players],
      activePlayerId: newPlayer.id,
    }));
  };

  const handleImpersonatePlayer = (playerId: string, fromRole: 'coach' | 'admin') => {
    const target = appState.players.find((p) => p.id === playerId);
    setAppState((prev) => ({
      ...prev,
      activeView: 'player',
      activePlayerId: playerId,
      impersonatedFrom: fromRole,
    }));
    notify(
      'info',
      `مشاهده نمای بازیکن: ${target?.fullName || ''}`,
      'در حال مشاهده دقیق پنل بازیکن جهت بررسی اعتبار دوره، فاکتورها و فایل PDF.'
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitImpersonation = () => {
    setAppState((prev) => ({
      ...prev,
      activeView: prev.impersonatedFrom || 'admin',
      impersonatedFrom: null,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateProfile = (playerId: string, updates: Partial<Player>) => {
    setAppState((prev) => ({
      ...prev,
      players: prev.players.map((p) => (p.id === playerId ? { ...p, ...updates } : p)),
    }));
  };

  const handleSubmitInjury = (ticket: InjuryTicket) => {
    setAppState((prev) => ({
      ...prev,
      injuries: [ticket, ...prev.injuries],
    }));
  };

  const handleReviewInjury = (ticketId: string, instruction: string, reviewer: string) => {
    setAppState((prev) => ({
      ...prev,
      injuries: prev.injuries.map((inj) =>
        inj.id === ticketId
          ? {
              ...inj,
              status: 'reviewed',
              coachInstruction: instruction,
              reviewedBy: reviewer,
              reviewedAt: getNowJalaliDateTime(),
            }
          : inj
      ),
    }));
  };

  const handleSubmitSupportMessage = (msg: SupportMessage) => {
    setAppState((prev) => ({
      ...prev,
      supportMessages: [msg, ...prev.supportMessages],
    }));
  };

  const handleReplySupportMessage = (messageId: string, replyText: string, responder: string) => {
    setAppState((prev) => ({
      ...prev,
      supportMessages: prev.supportMessages.map((m) =>
        m.id === messageId
          ? {
              ...m,
              reply: {
                responder,
                text: replyText,
                repliedAt: getNowJalaliDateTime(),
              },
            }
          : m
      ),
    }));
  };

  const handleUpdateAttendance = (
    sessionId: string,
    playerId: string,
    status: AttendanceStatus
  ) => {
    setAppState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId ? { ...s, records: { ...s.records, [playerId]: status } } : s
      ),
    }));
  };

  const handleAddSession = (session: AttendanceSession) => {
    setAppState((prev) => ({
      ...prev,
      sessions: [session, ...prev.sessions],
    }));
  };

  const handleAddScoutingNote = (note: ScoutingNote) => {
    setAppState((prev) => ({
      ...prev,
      scoutingNotes: [note, ...prev.scoutingNotes],
    }));
  };

  const handleAssignProgram = (
    targetType: 'player' | 'ageGroup',
    targetValue: string,
    program: TrainingProgram
  ) => {
    setAppState((prev) => ({
      ...prev,
      players: prev.players.map((p) => {
        if (targetType === 'player' && p.id === targetValue) {
          return { ...p, program };
        }
        if (targetType === 'ageGroup' && p.ageGroup === targetValue) {
          return { ...p, program };
        }
        return p;
      }),
    }));
  };

  const handleIssueInvoice = (invoice: Invoice) => {
    setAppState((prev) => ({
      ...prev,
      invoices: [invoice, ...prev.invoices],
    }));
  };

  const handleSettleInvoice = (invoiceId: string) => {
    const targetInvoice = appState.invoices.find((inv) => inv.id === invoiceId);
    if (!targetInvoice || targetInvoice.status === 'paid') return;

    const targetPlayer = appState.players.find((p) => p.id === targetInvoice.playerId);
    const settledDate = getNowJalaliDate();

    setAppState((prev) => {
      const liveInvoice = prev.invoices.find((inv) => inv.id === invoiceId);
      if (!liveInvoice || liveInvoice.status === 'paid') return prev;

      return {
        ...prev,
        invoices: prev.invoices.map((inv) =>
          inv.id === invoiceId ? { ...inv, status: 'paid', settledAt: settledDate } : inv
        ),
        players: prev.players.map((p) => {
          if (p.id !== liveInvoice.playerId) return p;
          const nextRemaining = Math.max(0, p.remainingDays) + liveInvoice.daysAdded;
          const nextTotal = Math.max(p.totalPeriodDays, nextRemaining, liveInvoice.daysAdded);
          return {
            ...p,
            remainingDays: nextRemaining,
            totalPeriodDays: nextTotal,
            periodLabel:
              liveInvoice.periodType === 'weekly'
                ? 'دوره هفتگی شارژشده'
                : 'دوره ماهانه شارژشده',
          };
        }),
      };
    });

    notify(
      'success',
      'تسویه کارت‌خوان تأیید و دوره شارژ شد',
      `مبلغ ${formatToman(targetInvoice.amountToman)} ثبت شد و +${toPersianDigits(
        targetInvoice.daysAdded
      )} روز به اعتبار ${targetPlayer?.fullName || 'بازیکن'} اضافه گردید.`
    );
  };

  const handlePublishAnnouncement = (announcement: Announcement) => {
    setAppState((prev) => ({
      ...prev,
      announcements: [announcement, ...prev.announcements],
    }));
  };

  const activePlayer =
    appState.players.find((p) => p.id === appState.activePlayerId) || appState.players[0];

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-200">
      <DemoSwitcherBar
        activeView={appState.activeView}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onSwitchView={handleSwitchView}
        onResetDemo={handleResetDemo}
      />

      {appState.activeView === 'login' && (
        <LoginView
          players={appState.players}
          onLoginSuccess={handleLoginSuccess}
          onRegisterPlayer={handleRegisterPlayer}
          onNotify={notify}
        />
      )}

      {appState.activeView === 'player' && activePlayer && (
        <PlayerPanel
          key={activePlayer.id}
          player={activePlayer}
          sessions={appState.sessions}
          invoices={appState.invoices}
          injuries={appState.injuries}
          announcements={appState.announcements}
          supportMessages={appState.supportMessages}
          impersonatedFrom={appState.impersonatedFrom}
          onExitImpersonation={handleExitImpersonation}
          onLogout={() => handleSwitchView('login')}
          onUpdateProfile={handleUpdateProfile}
          onSubmitInjury={handleSubmitInjury}
          onSubmitSupportMessage={handleSubmitSupportMessage}
          onNotify={notify}
        />
      )}

      {(appState.activeView === 'coach' || appState.activeView === 'admin') && (
        <CoachAdminPanel
          key={appState.activeView}
          role={appState.activeView}
          players={appState.players}
          sessions={appState.sessions}
          invoices={appState.invoices}
          injuries={appState.injuries}
          scoutingNotes={appState.scoutingNotes}
          announcements={appState.announcements}
          supportMessages={appState.supportMessages}
          onImpersonatePlayer={handleImpersonatePlayer}
          onUpdateAttendance={handleUpdateAttendance}
          onAddSession={handleAddSession}
          onAddScoutingNote={handleAddScoutingNote}
          onReviewInjury={handleReviewInjury}
          onAssignProgram={handleAssignProgram}
          onIssueInvoice={handleIssueInvoice}
          onSettleInvoice={handleSettleInvoice}
          onPublishAnnouncement={handlePublishAnnouncement}
          onReplySupportMessage={handleReplySupportMessage}
          onLogout={() => handleSwitchView('login')}
          onNotify={notify}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
