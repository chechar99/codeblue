import { describe, expect, it } from 'vitest';
import { CaseEngine } from '../src/engine/caseEngine';
import {
  scoreMissedActions,
  scorePlayerAction,
  sumScore,
} from '../src/engine/scoring';
import { CASE_BY_ID } from '../src/data/cases';
import type { ExpectedAction, PlayerAction } from '../src/types';

const basePending: ExpectedAction[] = [
  {
    actionId: 'drug:atropine',
    routes: ['iv', 'io'],
    doseIds: ['atropine_1mg'],
    points: 15,
    required: true,
    label: 'Atropina 1 mg',
  },
  {
    actionId: 'maneuver:access_iv',
    points: 8,
    required: true,
    label: 'Acceso IV',
  },
];

describe('scorePlayerAction', () => {
  it('suma puntos por acción correcta', () => {
    const action: PlayerAction = {
      kind: 'drug',
      actionId: 'atropine',
      route: 'iv',
      doseId: 'atropine_1mg',
      timestampSec: 10,
      stageId: 's1',
    };
    const { result, remaining } = scorePlayerAction(action, basePending, 10);
    expect(result.event.type).toBe('correct');
    expect(result.event.points).toBe(15);
    expect(remaining).toHaveLength(1);
  });

  it('penaliza dosis incorrecta', () => {
    const action: PlayerAction = {
      kind: 'drug',
      actionId: 'atropine',
      route: 'iv',
      doseId: 'atropine_0_5mg',
      timestampSec: 10,
      stageId: 's1',
    };
    const { result } = scorePlayerAction(action, basePending, 10);
    expect(result.event.type).toBe('wrong_dose');
    expect(result.event.points).toBeLessThan(0);
  });

  it('penaliza vía incorrecta', () => {
    const action: PlayerAction = {
      kind: 'drug',
      actionId: 'atropine',
      route: 'im',
      doseId: 'atropine_1mg',
      timestampSec: 10,
      stageId: 's1',
    };
    const { result } = scorePlayerAction(action, basePending, 10);
    expect(result.event.type).toBe('wrong_route');
  });

  it('penaliza fármaco incorrecto', () => {
    const action: PlayerAction = {
      kind: 'drug',
      actionId: 'amiodarone',
      route: 'iv',
      doseId: 'amio_300',
      timestampSec: 10,
      stageId: 's1',
    };
    const { result, remaining } = scorePlayerAction(action, basePending, 10);
    expect(result.event.type).toBe('wrong_drug');
    expect(remaining).toHaveLength(2);
  });

  it('penaliza pasos omitidos requeridos', () => {
    const missed = scoreMissedActions(basePending, 100);
    expect(missed).toHaveLength(2);
    expect(sumScore(missed)).toBeLessThan(0);
  });
});

describe('CaseEngine integración bradicardia', () => {
  it('avanza etapas con acciones correctas y acumula puntaje', () => {
    const caseDef = CASE_BY_ID['brady_sintomatica_01'];
    const engine = new CaseEngine(caseDef);

    engine.applyManeuver('monitor_attach');
    engine.applyManeuver('oxygen');
    engine.applyManeuver('access_iv');
    expect(engine.stageIndex).toBe(1);

    engine.applyDrug('atropine', 'atropine_1mg', 'iv');
    expect(engine.stageIndex).toBe(2);

    engine.applyManeuver('pace_transcutaneous');
    expect(engine.stageIndex).toBe(3);

    engine.continueNarrative();
    const snap = engine.snapshot();
    expect(snap.finished).toBe(true);
    expect(snap.score).toBeGreaterThan(0);
    expect(snap.evolution.some((e) => e.kind === 'narrative')).toBe(true);
  });

  it('penaliza desfibrilar en flujo de bradicardia (fuera de secuencia)', () => {
    const caseDef = CASE_BY_ID['brady_sintomatica_01'];
    const engine = new CaseEngine(caseDef);
    engine.applyManeuver('defibrillate', 200);
    const snap = engine.snapshot();
    expect(snap.scoreEvents.some((e) => e.type === 'wrong_maneuver')).toBe(true);
    expect(snap.score).toBeLessThan(0);
  });
});

describe('dosis por peso en caso FV obeso', () => {
  it('registra lidocaína con techo por peso 130 kg', () => {
    const caseDef = CASE_BY_ID['fv_parada_01'];
    const engine = new CaseEngine(caseDef);
    engine.applyManeuver('defibrillate', 200);
    engine.applyManeuver('cpr_start');
    engine.applyDrug('epinephrine', 'epi_1mg_arrest', 'io');
    engine.applyDrug('lidocaine', 'lido_1mgkg', 'io');
    const snap = engine.snapshot();
    const lidoLog = snap.evolution.find(
      (e) => e.kind === 'action' && e.text.toLowerCase().includes('lidocaína'),
    );
    expect(lidoLog?.text).toContain('100');
    expect(lidoLog?.text).toContain('130 kg');
  });
});
