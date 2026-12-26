import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useStore } from './store/useStore';
import { useLocationStore } from './store/locationStore';
import {
  Home,
  Calendar,
  BookOpen,
  Settings as SettingsIcon,
  Loader2,
  Wallet,
  BarChart2,
  WifiOff,
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { FinanceDraft, JournalDraft } from './types';

// Eager Home screen for instant first paint
import Dashboard from './components/Dashboard';

// Lazy-loaded tabs & secondary screens
const Timeline = lazy(() => import('./components/Timeline'));
const Encyclopedia = lazy(() => import('./components/Encyclopedia'));
const Settings = lazy(() => import('./components/Settings'));
const NewCycleModal = lazy(() => import('./components/NewCycleModal'));
const FinancialReport = lazy(() => import('./components/FinancialReport'));
const LandingPage = lazy(() => import('./components/LandingPage'));
const YieldAnalytics = lazy(() => import('./components/YieldAnalytics'));

function TabFallback() {
  return (
    <div className="flex min-h-[50vh] w-full items-center justify-center p-8">
      <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
    </div>
  );
}

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const {
    loadData,
    isLoading,
    setDeferredPrompt,
    setPendingFinanceDraft,
    setPendingJournalDraft,
  } = useStore();
  const { initLocation } = useLocationStore();
  const [scheduleSection, setScheduleSection] = useState<'schedule' | 'journal'>('schedule');

  const handleOpenFinanceWithDraft = (draft: FinanceDraft) => {
    setPendingFinanceDraft(draft);
    setActiveTab('finance');
  };

  const handleOpenJournalWithDraft = (draft: JournalDraft) => {
    setPendingJournalDraft(draft);
    setScheduleSection('journal');
    setActiveTab('schedule');
  };

  const handleOpenJournal = () => {
    setScheduleSection('journal');
    setActiveTab('schedule');
  };
  const [activeTab, setActiveTab] = useState<
    'landing' | 'home' | 'schedule' | 'edu' | 'finance' | 'analytics' | 'settings'
  >(localStorage.getItem('hasSeenLanding') === 'true' ? 'home' : 'landing');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    void loadData();
    void initLocation();
  }, [loadData, initLocation]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, [setDeferredPrompt]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-stone-50">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (activeTab === 'landing') {
    return (
      <Suspense fallback={<TabFallback />}>
        <LandingPage
          onEnter={() => {
            localStorage.setItem('hasSeenLanding', 'true');
            setActiveTab('home');
          }}
        />
      </Suspense>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-stone-50 text-stone-900 font-sans">
      {!isOnline && (
        <div className="flex items-center justify-center gap-2 bg-amber-100 border-b border-amber-200 px-4 py-1.5 text-xs font-bold text-amber-900 shrink-0">
          <WifiOff size={13} />
          <span>Mode Offline — Data tersimpan aman di perangkat Anda</span>
        </div>
      )}

      {/* Main Content */}
      <main id="app-main-scroll" className="flex-1 overflow-y-auto pb-24">
        <div className="mx-auto max-w-5xl">
          <Suspense fallback={<TabFallback />}>
            {activeTab === 'home' && (
              <Dashboard
                onStartNew={() => setIsModalOpen(true)}
                onOpenFinanceWithDraft={handleOpenFinanceWithDraft}
                onOpenJournal={handleOpenJournal}
              />
            )}
            {activeTab === 'schedule' && (
              <Timeline
                onOpenFinanceWithDraft={handleOpenFinanceWithDraft}
                initialSection={scheduleSection}
                onSectionChange={setScheduleSection}
              />
            )}
            {activeTab === 'edu' && (
              <Encyclopedia onOpenJournalWithDraft={handleOpenJournalWithDraft} />
            )}
            {activeTab === 'finance' && <FinancialReport />}
            {activeTab === 'analytics' && <YieldAnalytics />}
            {activeTab === 'settings' && (
              <Settings onNavigateToLanding={() => setActiveTab('landing')} />
            )}
          </Suspense>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-stone-200 bg-white shadow-lg">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-around px-2 sm:px-4">
          <NavButton
            active={activeTab === 'home'}
            onClick={() => setActiveTab('home')}
            icon={<Home size={22} />}
            label="Beranda"
          />
          <NavButton
            active={activeTab === 'schedule'}
            onClick={() => setActiveTab('schedule')}
            icon={<Calendar size={22} />}
            label="Jadwal"
          />
          <NavButton
            active={activeTab === 'finance'}
            onClick={() => setActiveTab('finance')}
            icon={<Wallet size={22} />}
            label="Keuangan"
          />
          <NavButton
            active={activeTab === 'analytics'}
            onClick={() => setActiveTab('analytics')}
            icon={<BarChart2 size={22} />}
            label="Analisis"
          />
          <NavButton
            active={activeTab === 'edu'}
            onClick={() => setActiveTab('edu')}
            icon={<BookOpen size={22} />}
            label="Edukasi"
          />
          <NavButton
            active={activeTab === 'settings'}
            onClick={() => setActiveTab('settings')}
            icon={<SettingsIcon size={22} />}
            label="Setelan"
          />
        </div>
      </nav>

      {/* New Cycle Modal */}
      {isModalOpen && (
        <Suspense fallback={null}>
          <NewCycleModal onClose={() => setIsModalOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}

function NavButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center justify-center gap-1 transition-colors',
        active ? 'text-emerald-600' : 'text-stone-400'
      )}
    >
      {icon}
      <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>
    </button>
  );
}
