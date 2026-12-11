/**
 * Motor de caso: etapas, narrativa, timer, hoja de evolución y puntuación.
 */

import { DRUG_BY_ID, ROUTE_LABELS } from '../data/drugs';
import { MANEUVER_BY_ID } from '../data/maneuvers';
import { resolveDose } from './dosing';
import {
  actionKey,
  scoreMissedActions,
  scorePlayerAction,
  sumScore,
} from './scoring';
import type {
  CaseDefinition,
  EvolutionEntry,
  ExpectedAction,
  GameSnapshot,
  ManeuverId,
  PlayerAction,
  RouteId,
  ScoreEvent,
  Vitals,
} from '../types';

let evolutionSeq = 0;

function eid(): string {
  evolutionSeq += 1;
  return `ev-${evolutionSeq}`;
}

export class CaseEngine {
  readonly caseDef: CaseDefinition;
  stageIndex = 0;
  elapsedSec = 0;
  private pending: ExpectedAction[] = [];
  private scoreEvents: ScoreEvent[] = [];
  private evolution: EvolutionEntry[] = [];
  private vitals: Vitals;
  private comorbidities: string[];
  private cprActive = false;
  private hasIv = false;
  private hasIo = false;
  private finished = false;
  private tickHandlers: Array<(snap: GameSnapshot) => void> = [];

  constructor(caseDef: CaseDefinition) {
    this.caseDef = caseDef;
    const stage0 = caseDef.stages[0];
    this.vitals = { ...stage0.vitals };
    this.comorbidities = [...caseDef.patient.comorbidities];
    this.enterStage(0, true);
  }

  onChange(handler: (snap: GameSnapshot) => void): void {
    this.tickHandlers.push(handler);
  }

  private emit(): void {
    const snap = this.snapshot();
    for (const h of this.tickHandlers) h(snap);
  }

  private log(
    kind: EvolutionEntry['kind'],
    text: string,
    timestampSec = this.elapsedSec,
  ): void {
    this.evolution.push({ id: eid(), timestampSec, kind, text });
  }

  private enterStage(index: number, isStart: boolean): void {
    this.stageIndex = index;
    const stage = this.caseDef.stages[index];
    this.pending = stage.expected.map((e) => ({ ...e }));
    this.vitals = { ...stage.vitals };
    if (stage.newComorbidities?.length) {
      for (const c of stage.newComorbidities) {
        if (!this.comorbidities.includes(c)) this.comorbidities.push(c);
      }
    }
    this.log('narrative', stage.narrative);
    if (!isStart) {
      this.log(
        'state',
        `Nueva etapa: ritmo ${stage.rhythm}. FC ${stage.vitals.hr ?? '—'}, PA ${formatBp(stage.vitals)}, SpO₂ ${stage.vitals.spo2 ?? '—'}%`,
      );
    }
  }

  get currentStage() {
    return this.caseDef.stages[this.stageIndex];
  }

  tick(deltaSec = 1): void {
    if (this.finished) return;
    this.elapsedSec += deltaSec;
    if (this.elapsedSec >= this.caseDef.timeLimitSec) {
      this.finish('Tiempo agotado');
      return;
    }
    const stageLimit = this.currentStage.timeLimitSec;
    if (stageLimit && stageLimit > 0) {
      // tiempo de etapa contado desde el log de narrativa de esta etapa — simplificado: global ok para MVP
    }
    this.emit();
  }

  applyDrug(drugId: string, doseId: string, route: RouteId): void {
    if (this.finished) return;
    if (!this.hasIv && !this.hasIo && (route === 'iv' || route === 'io')) {
      // Permitir si la vía coincide con acceso ya pedido en la misma acción educativa
      if (route === 'iv' && !this.hasIv) {
        this.log('system', 'Advertencia: no hay acceso IV establecido (se registra igual).');
      }
      if (route === 'io' && !this.hasIo) {
        this.log('system', 'Advertencia: no hay acceso IO establecido (se registra igual).');
      }
    }

    const resolved = resolveDose(drugId, doseId, this.caseDef.patient.weightKg, route);
    const action: PlayerAction = {
      kind: 'drug',
      actionId: drugId,
      route,
      doseId,
      effectiveAmount: resolved.effectiveAmount,
      effectiveUnit: resolved.displayUnit,
      timestampSec: this.elapsedSec,
      stageId: this.currentStage.id,
    };

    const drugName = DRUG_BY_ID[drugId]?.name ?? drugId;
    const routeLabel = ROUTE_LABELS[route] ?? route.toUpperCase();
    this.log(
      'action',
      `Fármaco: ${drugName} — ${resolved.label} → ${resolved.effectiveAmount} ${resolved.displayUnit} por vía ${routeLabel}` +
        (resolved.weightBased ? ` (peso ${resolved.weightKg} kg)` : ''),
    );

    this.applyScoredAction(action);
  }

