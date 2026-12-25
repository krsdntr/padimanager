import { addDays, parseISO } from 'date-fns';
import {
  AreaUnit,
  FinanceDraft,
  PlantingCycle,
  PlantingMethod,
  Task,
  TaskType,
  Variety,
} from '../types';

export interface AreaUnitInfo {
  label: string;
  short: string;
  sqm: number;
}

export const AREA_UNIT_OPTIONS: Record<AreaUnit, AreaUnitInfo> = {
  ha: { label: 'Hektar (Ha)', short: 'Ha', sqm: 10000 },
  bata: { label: 'Bata / Ubin (14 m²)', short: 'bata', sqm: 14 },
  are: { label: 'Are (100 m²)', short: 'are', sqm: 100 },
  rantai: { label: 'Rantai (400 m²)', short: 'rantai', sqm: 400 },
  bahu: { label: 'Bahu (7.096 m²)', short: 'bahu', sqm: 7096.5 },
  m2: { label: 'Meter Persegi (m²)', short: 'm²', sqm: 1 },
};

export function convertAreaToHa(value: number, unit: AreaUnit): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  const sqm = value * AREA_UNIT_OPTIONS[unit].sqm;
  return Math.round((sqm / 10000) * 10000) / 10000;
}

export function convertHaToSqm(ha: number): number {
  if (typeof ha !== 'number' || !Number.isFinite(ha) || ha <= 0) {
    return 0;
  }
  return Math.round(ha * 10000);
}

export function formatAreaDisplay(
  areaHa: number,
  inputValue?: number,
  inputUnit?: AreaUnit
): string {
  const haText = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: areaHa < 1 ? 2 : 2,
    maximumFractionDigits: 4,
  }).format(areaHa);

  if (inputUnit && inputUnit !== 'ha' && inputValue && inputValue > 0) {
    const valText = new Intl.NumberFormat('id-ID', {
      maximumFractionDigits: 2,
    }).format(inputValue);
    return `${valText} ${AREA_UNIT_OPTIONS[inputUnit].short} (${haText} Ha)`;
  }

  return `${haText} Ha`;
}

