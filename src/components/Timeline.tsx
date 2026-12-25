import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { useWeatherStore } from '../store/weatherStore';
import {
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isToday,
  startOfDay,
  differenceInCalendarDays,
} from 'date-fns';
import { id } from 'date-fns/locale';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  List,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  X,
  CalendarPlus,
  AlertTriangle,
  Wallet,
  NotebookPen,
  Loader2,
} from 'lucide-react';
import { FinanceDraft, Task, TaskType } from '../types';
import { buildGoogleCalendarUrl, buildIcsContent } from '../lib/calendarExport';
import { getTransactionPresetForTask } from '../lib/agronomyUtils';
import { getTaskWeatherWarning } from '../lib/weatherUtils';
import { VARIETIES } from '../data/knowledgeBase';

const FieldJournal = lazy(() => import('./FieldJournal'));

interface TimelineProps {
  onOpenFinanceWithDraft: (draft: FinanceDraft) => void;
  initialSection?: 'schedule' | 'journal';
  onSectionChange?: (section: 'schedule' | 'journal') => void;
}

export default function Timeline({
  onOpenFinanceWithDraft,
  initialSection = 'schedule',
  onSectionChange,
}: TimelineProps) {
  const {
    tasks,
    activeCycle,
    activeCycles,
    selectCycle,
    toggleTask,
    addTask,
    deleteTask,
    rescheduleTask,
    pendingJournalDraft,
  } = useStore();
  const { dailyForecast, hourlyForecast } = useWeatherStore();

  const [section, setSection] = useState<'schedule' | 'journal'>(initialSection);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  useEffect(() => {
    if (pendingJournalDraft) {
      setSection('journal');
      onSectionChange?.('journal');
    }
  }, [pendingJournalDraft, onSectionChange]);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const switchSection = (next: 'schedule' | 'journal') => {
    setSection(next);
    onSectionChange?.(next);
  };
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    scheduled_date: format(new Date(), 'yyyy-MM-dd'),
    type: 'water' as TaskType,
  });

  if (!activeCycle) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <CalendarIcon size={48} className="mb-4 text-stone-300" />
        <p className="text-stone-500">
          Belum ada jadwal. Mulai siklus tanam baru terlebih dahulu.
        </p>
      </div>
    );
  }

  const todayStart = startOfDay(new Date()).getTime();
  const isTaskOverdue = (task: Task) =>
    !task.is_completed && startOfDay(parseISO(task.scheduled_date)).getTime() < todayStart;

  const sortedTasks = [...tasks].sort(
    (a, b) => parseISO(a.scheduled_date).getTime() - parseISO(b.scheduled_date).getTime()
  );

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title) return;

    const cycleStart = parseISO(activeCycle.start_date);
    const taskDate = parseISO(newTask.scheduled_date);
    const dayOffset = differenceInCalendarDays(taskDate, cycleStart);

    await addTask({
      cycle_id: activeCycle.id,
      day_offset: dayOffset,
      scheduled_date: taskDate.toISOString(),
      type: newTask.type,
      title: newTask.title,
      description: newTask.description,
      is_completed: false,
    });

    setIsAddingTask(false);
    setNewTask({
      title: '',
      description: '',
      scheduled_date: format(new Date(), 'yyyy-MM-dd'),
      type: 'water',
    });
  };

  const downloadIcs = (icsContent: string, fileName: string) => {
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const exportToGoogleCalendar = (task: Task) => {
    window.open(buildGoogleCalendarUrl(task), '_blank', 'noopener,noreferrer');
  };

  const exportToICS = (task: Task) => {
    const content = buildIcsContent([task], `PadiManager - ${task.title}`);
    downloadIcs(content, `${task.title.replace(/\s+/g, '_')}.ics`);
  };

  const exportAllToICS = () => {
    if (sortedTasks.length === 0) return;
    const varietyName =
      VARIETIES.find((v) => v.id === activeCycle.variety_id)?.name || 'Siklus';
    const label = activeCycle.field_name
      ? `${activeCycle.field_name} (${varietyName})`
      : varietyName;
    const content = buildIcsContent(sortedTasks, `PadiManager - ${label}`);
    const safeName = label.replace(/[^a-zA-Z0-9]+/g, '_').toLowerCase();
    downloadIcs(content, `jadwal_padimanager_${safeName}.ics`);
  };

  const renderTaskCard = (task: Task) => {
    const overdue = isTaskOverdue(task);
    const weatherWarning = getTaskWeatherWarning(task, dailyForecast, hourlyForecast);

    return (
      <div key={task.id} className="relative pl-10 mb-8 last:mb-0 group">
        {/* Timeline Dot */}
        <div
          className={`absolute left-0 top-1 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 bg-white transition-colors ${
            task.is_completed
              ? 'border-emerald-500 bg-emerald-500 text-white'
              : overdue
              ? 'border-red-400 text-red-500'
              : 'border-stone-200 text-stone-400'
          }`}
        >
          {task.is_completed ? <CheckCircle2 size={16} /> : <Circle size={16} />}
        </div>

        {/* Task Content */}
        <div
          className={`rounded-2xl border p-4 shadow-sm transition-opacity ${
            overdue ? 'border-red-200 bg-red-50/40' : 'border-stone-100 bg-white'
          } ${task.is_completed ? 'opacity-60' : ''}`}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-stone-500">
                {task.day_offset < 0 ? `H${task.day_offset}` : `${task.day_offset} HST`}
              </span>
              <span className="text-xs font-medium text-stone-400">
                {format(parseISO(task.scheduled_date), 'd MMM yyyy', { locale: id })}
              </span>
              {overdue && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-700">
                  Terlewat
                </span>
              )}
            </div>
            <button
              onClick={() => {
                if (window.confirm('Hapus tugas ini?')) {
                  void deleteTask(task.id);
                }
              }}
              className="text-stone-400 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity p-1"
              title="Hapus Tugas"
              aria-label="Hapus Tugas"
            >
              <Trash2 size={16} />
            </button>
          </div>

          <h3 className="mb-1 font-bold text-stone-900">{task.title}</h3>
          <p className="mb-3 text-sm text-stone-500 leading-relaxed">{task.description}</p>

          {weatherWarning && (
            <div
              className={`mb-3 flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[11px] font-medium ${
                weatherWarning.severity === 'danger'
                  ? 'bg-red-100 text-red-800 border-red-200'
                  : weatherWarning.severity === 'good'
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  : 'bg-amber-100 text-amber-900 border-amber-200'
              }`}
            >
              <span className="flex items-start gap-1.5 min-w-0">
                {weatherWarning.severity === 'good' ? (
                  <CheckCircle2 size={13} className="shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                )}
                <span>{weatherWarning.message}</span>
              </span>
              {weatherWarning.suggestReschedule && (
                <button
                  onClick={() => void rescheduleTask(task.id, 1)}
                  className="shrink-0 rounded-lg bg-white/90 px-2 py-1 text-[10px] font-bold text-stone-800 border border-stone-200 hover:bg-white"
                >
                  Geser +1 Hari
                </button>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => void toggleTask(task.id)}
              className={`flex-1 min-w-[120px] rounded-lg py-2 text-xs font-bold transition-colors ${
                task.is_completed
                  ? 'bg-stone-100 text-stone-600'
                  : overdue
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {task.is_completed ? 'Selesai' : 'Tandai Selesai'}
            </button>

            <button
              onClick={() => onOpenFinanceWithDraft(getTransactionPresetForTask(task))}
              className="flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
              title={task.type === 'harvest' ? 'Catat hasil panen' : 'Catat biaya tugas ini'}
            >
              <Wallet size={13} />
              <span>{task.type === 'harvest' ? 'Catat Panen' : 'Catat Biaya'}</span>
            </button>

            <div className="flex gap-1">
              <button
                onClick={() => exportToGoogleCalendar(task)}
                title="Ekspor ke Google Calendar"
                aria-label="Ekspor ke Google Calendar"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-50 text-stone-500 hover:bg-stone-100"
              >
                <ExternalLink size={16} />
              </button>
              <button
                onClick={() => exportToICS(task)}
                title="Unduh file .ics"
                aria-label="Unduh file .ics"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-50 text-stone-500 hover:bg-stone-100"
              >
                <Download size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCalendar = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const days = eachDayOfInterval({
      start: startDate,
      end: endDate,
    });

    const weekDays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

    const selectedDateTasks = selectedDate
      ? sortedTasks.filter((task) => isSameDay(parseISO(task.scheduled_date), selectedDate))
      : [];

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm border border-stone-100">
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-2 hover:bg-stone-100 rounded-full transition-colors"
            aria-label="Bulan sebelumnya"
          >
            <ChevronLeft size={20} className="text-stone-600" />
          </button>
          <h2 className="text-lg font-bold text-stone-900">
            {format(currentMonth, 'MMMM yyyy', { locale: id })}
          </h2>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-2 hover:bg-stone-100 rounded-full transition-colors"
            aria-label="Bulan berikutnya"
          >
            <ChevronRight size={20} className="text-stone-600" />
          </button>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm border border-stone-100">
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((day) => (
              <div key={day} className="text-center text-xs font-bold text-stone-400 py-2">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((day) => {
              const dayTasks = sortedTasks.filter((t) =>
                isSameDay(parseISO(t.scheduled_date), day)
              );
              const hasTasks = dayTasks.length > 0;
              const hasOverdue = dayTasks.some(isTaskOverdue);
              const allCompleted = hasTasks && dayTasks.every((t) => t.is_completed);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const isCurrentMonth = isSameMonth(day, monthStart);

              const dotColor = hasOverdue
                ? 'bg-red-500'
                : allCompleted
                ? 'bg-emerald-500'
                : 'bg-amber-500';

              return (
                <button
                  key={day.toString()}
                  onClick={() => setSelectedDate(day)}
                  className={`
                    flex flex-col items-center justify-center p-2 rounded-xl h-14 transition-all
                    ${!isCurrentMonth ? 'text-stone-300' : 'text-stone-700'}
                    ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-200 border'
                        : 'hover:bg-stone-50 border border-transparent'
                    }
                    ${isToday(day) && !isSelected ? 'bg-stone-100 font-bold' : ''}
                  `}
                >
                  <span className={`text-sm ${isSelected ? 'font-bold text-emerald-700' : ''}`}>
                    {format(day, 'd')}
                  </span>
                  <div className="flex gap-0.5 mt-1 h-1.5">
                    {hasTasks && <div className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-bold text-stone-500 uppercase tracking-wider mb-4">
            {selectedDate
              ? format(selectedDate, 'EEEE, d MMMM yyyy', { locale: id })
              : 'Pilih Tanggal'}
          </h3>
          {selectedDateTasks.length > 0 ? (
            <div className="relative before:absolute before:left-4 before:top-2 before:h-[calc(100%-16px)] before:w-0.5 before:bg-stone-200">
              {selectedDateTasks.map(renderTaskCard)}
            </div>
          ) : (
            <div className="text-center py-8 bg-stone-50 rounded-2xl border border-stone-100 border-dashed">
              <p className="text-stone-500 text-sm">
                Tidak ada jadwal perawatan pada tanggal ini.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const activeVarietyName =
    VARIETIES.find((v) => v.id === activeCycle.variety_id)?.name || 'Padi';

  return (
    <div className="p-6">
      {activeCycles.length > 1 && (
        <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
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
              </button>
            );
          })}
        </div>
      )}

      <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-stone-100 p-1">
        <button
          onClick={() => switchSection('schedule')}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all ${
            section === 'schedule'
              ? 'bg-white text-emerald-700 shadow-sm'
              : 'text-stone-500 hover:text-stone-700'
          }`}
        >
          <CalendarIcon size={15} /> Jadwal Perawatan
        </button>
        <button
          onClick={() => switchSection('journal')}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all ${
            section === 'journal'
              ? 'bg-white text-emerald-700 shadow-sm'
              : 'text-stone-500 hover:text-stone-700'
          }`}
        >
          <NotebookPen size={15} /> Jurnal Sawah
        </button>
      </div>

      {section === 'journal' ? (
        <Suspense
          fallback={
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
            </div>
          }
        >
          <FieldJournal />
        </Suspense>
      ) : (
      <>
      <header className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Jadwal Perawatan</h1>
          <p className="text-sm text-stone-500">
            {activeCycle.field_name ? `${activeCycle.field_name} (${activeVarietyName})` : activeVarietyName}{' '}
            • Berbasis Hari Setelah Tanam (HST)
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={exportAllToICS}
            disabled={sortedTasks.length === 0}
            title="Ekspor seluruh jadwal siklus ke kalender (.ics)"
            className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-700 transition-colors hover:bg-stone-50 disabled:opacity-50"
          >
            <CalendarPlus size={16} className="text-emerald-600" />
            <span className="hidden sm:inline">Ekspor Semua</span>
          </button>
          <button
            onClick={() => setIsAddingTask(!isAddingTask)}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-emerald-700 shadow-sm"
          >
            {isAddingTask ? <X size={18} /> : <Plus size={18} />}
            <span className="hidden sm:inline">{isAddingTask ? 'Batal' : 'Tambah Tugas'}</span>
          </button>
          <div className="flex bg-stone-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'list'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              <List size={16} />
              <span className="hidden sm:inline">List</span>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'calendar'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              <CalendarIcon size={16} />
              <span className="hidden sm:inline">Kalender</span>
            </button>
          </div>
        </div>
      </header>

      {isAddingTask && (
        <div className="mb-8 bg-white p-6 rounded-2xl border border-stone-100 shadow-sm">
          <h2 className="text-lg font-bold text-stone-900 mb-4">Tambah Tugas Baru</h2>
          <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                Judul Tugas
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Semprot Pestisida"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                Tanggal
              </label>
              <input
                type="date"
                required
                value={newTask.scheduled_date}
                onChange={(e) => setNewTask({ ...newTask, scheduled_date: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                Jenis
              </label>
              <select
                value={newTask.type}
                onChange={(e) => setNewTask({ ...newTask, type: e.target.value as TaskType })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="fertilizer">Pemupukan</option>
                <option value="water">Pengairan</option>
                <option value="pest_control">Pengendalian Hama</option>
                <option value="weeding">Penyiangan</option>
                <option value="harvest">Panen</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                Keterangan
              </label>
              <input
                type="text"
                placeholder="Detail tambahan..."
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2 mt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm"
              >
                Simpan Tugas
              </button>
            </div>
          </form>
        </div>
      )}

      {viewMode === 'list' ? (
        <div className="relative before:absolute before:left-4 before:top-2 before:h-[calc(100%-16px)] before:w-0.5 before:bg-stone-200">
          {sortedTasks.map(renderTaskCard)}
        </div>
      ) : (
        renderCalendar()
      )}
      </>
      )}
    </div>
  );
}