  applyManeuver(maneuverId: ManeuverId, energyJ?: number): void {
    if (this.finished) return;

    if (maneuverId === 'access_iv') this.hasIv = true;
    if (maneuverId === 'access_io') this.hasIo = true;
    if (maneuverId === 'cpr_start') this.cprActive = true;
    if (maneuverId === 'cpr_stop') this.cprActive = false;

    const action: PlayerAction = {
      kind: 'maneuver',
      actionId: maneuverId,
      energyJ,
      timestampSec: this.elapsedSec,
      stageId: this.currentStage.id,
    };

    const maneName = MANEUVER_BY_ID[maneuverId]?.name ?? maneuverId;
    const energyTxt = energyJ != null ? ` (${energyJ} J)` : '';
    this.log('action', `Maniobra: ${maneName}${energyTxt}`);
    this.applyScoredAction(action);

    // Efectos clínicos simplificados
    if (maneuverId === 'defibrillate' && (this.currentStage.rhythm === 'vf' || this.currentStage.rhythm === 'pvt')) {
      this.log('state', 'Descarga entregada. Continuar RCP 2 min y reevaluar.');
    }
    if (maneuverId === 'pace_transcutaneous') {
      this.vitals = {
        ...this.vitals,
        hr: Math.max(this.vitals.hr ?? 0, 70),
        sbp: Math.max(this.vitals.sbp ?? 0, 90),
        pulse: 'present',
      };
      this.log('state', 'Captura de marcapasos (simplificado): mejora de FC/PA.');
    }
  }

  private applyScoredAction(action: PlayerAction): void {
    const { result, remaining } = scorePlayerAction(action, this.pending, this.elapsedSec);
    this.pending = remaining;
    this.scoreEvents.push(result.event);
    this.log('score', `${result.event.reason} (${result.event.points >= 0 ? '+' : ''}${result.event.points})`);

    this.tryAdvance();
    this.emit();
  }

  private tryAdvance(): void {
    const stage = this.currentStage;

    if (stage.advanceOn && stage.advanceOn.length > 0) {
      const advanceCleared = stage.advanceOn.every(
        (id) => !this.pending.some((p) => p.actionId === id),
      );
      if (advanceCleared) {
        this.advanceStage();
      }
      return;
    }

    const required = stage.expected.filter((e) => e.required);
    if (required.length === 0) return;

    const allRequiredDone = required.every(
      (e) => !this.pending.some((p) => p.actionId === e.actionId && p.required),
    );
    if (allRequiredDone) {
      this.advanceStage();
    }
  }

  /** Avanza etapas narrativas sin acciones (p. ej. cierre del caso). */
  continueNarrative(): void {
    if (this.finished) return;
    if (this.currentStage.expected.length === 0) {
      this.advanceStage();
      this.emit();
    }
  }

  private advanceStage(): void {
    // Penalizar omitidos no requeridos? Solo required al cerrar etapa
    const missed = scoreMissedActions(this.pending, this.elapsedSec);
    for (const m of missed) {
      this.scoreEvents.push(m);
      this.log('score', `${m.reason} (${m.points})`);
    }

    const next = this.stageIndex + 1;
    if (next >= this.caseDef.stages.length) {
      this.finish('Caso completado');
      return;
    }
    this.enterStage(next, false);
  }

  finish(reason: string): void {
    if (this.finished) return;
    const missed = scoreMissedActions(this.pending, this.elapsedSec);
    for (const m of missed) {
      this.scoreEvents.push(m);
      this.log('score', `${m.reason} (${m.points})`);
    }
    this.finished = true;
    this.log('system', `Fin del caso: ${reason}. Puntaje final: ${sumScore(this.scoreEvents)}`);
    this.emit();
  }

  snapshot(): GameSnapshot {
    return {
      caseId: this.caseDef.id,
      levelId: this.caseDef.levelId,
      stageIndex: this.stageIndex,
      elapsedSec: this.elapsedSec,
      score: sumScore(this.scoreEvents),
      vitals: { ...this.vitals },
      rhythm: this.currentStage.rhythm,
      comorbidities: [...this.comorbidities],
      cprActive: this.cprActive,
      hasIv: this.hasIv,
      hasIo: this.hasIo,
      finished: this.finished,
      evolution: [...this.evolution],
      scoreEvents: [...this.scoreEvents],
    };
  }

  /** Expuesto para tests */
  getPending(): ExpectedAction[] {
    return [...this.pending];
  }
}

function formatBp(v: Vitals): string {
  if (v.sbp == null) return '—';
  if (v.dbp == null) return `${v.sbp}`;
  return `${v.sbp}/${v.dbp}`;
}

export { actionKey };