export interface InputCalculation {
  seedKg: number;
  sp36Kg: number;
  ureaStage1Kg: number;
  ureaStage2Kg: number;
  ureaStage3Kg: number;
  ureaTotalKg: number;
  npkStage1Kg: number;
  npkStage2Kg: number;
  npkTotalKg: number;
  kclKg: number;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function calculateInputs(
  areaHa: number,
  method: PlantingMethod = 'tapin'
): InputCalculation {
  const safeArea =
    typeof areaHa === 'number' && Number.isFinite(areaHa) && areaHa > 0 ? areaHa : 0;

  const seedPerHa = method === 'tabela' ? 40 : 25;
  const ureaStage1Kg = round1(100 * safeArea);
  const ureaStage2Kg = round1(100 * safeArea);
  const ureaStage3Kg = round1(50 * safeArea);
  const npkStage1Kg = round1(150 * safeArea);
  const npkStage2Kg = round1(150 * safeArea);

  return {
    seedKg: round1(seedPerHa * safeArea),
    sp36Kg: round1(75 * safeArea),
    ureaStage1Kg,
    ureaStage2Kg,
    ureaStage3Kg,
    ureaTotalKg: round1(ureaStage1Kg + ureaStage2Kg + ureaStage3Kg),
    npkStage1Kg,
    npkStage2Kg,
    npkTotalKg: round1(npkStage1Kg + npkStage2Kg),
    kclKg: round1(50 * safeArea),
  };
}

export function generateCycleTasks(cycle: PlantingCycle, variety: Variety): Task[] {
  const start = parseISO(cycle.start_date);
  const method: PlantingMethod = cycle.planting_method || 'tapin';
  const inputs = calculateInputs(cycle.field_area, method);
  const areaLabel = formatAreaDisplay(
    cycle.field_area,
    cycle.area_input_value,
    cycle.area_input_unit
  );

  const templates: { day: number; type: TaskType; title: string; description: string }[] =
    method === 'tabela'
      ? [
          {
            day: -7,
            type: 'water',
            title: 'Olah Tanah & Parit Drainase',
            description: `Ratakan lahan ${areaLabel} dan buat parit cacing agar air mudah diatur saat tabela.`,
          },
          {
            day: 0,
            type: 'fertilizer',
            title: 'Sebar Benih Langsung & Pupuk Dasar',
            description: `Sebar benih (${inputs.seedKg} kg) dan aplikasikan SP-36 (${inputs.sp36Kg} kg) sebagai pupuk dasar.`,
          },
          {
            day: 7,
            type: 'pest_control',
            title: 'Pantau Keong Mas & Gulma Awal',
            description: 'Jaga air macak-macak, kendalikan keong mas dan gulma awal yang tumbuh cepat.',
          },
        ]
      : [
          {
            day: -14,
            type: 'water',
            title: 'Persemaian & Olah Tanah',
            description: `Semai benih (${inputs.seedKg} kg) di bedengan dan mulai pembajakan lahan ${areaLabel}.`,
          },
          {
            day: 0,
            type: 'fertilizer',
            title: 'Tanam Pindah & Pupuk Dasar',
            description: `Tanam bibit di lahan ${areaLabel}, atur air macak-macak, dan beri SP-36 (${inputs.sp36Kg} kg).`,
          },
          {
            day: 7,
            type: 'pest_control',
            title: 'Pantau Keong Mas & Penyulaman',
            description: 'Periksa serangan keong mas dan sulam rumpun yang mati atau rusak.',
          },
        ];

  templates.push(
    {
      day: 14,
      type: 'fertilizer',
      title: 'Pemupukan Susulan 1',
      description: `Tabur Urea (${inputs.ureaStage1Kg} kg) dan NPK (${inputs.npkStage1Kg} kg) untuk lahan ${areaLabel}.`,
    },
    {
      day: 21,
      type: 'weeding',
      title: 'Penyiangan 1',
      description: 'Bersihkan gulma agar tidak berebut nutrisi dan cahaya dengan tanaman padi.',
    },
    {
      day: 35,
      type: 'fertilizer',
      title: 'Pemupukan Susulan 2',
      description: `Tabur Urea (${inputs.ureaStage2Kg} kg), NPK (${inputs.npkStage2Kg} kg), dan KCl (${inputs.kclKg} kg).`,
    },
    {
      day: 45,
      type: 'pest_control',
      title: 'Pengamatan Hama & Penyakit',
      description: 'Cek keberadaan Wereng Batang Coklat, Penggerek Batang, dan gejala Kresek/Blast.',
    },
    {
      day: 50,
      type: 'fertilizer',
      title: 'Cek BWD & Susulan 3 Urea',
      description: `Periksa warna daun dengan BWD; bila pucat aplikasikan Urea (${inputs.ureaStage3Kg} kg).`,
    },
    {
      day: 60,
      type: 'water',
      title: 'Pengairan Intermittent (AWD)',
      description: 'Keringkan lahan 3-5 hari untuk memperkuat akar, menekan hama, dan hemat air.',
    },
    {
      day: 90,
      type: 'water',
      title: 'Pengairan Fase Generatif',
      description: 'Pastikan air cukup (macak-macak) saat pengisian bulir agar gabah bernas.',
    },
    {
      day: variety.harvest_age,
      type: 'harvest',
      title: 'Panen Raya',
      description: `Waktunya memanen hasil dari ${cycle.field_name || 'lahan'} (${areaLabel}).`,
    }
  );

  return templates.map((tpl) => ({
    id: crypto.randomUUID(),
    cycle_id: cycle.id,
    day_offset: tpl.day,
    scheduled_date: addDays(start, tpl.day).toISOString(),
    type: tpl.type,
    title: tpl.title,
    description: tpl.description,
    is_completed: false,
  }));
}

export function getTransactionPresetForTask(task: Task): FinanceDraft {
  switch (task.type) {
    case 'fertilizer':
      return {
        cycle_id: task.cycle_id,
        task_id: task.id,
        type: 'expense',
        category: 'pupuk',
        description: `Biaya ${task.title}`,
      };
    case 'pest_control':
      return {
        cycle_id: task.cycle_id,
        task_id: task.id,
        type: 'expense',
        category: 'pestisida',
        description: `Biaya ${task.title}`,
      };
    case 'weeding':
      return {
        cycle_id: task.cycle_id,
        task_id: task.id,
        type: 'expense',
        category: 'tenaga_kerja',
        description: `Upah ${task.title}`,
      };
    case 'water':
      return {
        cycle_id: task.cycle_id,
        task_id: task.id,
        type: 'expense',
        category: 'operasional',
        description: `Biaya ${task.title}`,
      };
    case 'harvest':
      return {
        cycle_id: task.cycle_id,
        task_id: task.id,
        type: 'income',
        category: 'panen',
        description: `Hasil ${task.title}`,
      };
  }
}
