/**
 * Niveles progresivos: a mayor nivel, MENOS fármacos en la barra de acciones.
 */

import type { LevelDefinition, ManeuverId } from '../types';

const MANEUVERS_CORE: ManeuverId[] = [
  'monitor_attach',
  'check_pulse',
  'check_rhythm',
  'cpr_start',
  'cpr_stop',
  'defibrillate',
  'cardioversion_sync',
  'pace_transcutaneous',
  'airway_bvm',
  'airway_advanced',
  'access_iv',
  'access_io',
  'oxygen',
  'vagal_maneuvers',
];

export const LEVELS: LevelDefinition[] = [
  {
    id: 'nivel-1',
    number: 1,
    title: 'Nivel 1 — Fundamentos',
    description:
      'Casos guiados con barra amplia de fármacos. Ideal para aprender el algoritmo paso a paso.',
    availableDrugIds: [
      'atropine',
      'epinephrine',
      'amiodarone',
      'lidocaine',
      'adenosine',
      'magnesium',
      'dopamine',
      'aspirin',
      'nitroglycerin',
      'albuterol',
      'sodium_bicarbonate',
      'procainamide',
      'sotalol',
    ],
    availableManeuverIds: MANEUVERS_CORE,
    caseIds: ['brady_sintomatica_01', 'svt_estable_01'],
  },
  {
    id: 'nivel-2',
    number: 2,
    title: 'Nivel 2 — Intermedio',
    description:
      'Menos distracciones farmacológicas. Asistolia y taquicardia inestable: elegí con criterio.',
    availableDrugIds: [
      'atropine',
      'epinephrine',
      'amiodarone',
      'adenosine',
      'magnesium',
      'aspirin',
      'dopamine',
    ],
    availableManeuverIds: MANEUVERS_CORE,
    caseIds: ['asistolia_01', 'taqui_inestable_ancha_01'],
  },
  {
    id: 'nivel-3',
    number: 3,
    title: 'Nivel 3 — Avanzado',
    description:
      'Barra mínima: solo lo esencial. FV refractaria y PEA con comorbilidades y dosis por peso.',
    availableDrugIds: [
      'epinephrine',
      'amiodarone',
      'lidocaine',
      'sodium_bicarbonate',
    ],
    availableManeuverIds: [
      'monitor_attach',
      'check_pulse',
      'check_rhythm',
      'cpr_start',
      'cpr_stop',
      'defibrillate',
      'cardioversion_sync',
      'airway_bvm',
      'access_iv',
      'access_io',
      'oxygen',
    ],
    caseIds: ['fv_parada_01', 'pea_01'],
  },
];

export const LEVEL_BY_ID: Record<string, LevelDefinition> = Object.fromEntries(
  LEVELS.map((l) => [l.id, l]),
);
