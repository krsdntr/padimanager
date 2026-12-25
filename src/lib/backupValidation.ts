import { FieldLog, PlantingCycle, Task, Transaction } from '../types';

export interface BackupPayload {
  cycles: PlantingCycle[];
  tasks: Task[];
  transactions: Transaction[];
  field_logs: FieldLog[];
}

export type BackupValidationResult =
  | { valid: true; data: BackupPayload }
  | { valid: false; error: string };

const VALID_CYCLE_STATUS = new Set(['active', 'harvested', 'aborted']);
const VALID_TX_TYPE = new Set(['income', 'expense']);
const VALID_AREA_UNITS = new Set(['ha', 'm2', 'are', 'bata', 'rantai', 'bahu']);
const VALID_PLANTING_METHODS = new Set(['tapin', 'tabela']);
const VALID_GRAIN_TYPES = new Set(['GKP', 'GKG']);
const VALID_LOG_TYPES = new Set(['observation', 'pesticide', 'water', 'weather', 'other']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isOptionalNonNegativeNumber(value: unknown): boolean {
  return (
    value === undefined ||
    (typeof value === 'number' && Number.isFinite(value) && value >= 0)
  );
}

export function validateBackupData(raw: unknown): BackupValidationResult {
  if (!isRecord(raw)) {
    return {
      valid: false,
      error: 'Format file cadangan tidak valid. Harus berupa objek JSON.',
    };
  }

  if (!Array.isArray(raw.cycles)) {
    return {
      valid: false,
      error: 'Data "cycles" (siklus tanam) tidak ditemukan atau bukan berupa daftar.',
    };
  }

  if (!Array.isArray(raw.tasks)) {
    return {
      valid: false,
      error: 'Data "tasks" (jadwal tugas) tidak ditemukan atau bukan berupa daftar.',
    };
  }

  if (raw.transactions !== undefined && !Array.isArray(raw.transactions)) {
    return {
      valid: false,
      error: 'Data "transactions" (keuangan) harus berupa daftar.',
    };
  }

  if (raw.field_logs !== undefined && !Array.isArray(raw.field_logs)) {
    return {
      valid: false,
      error: 'Data "field_logs" (jurnal sawah) harus berupa daftar.',
    };
  }

  for (let i = 0; i < raw.cycles.length; i++) {
    const c = raw.cycles[i];
    if (!isRecord(c)) {
      return { valid: false, error: `Data siklus ke-${i + 1} tidak valid.` };
    }
    if (
      !isNonEmptyString(c.id) ||
      !isNonEmptyString(c.variety_id) ||
      !isNonEmptyString(c.start_date) ||
      typeof c.field_area !== 'number' ||
      !Number.isFinite(c.field_area) ||
      c.field_area < 0 ||
      typeof c.status !== 'string' ||
      !VALID_CYCLE_STATUS.has(c.status)
    ) {
      return {
        valid: false,
        error: `Data siklus ke-${i + 1} tidak lengkap atau memiliki nilai yang tidak valid.`,
      };
    }

    if (
      !isOptionalNonNegativeNumber(c.area_input_value) ||
      !isOptionalNonNegativeNumber(c.actual_yield_kg) ||
      !isOptionalNonNegativeNumber(c.selling_price_per_kg) ||
      (c.moisture_percent !== undefined &&
        (typeof c.moisture_percent !== 'number' ||
          !Number.isFinite(c.moisture_percent) ||
          c.moisture_percent < 0 ||
          c.moisture_percent > 100)) ||
      (c.area_input_unit !== undefined &&
        (typeof c.area_input_unit !== 'string' ||
          !VALID_AREA_UNITS.has(c.area_input_unit))) ||
      (c.planting_method !== undefined &&
        (typeof c.planting_method !== 'string' ||
          !VALID_PLANTING_METHODS.has(c.planting_method))) ||
      (c.grain_type !== undefined &&
        (typeof c.grain_type !== 'string' ||
          !VALID_GRAIN_TYPES.has(c.grain_type)))
    ) {
      return {
        valid: false,
        error: `Data tambahan siklus ke-${i + 1} memiliki nilai yang tidak valid.`,
      };
    }
  }

  for (let i = 0; i < raw.tasks.length; i++) {
    const t = raw.tasks[i];
    if (!isRecord(t)) {
      return { valid: false, error: `Data tugas ke-${i + 1} tidak valid.` };
    }
    if (
      !isNonEmptyString(t.id) ||
      !isNonEmptyString(t.cycle_id) ||
      !isNonEmptyString(t.scheduled_date) ||
      !isNonEmptyString(t.title) ||
      typeof t.is_completed !== 'boolean'
    ) {
      return {
        valid: false,
        error: `Data tugas ke-${i + 1} tidak lengkap atau memiliki nilai yang tidak valid.`,
      };
    }
  }

  const transactionsRaw = Array.isArray(raw.transactions) ? raw.transactions : [];
  for (let i = 0; i < transactionsRaw.length; i++) {
    const tx = transactionsRaw[i];
    if (!isRecord(tx)) {
      return { valid: false, error: `Data transaksi ke-${i + 1} tidak valid.` };
    }
    if (
      !isNonEmptyString(tx.id) ||
      !isNonEmptyString(tx.date) ||
      typeof tx.type !== 'string' ||
      !VALID_TX_TYPE.has(tx.type) ||
      !isNonEmptyString(tx.category) ||
      typeof tx.amount !== 'number' ||
      !Number.isFinite(tx.amount) ||
      tx.amount < 0
    ) {
      return {
        valid: false,
        error: `Data transaksi ke-${i + 1} tidak lengkap atau memiliki nilai yang tidak valid.`,
      };
    }

    if (
      !isOptionalNonNegativeNumber(tx.quantity) ||
      !isOptionalNonNegativeNumber(tx.unit_price)
    ) {
      return {
        valid: false,
        error: `Data kuantitas/harga satuan transaksi ke-${i + 1} tidak valid.`,
      };
    }
  }

  const fieldLogsRaw = Array.isArray(raw.field_logs) ? raw.field_logs : [];
  for (let i = 0; i < fieldLogsRaw.length; i++) {
    const log = fieldLogsRaw[i];
    if (!isRecord(log)) {
      return { valid: false, error: `Data jurnal ke-${i + 1} tidak valid.` };
    }
    if (
      !isNonEmptyString(log.id) ||
      !isNonEmptyString(log.cycle_id) ||
      !isNonEmptyString(log.date) ||
      typeof log.type !== 'string' ||
      !VALID_LOG_TYPES.has(log.type) ||
      !isNonEmptyString(log.title) ||
      typeof log.notes !== 'string'
    ) {
      return {
        valid: false,
        error: `Data jurnal ke-${i + 1} tidak lengkap atau memiliki nilai yang tidak valid.`,
      };
    }
  }

  return {
    valid: true,
    data: {
      cycles: raw.cycles as PlantingCycle[],
      tasks: raw.tasks as Task[],
      transactions: transactionsRaw as Transaction[],
      field_logs: fieldLogsRaw as FieldLog[],
    },
  };
}
