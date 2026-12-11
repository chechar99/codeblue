/**
 * Motor de puntuación ACLS (MVP).
 * Puntos por acción correcta; penalizaciones por fármaco/dosis/vía/tiempo/omisión.
 */

import type {
  ExpectedAction,
  PlayerAction,
  RouteId,
  ScoreEvent,
  ScoreEventType,
} from '../types';

export const SCORE_POINTS: Record<ScoreEventType, number> = {
  correct: 10,
  bonus: 5,
  wrong_drug: -8,
  wrong_dose: -6,
  wrong_route: -6,
  wrong_timing: -4,
  wrong_maneuver: -5,
  missed: -10,
};

export interface MatchResult {
  matched: ExpectedAction | null;
  event: ScoreEvent;
}

function baseEvent(
  type: ScoreEventType,
  reason: string,
  timestampSec: number,
  overridePoints?: number,
): ScoreEvent {
  return {
    type,
    points: overridePoints ?? SCORE_POINTS[type],
    reason,
    timestampSec,
  };
}

export function actionKey(action: PlayerAction): string {
  if (action.kind === 'drug') return `drug:${action.actionId}`;
  return `maneuver:${action.actionId}`;
}

export function expectedMatchesAction(
  expected: ExpectedAction,
  action: PlayerAction,
): { ok: boolean; problem?: ScoreEventType } {
  const key = actionKey(action);
  if (expected.actionId !== key) {
    return { ok: false, problem: action.kind === 'drug' ? 'wrong_drug' : 'wrong_maneuver' };
  }

  if (action.kind === 'drug') {
    if (expected.routes && action.route && !expected.routes.includes(action.route)) {
      return { ok: false, problem: 'wrong_route' };
    }
    if (expected.doseIds && action.doseId && !expected.doseIds.includes(action.doseId)) {
      return { ok: false, problem: 'wrong_dose' };
    }
  }

  if (expected.windowSec) {
    const [from, to] = expected.windowSec;
    if (action.timestampSec < from || action.timestampSec > to) {
      return { ok: false, problem: 'wrong_timing' };
    }
  }

  return { ok: true };
}

/**
 * Evalúa una acción del jugador contra las expectativas pendientes de la etapa.
 * Consume la primera expectativa compatible (por actionId).
 */
export function scorePlayerAction(
  action: PlayerAction,
  pending: ExpectedAction[],
  timestampSec: number,
): { result: MatchResult; remaining: ExpectedAction[] } {
  const key = actionKey(action);
  const candidates = pending.filter((e) => e.actionId === key);

  if (candidates.length === 0) {
    // ¿Hay alguna expectativa de fármaco distinto?
    const anyDrugExpected = pending.some((e) => e.actionId.startsWith('drug:'));
    const type: ScoreEventType =
      action.kind === 'drug'
        ? anyDrugExpected
          ? 'wrong_drug'
          : 'wrong_drug'
        : 'wrong_maneuver';

    return {
      result: {
        matched: null,
        event: baseEvent(
          type,
          action.kind === 'drug'
            ? `Acción incorrecta o fuera de secuencia: ${action.actionId}`
            : `Maniobra no indicada ahora: ${action.actionId}`,
          timestampSec,
        ),
      },
      remaining: pending,
    };
  }

  // Elegir el mejor match (ok > wrong_route/dose/timing)
  let best: { expected: ExpectedAction; match: ReturnType<typeof expectedMatchesAction> } | null =
    null;

  for (const expected of candidates) {
    const match = expectedMatchesAction(expected, action);
    if (match.ok) {
      best = { expected, match };
      break;
    }
    if (!best) best = { expected, match };
  }

  if (!best) {
    return {
      result: {
        matched: null,
        event: baseEvent('wrong_maneuver', 'Sin coincidencia', timestampSec),
      },
      remaining: pending,
    };
  }

  if (best.match.ok) {
    const remaining = pending.filter((e) => e !== best!.expected);
    return {
      result: {
        matched: best.expected,
        event: baseEvent(
          'correct',
          `Correcto: ${best.expected.label}`,
          timestampSec,
          best.expected.points,
        ),
      },
      remaining,
    };
  }

  const problem = best.match.problem ?? 'wrong_maneuver';
  // Consumir la expectativa solo si era el mismo actionId con error de detalle
  // (dosis/vía/tiempo): el jugador "gastó" el intento sobre ese paso.
  const remaining =
    problem === 'wrong_dose' || problem === 'wrong_route' || problem === 'wrong_timing'
      ? pending.filter((e) => e !== best!.expected)
      : pending;

  const reasonMap: Record<string, string> = {
    wrong_dose: `Dosis incorrecta para ${best.expected.label}`,
    wrong_route: `Vía incorrecta para ${best.expected.label}`,
    wrong_timing: `Momento inadecuado para ${best.expected.label}`,
    wrong_drug: `Fármaco incorrecto`,
    wrong_maneuver: `Maniobra incorrecta`,
  };

  return {
    result: {
      matched: null,
      event: baseEvent(problem, reasonMap[problem] ?? problem, timestampSec),
    },
    remaining,
  };
}

export function scoreMissedActions(
  pending: ExpectedAction[],
  timestampSec: number,
): ScoreEvent[] {
  return pending
    .filter((e) => e.required)
    .map((e) =>
      baseEvent('missed', `Paso omitido: ${e.label}`, timestampSec, e.points > 0 ? -e.points : SCORE_POINTS.missed),
    );
}

export function sumScore(events: ScoreEvent[]): number {
  return events.reduce((acc, e) => acc + e.points, 0);
}

export function isRouteCorrect(expected: RouteId[] | undefined, route: RouteId | undefined): boolean {
  if (!expected || expected.length === 0) return true;
  if (!route) return false;
  return expected.includes(route);
}
