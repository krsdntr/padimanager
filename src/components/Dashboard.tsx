import React, { Suspense, lazy, useState } from 'react';
import { useStore } from '../store/useStore';
import { useWeatherStore } from '../store/weatherStore';
import { VARIETIES } from '../data/knowledgeBase';
import { parseISO, format } from 'date-fns';
import { id } from 'date-fns/locale';
import {
  Sprout,
  Droplets,
  Bug,
  Scissors,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  CalendarClock,
  Pencil,
  PackageCheck,
  Wallet,
  CalendarPlus,
  Plus,
  X,
  NotebookPen,
} from 'lucide-react';
import { FinanceDraft, Task } from '../types';
import { getCycleMetrics, partitionTasks } from '../lib/cycleUtils';
import { formatAreaDisplay, getTransactionPresetForTask } from '../lib/agronomyUtils';
import { getTaskWeatherWarning, TaskWeatherWarning } from '../lib/weatherUtils';
import WeatherWidget from './WeatherWidget';
import MarketPriceWidget from './MarketPriceWidget';
import RicePlantIllustration from './RicePlantIllustration';

const HarvestModal = lazy(() => import('./HarvestModal'));
const NewCycleModal = lazy(() => import('./NewCycleModal'));

interface DashboardProps {
  onStartNew: () => void;
  onOpenFinanceWithDraft: (draft: FinanceDraft) => void;
  onOpenJournal: () => void;
}

