/**
 * Catálogo de fármacos ACLS (MVP educativo).
 *
 * Base de referencia (educativa, no consejo clínico):
 * - AHA Guidelines for CPR and ECC 2020 / actualizaciones ACLS
 * - Adult Cardiac Arrest, Bradycardia, Tachycardia algorithms (AHA)
 *
 * Las dosis son las usadas habitualmente en algoritmos ACLS de adulto.
 * Donde aplica mg/kg (p. ej. lidocaína), el motor multiplica por el peso
 * del paciente (incluye obesidad) y aplica techos si están definidos.
 *
 * Vías: IV/IO son las preferidas en parada y bradi/taqui inestable.
 * ET (endotraqueal) aparece solo como opción histórica/educativa con
 * dosis distintas; AHA prioriza IV/IO.
 */

import type { DrugDefinition } from '../types';

export const DRUGS: DrugDefinition[] = [
  {
    id: 'atropine',
    name: 'Atropina',
    ahaNote:
      'AHA Bradycardia Algorithm: 1 mg IV/IO cada 3–5 min, máximo 3 mg. Primera línea si bradicardia sintomática.',
    doses: [
      {
        id: 'atropine_1mg',
        label: '1 mg',
        amount: 1,
        unit: 'mg',
        weightBased: false,
        routes: ['iv', 'io'],
      },
      {
        id: 'atropine_0_5mg',
        label: '0,5 mg (subdóisis)',
        amount: 0.5,
        unit: 'mg',
        weightBased: false,
        routes: ['iv', 'io'],
      },
      {
        id: 'atropine_et',
        label: '2–3 mg diluido (ET, no preferido)',
        amount: 2.5,
        unit: 'mg',
        weightBased: false,
        routes: ['et'],
      },
    ],
  },
  {
    id: 'epinephrine',
    name: 'Adrenalina (epinefrina)',
    ahaNote:
      'Parada: 1 mg IV/IO cada 3–5 min. Bradicardia: infusión 2–10 mcg/min. No IM/SC en ACLS de parada.',
    doses: [
      {
        id: 'epi_1mg_arrest',
        label: '1 mg (parada)',
        amount: 1,
        unit: 'mg',
        weightBased: false,
        routes: ['iv', 'io'],
      },
      {
        id: 'epi_infusion_brady',
        label: 'Infusión 2–10 mcg/min',
        amount: 5,
        unit: 'mcg/min',
        weightBased: false,
        routes: ['iv'],
      },
      {
        id: 'epi_im_anaphylaxis',
        label: '0,3–0,5 mg IM (anafilaxia, no ACLS parada)',
        amount: 0.3,
        unit: 'mg',
        weightBased: false,
        routes: ['im'],
      },
      {
        id: 'epi_et',
        label: '2–2,5 mg ET (no preferido)',
        amount: 2.5,
        unit: 'mg',
        weightBased: false,
        routes: ['et'],
      },
    ],
  },
  {
    id: 'amiodarone',
    name: 'Amiodarona',
    ahaNote:
      'FV/TVSP refractaria: 300 mg IV/IO, luego 150 mg. Taquicardia con pulso: 150 mg en 10 min.',
    doses: [
      {
        id: 'amio_300',
        label: '300 mg (parada)',
        amount: 300,
        unit: 'mg',
        weightBased: false,
        routes: ['iv', 'io'],
      },
      {
        id: 'amio_150',
        label: '150 mg',
        amount: 150,
        unit: 'mg',
        weightBased: false,
        routes: ['iv', 'io'],
      },
      {
        id: 'amio_oral',
        label: 'Oral (no agudo ACLS)',
        amount: 200,
        unit: 'mg',
        weightBased: false,
        routes: ['oral'],
      },
    ],
  },
  {
    id: 'lidocaine',
    name: 'Lidocaína',
    ahaNote:
      'Alternativa a amiodarona en FV/TVSP: 1–1,5 mg/kg IV/IO. Dosis según peso real; techo habitual ~100 mg en bolo inicial educativo.',
    doses: [
      {
        id: 'lido_1mgkg',
        label: '1 mg/kg',
        amount: 1,
        unit: 'mg/kg',
        weightBased: true,
        maxAmount: 100,
        routes: ['iv', 'io'],
      },
      {
        id: 'lido_1_5mgkg',
        label: '1,5 mg/kg',
        amount: 1.5,
        unit: 'mg/kg',
        weightBased: true,
        maxAmount: 100,
        routes: ['iv', 'io'],
      },
      {
        id: 'lido_sc_local',
        label: 'Anestesia local SC (no antiarrítmico)',
        amount: 20,
        unit: 'mg',
        weightBased: false,
        routes: ['sc'],
      },
    ],
  },
  {
    id: 'adenosine',
    name: 'Adenosina',
    ahaNote:
      'Taquicardia de QRS estrecho estable: 6 mg IV rápido + flush; luego 12 mg. Solo IV proximal.',
    doses: [
      {
        id: 'adeno_6',
        label: '6 mg IV rápido',
        amount: 6,
        unit: 'mg',
        weightBased: false,
        routes: ['iv'],
      },
      {
        id: 'adeno_12',
        label: '12 mg IV rápido',
        amount: 12,
        unit: 'mg',
        weightBased: false,
        routes: ['iv'],
      },
      {
        id: 'adeno_io',
        label: '6 mg IO (menos ideal)',
        amount: 6,
        unit: 'mg',
        weightBased: false,
        routes: ['io'],
      },
    ],
  },
  {
    id: 'magnesium',
    name: 'Sulfato de magnesio',
    ahaNote:
      'Torsades de pointes / hipomagnesemia: 1–2 g IV. No rutinario en toda parada.',
    doses: [
      {
        id: 'mg_1g',
        label: '1 g',
        amount: 1,
        unit: 'g',
        weightBased: false,
        routes: ['iv', 'io'],
      },
      {
        id: 'mg_2g',
        label: '2 g',
        amount: 2,
        unit: 'g',
        weightBased: false,
        routes: ['iv', 'io'],
      },
      {
        id: 'mg_nebulized',
        label: 'Nebulizado (asma, no ACLS)',
        amount: 2,
        unit: 'g',
        weightBased: false,
        routes: ['nebulized'],
      },
    ],
  },
  {
    id: 'dopamine',
    name: 'Dopamina',
    ahaNote:
      'Bradicardia sintomática (tras atropina) o hipotensión: 5–20 mcg/kg/min IV. Dosis peso-dependiente.',
    doses: [
      {
        id: 'dopamine_5_20',
        label: '5–20 mcg/kg/min',
        amount: 10,
        unit: 'mcg/kg/min',
        weightBased: true,
        routes: ['iv'],
      },
      {
        id: 'dopamine_low',
        label: '2 mcg/kg/min (bajo)',
        amount: 2,
        unit: 'mcg/kg/min',
        weightBased: true,
        routes: ['iv'],
      },
    ],
  },
  {
    id: 'procainamide',
    name: 'Procainamida',
    ahaNote:
      'Taquicardia de QRS ancho estable (opción): 20–50 mg/min hasta efecto/QRS↑/hipotensión, máx ~17 mg/kg.',
    doses: [
      {
        id: 'proc_17mgkg',
        label: 'Hasta 17 mg/kg',
        amount: 17,
        unit: 'mg/kg',
        weightBased: true,
        maxAmount: 1000,
        routes: ['iv'],
      },
    ],
  },
  {
    id: 'sotalol',
    name: 'Sotalol',
    ahaNote: 'Opción en taquicardia de QRS ancho estable: 100 mg (1,5 mg/kg) en 5 min si disponible.',
    doses: [
      {
        id: 'sotalol_1_5',
        label: '1,5 mg/kg',
        amount: 1.5,
        unit: 'mg/kg',
        weightBased: true,
        maxAmount: 100,
        routes: ['iv'],
      },
    ],
  },
  {
    id: 'sodium_bicarbonate',
    name: 'Bicarbonato de sodio',
    ahaNote:
      'No rutinario en ACLS. Considerar en hiperK, acidosis metabólica grave, sobredosis de tricíclicos: 1 mEq/kg.',
    doses: [
      {
        id: 'bicarb_1meqkg',
        label: '1 mEq/kg',
        amount: 1,
        unit: 'mg/kg',
        weightBased: true,
        routes: ['iv', 'io'],
      },
    ],
  },
  {
    id: 'aspirin',
    name: 'AAS (aspirina)',
    ahaNote: 'SCA sospechado: 162–325 mg oral masticable (no sustituye algoritmo de arritmia).',
    doses: [
      {
        id: 'asa_325',
        label: '325 mg masticable',
        amount: 325,
        unit: 'mg',
        weightBased: false,
        routes: ['oral'],
      },
    ],
  },
  {
    id: 'nitroglycerin',
    name: 'Nitroglicerina',
    ahaNote: 'SCA / angina: SL o IV. Contraindicada con hipotensión o inhibidores de PDE-5.',
    doses: [
      {
        id: 'ntg_sl',
        label: '0,4 mg SL',
        amount: 0.4,
        unit: 'mg',
        weightBased: false,
        routes: ['oral'],
      },
      {
        id: 'ntg_iv',
        label: 'Infusión IV',
        amount: 10,
        unit: 'mcg/min',
        weightBased: false,
        routes: ['iv'],
      },
    ],
  },
  {
    id: 'albuterol',
    name: 'Salbutamol',
    ahaNote: 'Broncoespasmo / hiperK coadyuvante: nebulizado. No es fármaco central de ACLS.',
    doses: [
      {
        id: 'albuterol_neb',
        label: '2,5–5 mg nebulizado',
        amount: 5,
        unit: 'mg',
        weightBased: false,
        routes: ['nebulized', 'inhaled'],
      },
    ],
  },
];

export const DRUG_BY_ID: Record<string, DrugDefinition> = Object.fromEntries(
  DRUGS.map((d) => [d.id, d]),
);

export const ROUTE_LABELS: Record<string, string> = {
  iv: 'IV',
  io: 'IO',
  im: 'IM',
  sc: 'SC',
  et: 'Endotraqueal',
  oral: 'Oral / SL',
  inhaled: 'Inhalada',
  nebulized: 'Nebulizada',
  topical: 'Tópica',
};
