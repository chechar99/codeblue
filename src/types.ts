/** Tipos centrales del simulador CodeBlue */

export type RhythmId =
  | 'sinus'
  | 'bradycardia'
  | 'tachycardia_narrow_stable'
  | 'tachycardia_narrow_unstable'
  | 'tachycardia_wide_stable'
  | 'tachycardia_wide_unstable'
  | 'vf'
  | 'pvt'
  | 'asystole'
  | 'pea';

export type RouteId =
  | 'iv'
  | 'io'
  | 'im'
  | 'sc'
  | 'et'
  | 'oral'
  | 'inhaled'
  | 'nebulized'
  | 'topical';

export type ManeuverId =
  | 'cpr_start'
  | 'cpr_stop'
  | 'defibrillate'
  | 'cardioversion_sync'
  | 'pace_transcutaneous'
  | 'airway_bvm'
  | 'airway_advanced'
  | 'access_iv'
  | 'access_io'
  | 'oxygen'
  | 'monitor_attach'
  | 'check_pulse'
  | 'check_rhythm'
  | 'vagal_maneuvers';

export type ActionKind = 'drug' | 'maneuver' | 'dose_select';

export type BodyHabitus = 'slim' | 'average' | 'obese' | 'morbid_obese';

export interface Vitals {
  hr: number | null;
  /** mmHg sistólica */
  sbp: number | null;
  /** mmHg diastólica */
  dbp: number | null;
  spo2: number | null;
  rr: number | null;
  conscious: boolean;
  /** Etiqueta clínica libre (p. ej. "sin pulso") */
  pulse: 'present' | 'absent' | 'weak';
}

export interface Patient {
  name: string;
  age: number;
  sex: 'M' | 'F';
  /** Peso real en kg (afecta dosis mg/kg) */
  weightKg: number;
  bodyHabitus: BodyHabitus;
  history: string[];
  comorbidities: string[];
}

export interface DoseOption {
  id: string;
  /** Etiqueta en español para la UI */
  label: string;
  /** Cantidad numérica en la unidad indicada */
  amount: number;
  unit: 'mg' | 'mcg' | 'g' | 'mg/kg' | 'mcg/kg/min' | 'mcg/min' | 'J' | 'ml';
  /** Si true, amount es mg/kg o similar y se multiplica por peso */
  weightBased: boolean;
  /** Tope absoluto opcional (p. ej. lidocaína) */
  maxAmount?: number;
  routes: RouteId[];
}

export interface DrugDefinition {
  id: string;
  name: string;
  /** Base AHA / notas educativas (no consejo clínico) */
  ahaNote: string;
  doses: DoseOption[];
}

export interface ExpectedAction {
  /** Identificador lógico: drug:<id> o maneuver:<id> */
  actionId: string;
  /** Rutas aceptadas (solo fármacos) */
  routes?: RouteId[];
  /** IDs de dosis aceptadas */
  doseIds?: string[];
  /** Ventana opcional en segundos desde el inicio de la etapa */
  windowSec?: [number, number];
  /** Puntos si se cumple */
  points: number;
  /** Si es obligatorio para avanzar / evitar penalización de omisión */
  required?: boolean;
  /** Etiqueta para el log */
  label: string;
}

export interface CaseStage {
  id: string;
  /** Narrativa de transición (español) */
  narrative: string;
  rhythm: RhythmId;
  vitals: Vitals;
  /** Comorbilidades que aparecen en esta etapa */
  newComorbidities?: string[];
  /** Acciones correctas de la etapa */
  expected: ExpectedAction[];
  /** Segundos máximos de la etapa (0 = sin límite propio) */
  timeLimitSec?: number;
  /** Condición de avance: completar required o acción específica */
  advanceOn?: string[];
}

export interface CaseDefinition {
  id: string;
  title: string;
  levelId: string;
  summary: string;
  patient: Patient;
  /** Tiempo total del caso en segundos */
  timeLimitSec: number;
  stages: CaseStage[];
  /** Objetivos pedagógicos */
  learningGoals: string[];
}

export interface LevelDefinition {
  id: string;
  number: number;
  title: string;
  description: string;
  /** Fármacos visibles en la barra (a mayor nivel, menos opciones) */
  availableDrugIds: string[];
  /** Maniobras siempre disponibles (subconjunto) */
  availableManeuverIds: ManeuverId[];
  caseIds: string[];
}

export interface PlayerAction {
  kind: ActionKind;
  actionId: string;
  route?: RouteId;
  doseId?: string;
  /** Dosis efectiva administrada (ya resuelta por peso si aplica) */
  effectiveAmount?: number;
  effectiveUnit?: string;
  energyJ?: number;
  timestampSec: number;
  stageId: string;
}

export type ScoreEventType =
  | 'correct'
  | 'wrong_drug'
  | 'wrong_dose'
  | 'wrong_route'
  | 'wrong_timing'
  | 'missed'
  | 'wrong_maneuver'
  | 'bonus';

export interface ScoreEvent {
  type: ScoreEventType;
  points: number;
  reason: string;
  timestampSec: number;
}

export interface EvolutionEntry {
  id: string;
  timestampSec: number;
  kind: 'action' | 'state' | 'narrative' | 'score' | 'system';
  text: string;
}

export interface GameSnapshot {
  caseId: string;
  levelId: string;
  stageIndex: number;
  elapsedSec: number;
  score: number;
  vitals: Vitals;
  rhythm: RhythmId;
  comorbidities: string[];
  cprActive: boolean;
  hasIv: boolean;
  hasIo: boolean;
  finished: boolean;
  evolution: EvolutionEntry[];
  scoreEvents: ScoreEvent[];
}
