export type PlantPart = 'daun' | 'batang' | 'malai' | 'bibit' | 'akar';

export type Variety = {
  id: string;
  name: string;
  category: 'Inpari' | 'Inpago' | 'Hipa' | 'Lokal';
  description: string;
  harvest_age: number; // in days
  yield_potential: string;
  elevation_suitability: string;
  resistance: string[];
  rice_texture?: string;
  recommended_season?: string;
};

export type PestDisease = {
  id: string;
  name: string;
  scientific_name?: string;
  symptoms: string;
  solution: string;
  type: 'pest' | 'disease';
  trigger?: string;
  local_names?: string[];
  field_summary?: string;
  affected_parts?: PlantPart[];
  symptom_tags?: string[];
};

export type Fertilizer = {
  id: string;
  name: string;
  type: 'Makro' | 'Mikro';
  description: string;
  deficiency_symptoms: string;
  toxicity_symptoms?: string;
  dosage_per_ha: string;
  application_time: string;
  local_names?: string[];
  field_summary?: string;
  affected_parts?: PlantPart[];
  symptom_tags?: string[];
  nutrient_content?: string;
  popular_brands?: string[];
  subsidy_info?: string;
};

export type AreaUnit = 'ha' | 'm2' | 'are' | 'bata' | 'rantai' | 'bahu';

export type PlantingMethod = 'tapin' | 'tabela';

export type GrainType = 'GKP' | 'GKG';

export type PlantingCycle = {
  id: string;
  variety_id: string;
  start_date: string; // ISO date
  field_area: number; // in Ha
  status: 'active' | 'harvested' | 'aborted';
  // Phase 2 optional fields (100% backward compatible)
  field_name?: string;
  area_input_value?: number;
  area_input_unit?: AreaUnit;
  planting_method?: PlantingMethod;
  harvest_date?: string;
  actual_yield_kg?: number;
  grain_type?: GrainType;
  moisture_percent?: number;
  selling_price_per_kg?: number;
  abort_reason?: string;
  notes?: string;
};

export type TaskType = 'fertilizer' | 'water' | 'pest_control' | 'weeding' | 'harvest';

export type TransactionType = 'income' | 'expense';

export type TransactionCategory =
  | 'benih'
  | 'pupuk'
  | 'pestisida'
  | 'tenaga_kerja'
  | 'sewa_lahan'
  | 'panen'
  | 'operasional'
  | 'lainnya';

export type Transaction = {
  id: string;
  cycle_id?: string;
  task_id?: string;
  date: string; // ISO date
  type: TransactionType;
  category: TransactionCategory;
  amount: number;
  description: string;
  quantity?: number;
  unit?: string;
  unit_price?: number;
};

export type FinanceDraft = {
  cycle_id?: string;
  task_id?: string;
  type: TransactionType;
  category: TransactionCategory;
  description: string;
  amount?: number;
  quantity?: number;
  unit?: string;
  unit_price?: number;
};

export type FieldLogType = 'observation' | 'pesticide' | 'water' | 'weather' | 'other';

export type FieldLog = {
  id: string;
  cycle_id: string;
  date: string; // ISO date
  type: FieldLogType;
  title: string;
  notes: string;
  water_level_cm?: number;
  pesticide_name?: string;
  active_ingredient?: string;
  irac_group?: string;
  dosage_per_tank?: string;
  photo_data_url?: string;
};

export type JournalDraft = {
  cycle_id?: string;
  type?: FieldLogType;
  title: string;
  notes: string;
};

export type Task = {
  id: string;
  cycle_id: string;
  day_offset: number; // HST (Hari Setelah Tanam)
  scheduled_date: string; // ISO date
  type: TaskType;
  title: string;
  description: string;
  is_completed: boolean;
  completed_at?: string;
};
