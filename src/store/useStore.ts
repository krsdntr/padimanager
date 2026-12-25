import { create } from 'zustand';
import { addDays, parseISO } from 'date-fns';
import {
  AreaUnit,
  FieldLog,
  FinanceDraft,
  GrainType,
  JournalDraft,
  PlantingCycle,
  PlantingMethod,
  Task,
  Transaction,
} from '../types';
import { dbActions } from '../lib/db';
import { validateBackupData } from '../lib/backupValidation';
import { generateCycleTasks } from '../lib/agronomyUtils';
import { VARIETIES } from '../data/knowledgeBase';

const SELECTED_CYCLE_KEY = 'padimanager_selected_cycle_id';

export interface AddCycleInput {
  fieldName?: string;
  varietyId: string;
  startDate: string;
  fieldArea: number;
  areaInputValue?: number;
  areaInputUnit?: AreaUnit;
  plantingMethod?: PlantingMethod;
  notes?: string;
}

export interface CompleteHarvestPayload {
  harvestDate: string;
  actualYieldKg: number;
  grainType: GrainType;
  moisturePercent?: number;
  sellingPricePerKg?: number;
  notes?: string;
  recordIncomeTransaction: boolean;
}

interface PadiState {
  cycles: PlantingCycle[];
  activeCycles: PlantingCycle[];
  tasks: Task[];
  allTasks: Task[];
  transactions: Transaction[];
  fieldLogs: FieldLog[];
  activeCycle: PlantingCycle | null;
  selectedCycleId: string | null;
  pendingFinanceDraft: FinanceDraft | null;
  pendingJournalDraft: JournalDraft | null;
  isLoading: boolean;

  // Actions
  loadData: () => Promise<void>;
  selectCycle: (cycleId: string) => void;
  addCycle: (input: AddCycleInput) => Promise<void>;
  updateCycle: (cycleId: string, updates: Partial<PlantingCycle>) => Promise<void>;
  completeCycleHarvest: (cycleId: string, payload: CompleteHarvestPayload) => Promise<void>;
  abortCycle: (cycleId: string, reason: string) => Promise<void>;
  deleteCycle: (cycleId: string) => Promise<void>;