export default function Dashboard({
  onStartNew,
  onOpenFinanceWithDraft,
  onOpenJournal,
}: DashboardProps) {
  const { activeCycle, activeCycles, selectCycle, tasks, toggleTask, rescheduleTask } =
    useStore();
  const { dailyForecast, hourlyForecast } = useWeatherStore();

  const [isHarvestOpen, setIsHarvestOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [recentCompletedTask, setRecentCompletedTask] = useState<Task | null>(null);

  if (!activeCycle) {
    return (
      <div className="p-6">
        <div className="flex h-full flex-col items-center justify-center p-8 text-center">
          <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <Sprout size={48} />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-stone-900">Belum Ada Siklus Tanam</h1>
          <p className="mb-8 text-stone-500">
            Mulai siklus tanam baru untuk memantau perkembangan padi Anda secara otomatis.
          </p>
          <button
            onClick={onStartNew}
            className="rounded-xl bg-emerald-600 px-8 py-3 font-semibold text-white shadow-lg transition-transform active:scale-95"
          >
            Mulai Sekarang
          </button>
        </div>
      </div>
    );
  }

  const variety = VARIETIES.find((v) => v.id === activeCycle.variety_id);
  const harvestAge = variety?.harvest_age || 120;
  const metrics = getCycleMetrics(activeCycle.start_date, harvestAge);
  const { overdueTasks, todayTasks, upcomingTasks } = partitionTasks(tasks);
  const upcomingTask = upcomingTasks[0];

  const handleToggleTask = async (task: Task) => {
    const willComplete = !task.is_completed;
    await toggleTask(task.id);
    if (willComplete) {
      setRecentCompletedTask(task);
    } else if (recentCompletedTask?.id === task.id) {
      setRecentCompletedTask(null);
    }
  };

  const progressGradient =
    metrics.progress < 20
      ? 'from-emerald-400 to-teal-400'
      : metrics.progress < 60
      ? 'from-emerald-500 to-green-500'
      : metrics.progress < 80
      ? 'from-lime-400 to-emerald-500'
      : 'from-amber-400 to-yellow-300';

  const methodLabel =
    activeCycle.planting_method === 'tabela' ? 'Tabela' : 'Tapin';

  return (
    <div className="p-4 space-y-4 pb-6">
      {/* Multi-Petak Switcher */}
      {activeCycles.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide pt-1">
          {activeCycles.map((cycle) => {
            const vName = VARIETIES.find((v) => v.id === cycle.variety_id)?.name || 'Padi';
            const selected = cycle.id === activeCycle.id;
            return (
              <button
                key={cycle.id}
                onClick={() => selectCycle(cycle.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                  selected
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
                }`}
              >
                {cycle.field_name || vName}
                <span className={`ml-1.5 font-normal ${selected ? 'text-emerald-100' : 'text-stone-400'}`}>
                  {cycle.field_area} Ha
                </span>
              </button>
            );
          })}
          <button
            onClick={onStartNew}
            className="shrink-0 flex items-center gap-1 rounded-full border border-dashed border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
          >
            <Plus size={13} /> Petak
          </button>
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pt-1">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            {activeCycle.field_name ? `${activeCycle.field_name} • ` : ''}Siklus Aktif
          </p>
          <h1 className="text-3xl font-black text-stone-900 leading-tight">{variety?.name}</h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            {format(parseISO(activeCycle.start_date), 'd MMM yyyy', { locale: id })} •{' '}
            {formatAreaDisplay(
              activeCycle.field_area,
              activeCycle.area_input_value,
              activeCycle.area_input_unit
            )}{' '}
            • <span className="font-semibold text-stone-600">{methodLabel}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenJournal}
            className="flex items-center gap-1.5 rounded-xl bg-white border border-stone-200 px-3 py-2 text-xs font-bold text-stone-600 hover:bg-stone-50"
            title="Buka Jurnal Sawah"
          >
            <NotebookPen size={14} className="text-emerald-600" /> Jurnal
          </button>
          <button
            onClick={() => setIsEditOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-white border border-stone-200 px-3 py-2 text-xs font-bold text-stone-600 hover:bg-stone-50"
            title="Edit Petak / Siklus"
          >
            <Pencil size={14} /> Edit
          </button>
          <button
            onClick={() => setIsHarvestOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-amber-100 border border-amber-200 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-200"
            title="Catat Panen atau Tutup Siklus"
          >
            <PackageCheck size={14} /> Panen / Tutup
          </button>
          <button
            onClick={onStartNew}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            title="Tambah Petak / Siklus Baru"
          >
            <Plus size={14} /> Petak Baru
          </button>
        </div>
      </header>

      {/* Hero Progress Card */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-700 shadow-xl shadow-emerald-200">
        <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-white/5" />
        <div className="absolute -bottom-16 -left-8 w-48 h-48 rounded-full bg-white/5" />

        <div className="relative p-5 flex items-end justify-between gap-4">
          <div className="flex-1 min-w-0">
            {metrics.phaseStatus === 'upcoming' ? (
              <>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-6xl font-black text-white leading-none">
                    H{metrics.hst}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    <CalendarClock size={11} /> Persiapan
                  </span>
                </div>
                <p className="text-xs font-semibold text-emerald-200 uppercase tracking-widest mb-4">
                  {metrics.daysUntilStart} Hari Menuju Tanam
                </p>
              </>
            ) : (
              <>
                <div className="flex items-baseline gap-2 mb-1 flex-wrap">
                  <span className="text-6xl font-black text-white leading-none">
                    {metrics.hst}
                  </span>
                  <span className="text-sm font-bold text-emerald-200 uppercase tracking-wider">
                    HST
                  </span>
                  {metrics.phaseStatus === 'ready' && (
                    <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-950">
                      Waktunya Panen
                    </span>
                  )}
                  {metrics.phaseStatus === 'overdue_harvest' && (
                    <span className="rounded-full bg-red-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      Melewati Estimasi Panen
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-emerald-300 uppercase tracking-widest mb-4">
                  Hari Setelah Tanam
                </p>
              </>
            )}

            <div className="mb-2">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-bold text-emerald-200">Progres Panen</span>
                <span className="text-sm font-black text-white">{metrics.progress}%</span>
              </div>
              <div className="h-2.5 w-full bg-white/20 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${progressGradient} rounded-full transition-all duration-1000`}
                  style={{ width: `${metrics.progress}%` }}
                />
              </div>
            </div>

            <div className="flex justify-between text-[10px] font-semibold text-emerald-300 mt-2">
              <span>
                {format(parseISO(activeCycle.start_date), 'd MMM yyyy', { locale: id })}
              </span>
              <span>
                Est. {format(metrics.estimatedHarvestDate, 'd MMM yyyy', { locale: id })}
              </span>
            </div>
          </div>

          <div className="shrink-0 flex flex-col items-center drop-shadow-lg">
            {metrics.phaseStatus === 'upcoming' ? (
              <div className="flex flex-col items-center">
                <div className="w-28 h-36 flex items-center justify-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/15 text-emerald-100">
                    <CalendarClock size={40} />
                  </div>
                </div>
                <span className="text-xs font-black uppercase tracking-[0.2em] text-emerald-200">
                  Persiapan
                </span>
              </div>
            ) : (
              <RicePlantIllustration progress={metrics.progress} />
            )}
          </div>
        </div>
      </div>

      {/* Quick Prompt: Record Finance after completing a task */}
      {recentCompletedTask && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <Wallet size={18} className="text-emerald-600 shrink-0" />
            <p className="text-xs font-medium text-emerald-900 truncate">
              Catat {recentCompletedTask.type === 'harvest' ? 'hasil' : 'biaya'} untuk{' '}
              <strong>"{recentCompletedTask.title}"</strong>?
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                onOpenFinanceWithDraft(getTransactionPresetForTask(recentCompletedTask));
                setRecentCompletedTask(null);
              }}
              className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Catat
            </button>
            <button
              onClick={() => setRecentCompletedTask(null)}
              className="p-1 text-emerald-600 hover:text-emerald-900"
              aria-label="Tutup saran"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Weather + Market */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <WeatherWidget />
        <MarketPriceWidget />
      </div>

      {/* Overdue Tasks */}
      {overdueTasks.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-red-700">
            <AlertTriangle size={18} />
            Tugas Terlewat ({overdueTasks.length})
          </h2>
          <div className="space-y-3">
            {overdueTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                variant="overdue"
                weatherWarning={getTaskWeatherWarning(task, dailyForecast, hourlyForecast)}
                onToggle={() => void handleToggleTask(task)}
                onReschedule={() => void rescheduleTask(task.id, 1)}
                onRecordFinance={() =>
                  onOpenFinanceWithDraft(getTransactionPresetForTask(task))
                }
              />
            ))}
          </div>
        </section>
      )}

      {/* Today's Tasks */}
      <section>
        <h2 className="mb-3 text-base font-bold text-stone-900">Tugas Hari Ini</h2>
        {todayTasks.length > 0 ? (
          <div className="space-y-3">
            {todayTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                weatherWarning={getTaskWeatherWarning(task, dailyForecast, hourlyForecast)}
                onToggle={() => void handleToggleTask(task)}
                onReschedule={() => void rescheduleTask(task.id, 1)}
                onRecordFinance={() =>
                  onOpenFinanceWithDraft(getTransactionPresetForTask(task))
                }
              />
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl bg-stone-100 p-4 text-stone-500">
            <CheckCircle2 size={20} />
            <p className="text-sm font-medium">Tidak ada tugas mendesak hari ini.</p>
          </div>
        )}
      </section>

      {/* Upcoming Task */}
      {upcomingTask && (
        <section>
          <h2 className="mb-3 text-base font-bold text-stone-900">Tugas Terdekat</h2>
          <UpcomingTaskCard
            task={upcomingTask}
            weatherWarning={getTaskWeatherWarning(upcomingTask, dailyForecast, hourlyForecast)}
            onReschedule={() => void rescheduleTask(upcomingTask.id, 1)}
          />
        </section>
      )}

      {isHarvestOpen && (
        <Suspense fallback={null}>
          <HarvestModal cycle={activeCycle} onClose={() => setIsHarvestOpen(false)} />
        </Suspense>
      )}

      {isEditOpen && (
        <Suspense fallback={null}>
          <NewCycleModal editingCycle={activeCycle} onClose={() => setIsEditOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}

function WeatherBadge({
  warning,
  onReschedule,
}: {
  warning: TaskWeatherWarning;
  onReschedule?: () => void;
}) {
  const styles =
    warning.severity === 'danger'
      ? 'bg-red-100 text-red-800 border-red-200'
      : warning.severity === 'good'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : 'bg-amber-100 text-amber-900 border-amber-200';

  return (
    <div
      className={`mt-2 flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium ${styles}`}
    >
      <span className="flex items-start gap-1.5 min-w-0">
        {warning.severity === 'good' ? (
          <CheckCircle2 size={13} className="shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle size={13} className="shrink-0 mt-0.5" />
        )}
        <span>{warning.message}</span>
      </span>
      {warning.suggestReschedule && onReschedule && (
        <button
          onClick={onReschedule}
          className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-white/80 px-2 py-1 text-[10px] font-bold text-stone-800 border border-stone-200 hover:bg-white"
        >
          <CalendarPlus size={11} /> +1 Hari
        </button>
      )}
    </div>
  );
}

function TaskCard({
  task,
  variant = 'default',
  weatherWarning,
  onToggle,
  onReschedule,
  onRecordFinance,
}: {
  task: Task;
  variant?: 'default' | 'overdue';
  weatherWarning: TaskWeatherWarning | null;
  onToggle: () => void;
  onReschedule: () => void;
  onRecordFinance: () => void;
  key?: string;
}) {
  const isOverdue = variant === 'overdue';

  return (
    <div
      className={`rounded-2xl p-4 shadow-sm border ${
        isOverdue ? 'bg-red-50/70 border-red-200' : 'bg-white border-stone-100'
      }`}
    >
      <div className="flex items-center gap-4">
        <button
          onClick={onToggle}
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
            task.is_completed
              ? 'bg-emerald-500 border-emerald-500 text-white'
              : isOverdue
              ? 'border-red-400 bg-white'
              : 'border-stone-300'
          }`}
          aria-label={task.is_completed ? 'Batalkan selesai' : 'Tandai selesai'}
        >
          {task.is_completed && <CheckCircle2 size={16} />}
        </button>
        <div className="flex-1 min-w-0">
          {isOverdue && (
            <p className="text-[10px] font-bold uppercase tracking-wider text-red-600 mb-0.5">
              Jadwal {format(parseISO(task.scheduled_date), 'd MMM yyyy', { locale: id })} •{' '}
              {task.day_offset < 0 ? `H${task.day_offset}` : `${task.day_offset} HST`}
            </p>
          )}
          <h3
            className={`font-bold text-stone-900 ${
              task.is_completed ? 'line-through opacity-50' : ''
            }`}
          >
            {task.title}
          </h3>
          <p className="text-xs text-stone-500">{task.description}</p>
        </div>
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <div className={isOverdue ? 'text-red-400' : 'text-stone-400'}>
            {getTaskIcon(task.type)}
          </div>
          <button
            onClick={onRecordFinance}
            className="text-[10px] font-bold text-emerald-600 hover:underline flex items-center gap-0.5"
            title="Catat ke Keuangan"
          >
            <Wallet size={11} /> Biaya
          </button>
        </div>
      </div>

      {weatherWarning && (
        <WeatherBadge warning={weatherWarning} onReschedule={onReschedule} />
      )}
    </div>
  );
}

function UpcomingTaskCard({
  task,
  weatherWarning,
  onReschedule,
}: {
  task: Task;
  weatherWarning: TaskWeatherWarning | null;
  onReschedule: () => void;
}) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-stone-200 p-4">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-600">
          {getTaskIcon(task.type)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
            {format(parseISO(task.scheduled_date), 'EEEE, d MMM', { locale: id })}
          </p>
          <h3 className="font-bold text-stone-900">{task.title}</h3>
          <p className="text-sm text-stone-500">{task.description}</p>
          {weatherWarning && (
            <WeatherBadge warning={weatherWarning} onReschedule={onReschedule} />
          )}
        </div>
      </div>
    </div>
  );
}

function getTaskIcon(type: string) {
  switch (type) {
    case 'fertilizer':
      return <Sprout size={20} />;
    case 'water':
      return <Droplets size={20} />;
    case 'pest_control':
      return <Bug size={20} />;
    case 'weeding':
      return <Scissors size={20} />;
    case 'harvest':
      return <Sprout size={20} />;
    default:
      return <AlertCircle size={20} />;
  }
}