  addTask: (task: Omit<Task, 'id'>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  toggleTask: (taskId: string) => Promise<void>;
  rescheduleTask: (taskId: string, daysDelta: number) => Promise<void>;

  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  updateTransaction: (transaction: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  setPendingFinanceDraft: (draft: FinanceDraft | null) => void;

  addFieldLog: (log: Omit<FieldLog, 'id'>) => Promise<void>;
  deleteFieldLog: (id: string) => Promise<void>;
  setPendingJournalDraft: (draft: JournalDraft | null) => void;

  clearData: () => Promise<void>;
  exportData: () => Promise<string>;
  importData: (json: string, mode?: 'replace' | 'merge') => Promise<void>;

  deferredPrompt: any;
  setDeferredPrompt: (prompt: any) => void;
}

function readSelectedCycleId(): string | null {
  try {
    return localStorage.getItem(SELECTED_CYCLE_KEY);
  } catch {
    return null;
  }
}

function persistSelectedCycleId(id: string | null) {
  try {
    if (id) {
      localStorage.setItem(SELECTED_CYCLE_KEY, id);
    } else {
      localStorage.removeItem(SELECTED_CYCLE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export const useStore = create<PadiState>((set, get) => ({
  cycles: [],
  activeCycles: [],
  tasks: [],
  allTasks: [],
  transactions: [],
  fieldLogs: [],
  activeCycle: null,
  selectedCycleId: typeof window !== 'undefined' ? readSelectedCycleId() : null,
  pendingFinanceDraft: null,
  pendingJournalDraft: null,
  isLoading: true,
  deferredPrompt: null,

  loadData: async () => {
    set({ isLoading: true });
    try {
      const [cycles, allTasks, transactions, fieldLogs] = await Promise.all([
        dbActions.getCycles(),
        dbActions.getAllTasks(),
        dbActions.getTransactions(),
        dbActions.getAllFieldLogs(),
      ]);

      const activeCycles = cycles
        .filter((c) => c.status === 'active')
        .sort((a, b) => parseISO(b.start_date).getTime() - parseISO(a.start_date).getTime());

      const storedId = get().selectedCycleId ?? readSelectedCycleId();
      const activeCycle =
        activeCycles.find((c) => c.id === storedId) || activeCycles[0] || null;
      const selectedCycleId = activeCycle?.id ?? null;

      persistSelectedCycleId(selectedCycleId);

      const tasks = activeCycle
        ? allTasks.filter((t) => t.cycle_id === activeCycle.id)
        : [];

      set({
        cycles,
        activeCycles,
        activeCycle,
        selectedCycleId,
        tasks,
        allTasks,
        transactions,
        fieldLogs,
        isLoading: false,
      });
    } catch (error) {
      console.error('Failed to load data', error);
      set({ isLoading: false });
    }
  },

  selectCycle: (cycleId) => {
    const { activeCycles, allTasks } = get();
    const target = activeCycles.find((c) => c.id === cycleId);
    if (!target) return;
    persistSelectedCycleId(cycleId);
    set({
      selectedCycleId: cycleId,
      activeCycle: target,
      tasks: allTasks.filter((t) => t.cycle_id === cycleId),
    });
  },

  addCycle: async (input) => {
    const variety = VARIETIES.find((v) => v.id === input.varietyId);
    if (!variety) return;

    const newCycle: PlantingCycle = {
      id: crypto.randomUUID(),
      variety_id: input.varietyId,
      start_date: input.startDate,
      field_area: input.fieldArea,
      status: 'active',
      field_name: input.fieldName?.trim() || undefined,
      area_input_value: input.areaInputValue,
      area_input_unit: input.areaInputUnit,
      planting_method: input.plantingMethod || 'tapin',
      notes: input.notes?.trim() || undefined,
    };

    const generatedTasks = generateCycleTasks(newCycle, variety);

    await dbActions.saveCycle(newCycle);
    await dbActions.saveTasks(generatedTasks);

    persistSelectedCycleId(newCycle.id);
    set({ selectedCycleId: newCycle.id });
    await get().loadData();
  },

  updateCycle: async (cycleId, updates) => {
    const existing = get().cycles.find((c) => c.id === cycleId);
    if (!existing) return;
    const updated: PlantingCycle = { ...existing, ...updates, id: existing.id };
    await dbActions.saveCycle(updated);
    await get().loadData();
  },

  completeCycleHarvest: async (cycleId, payload) => {
    const existing = get().cycles.find((c) => c.id === cycleId);
    if (!existing) return;

    const updated: PlantingCycle = {
      ...existing,
      status: 'harvested',
      harvest_date: payload.harvestDate,
      actual_yield_kg: payload.actualYieldKg,
      grain_type: payload.grainType,
      moisture_percent: payload.moisturePercent,
      selling_price_per_kg: payload.sellingPricePerKg,
      notes: payload.notes?.trim() || existing.notes,
    };

    await dbActions.saveCycle(updated);

    if (
      payload.recordIncomeTransaction &&
      payload.sellingPricePerKg &&
      payload.sellingPricePerKg > 0 &&
      payload.actualYieldKg > 0
    ) {
      const varietyName =
        VARIETIES.find((v) => v.id === existing.variety_id)?.name || 'Padi';
      const label = existing.field_name
        ? `${existing.field_name} (${varietyName})`
        : varietyName;
      const incomeTx: Transaction = {
        id: crypto.randomUUID(),
        cycle_id: existing.id,
        date: parseISO(payload.harvestDate).toISOString(),
        type: 'income',
        category: 'panen',
        amount: Math.round(payload.actualYieldKg * payload.sellingPricePerKg),
        quantity: payload.actualYieldKg,
        unit: 'kg',
        unit_price: payload.sellingPricePerKg,
        description: `Panen ${payload.grainType} - ${label}`,
      };
      await dbActions.saveTransaction(incomeTx);
    }

    await get().loadData();
  },

  abortCycle: async (cycleId, reason) => {
    const existing = get().cycles.find((c) => c.id === cycleId);
    if (!existing) return;

    const updated: PlantingCycle = {
      ...existing,
      status: 'aborted',
      abort_reason: reason.trim() || 'Gagal panen',
    };
    await dbActions.saveCycle(updated);
    await get().loadData();
  },

  deleteCycle: async (cycleId) => {
    await dbActions.deleteCycle(cycleId);
    if (get().selectedCycleId === cycleId) {
      persistSelectedCycleId(null);
      set({ selectedCycleId: null });
    }
    await get().loadData();
  },

  addTask: async (task) => {
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID(),
    };
    await dbActions.saveTasks([newTask]);
    await get().loadData();
  },

  deleteTask: async (taskId) => {
    await dbActions.deleteTask(taskId);
    await get().loadData();
  },

  toggleTask: async (taskId) => {
    const { allTasks, tasks } = get();
    const task = allTasks.find((t) => t.id === taskId) || tasks.find((t) => t.id === taskId);
    if (!task) return;

    const updatedTask: Task = {
      ...task,
      is_completed: !task.is_completed,
      completed_at: !task.is_completed ? new Date().toISOString() : undefined,
    };

    await dbActions.updateTask(updatedTask);
    set({
      tasks: tasks.map((t) => (t.id === taskId ? updatedTask : t)),
      allTasks: allTasks.map((t) => (t.id === taskId ? updatedTask : t)),
    });
  },

  rescheduleTask: async (taskId, daysDelta) => {
    const { allTasks, tasks } = get();
    const task = allTasks.find((t) => t.id === taskId) || tasks.find((t) => t.id === taskId);
    if (!task) return;

    const newDate = addDays(parseISO(task.scheduled_date), daysDelta);
    const updatedTask: Task = {
      ...task,
      day_offset: task.day_offset + daysDelta,
      scheduled_date: newDate.toISOString(),
    };

    await dbActions.updateTask(updatedTask);
    set({
      tasks: tasks.map((t) => (t.id === taskId ? updatedTask : t)),
      allTasks: allTasks.map((t) => (t.id === taskId ? updatedTask : t)),
    });
  },

  addTransaction: async (transaction) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: crypto.randomUUID(),
    };
    await dbActions.saveTransaction(newTransaction);
    await get().loadData();
  },

  updateTransaction: async (transaction) => {
    await dbActions.saveTransaction(transaction);
    await get().loadData();
  },

  deleteTransaction: async (id) => {
    await dbActions.deleteTransaction(id);
    await get().loadData();
  },

  setPendingFinanceDraft: (draft) => set({ pendingFinanceDraft: draft }),

  addFieldLog: async (log) => {
    const newLog: FieldLog = {
      ...log,
      id: crypto.randomUUID(),
    };
    await dbActions.saveFieldLog(newLog);
    await get().loadData();
  },

  deleteFieldLog: async (id) => {
    await dbActions.deleteFieldLog(id);
    await get().loadData();
  },

  setPendingJournalDraft: (draft) => set({ pendingJournalDraft: draft }),

  clearData: async () => {
    await dbActions.clearAllData();
    persistSelectedCycleId(null);
    set({
      cycles: [],
      activeCycles: [],
      tasks: [],
      allTasks: [],
      transactions: [],
      fieldLogs: [],
      activeCycle: null,
      selectedCycleId: null,
      pendingFinanceDraft: null,
      pendingJournalDraft: null,
    });
  },

  exportData: async () => {
    const data = await dbActions.exportData();
    return JSON.stringify(data, null, 2);
  },

  importData: async (json, mode = 'replace') => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      throw new Error('File cadangan bukan format JSON yang valid.');
    }

    const validation = validateBackupData(parsed);
    if (validation.valid === false) {
      throw new Error(validation.error);
    }

    await dbActions.importData(validation.data, mode);
    await get().loadData();
  },

  setDeferredPrompt: (prompt) => set({ deferredPrompt: prompt }),
}));
