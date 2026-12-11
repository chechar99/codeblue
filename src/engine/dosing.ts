/**
 * Cálculo de dosis efectivas según peso y validación vía/dosis.
 */

import { DRUG_BY_ID } from '../data/drugs';
import type { DoseOption, RouteId } from '../types';

export interface ResolvedDose {
  drugId: string;
  doseId: string;
  label: string;
  /** Cantidad administrada tras aplicar peso y techo */
  effectiveAmount: number;
  displayUnit: string;
  weightBased: boolean;
  weightKg: number;
  route: RouteId;
}

export function findDose(drugId: string, doseId: string): DoseOption | undefined {
  return DRUG_BY_ID[drugId]?.doses.find((d) => d.id === doseId);
}

/**
 * Resuelve la cantidad a administrar.
 * - Si weightBased: amount * weightKg, con maxAmount opcional.
 * - Unidades mcg/kg/min se muestran como mcg/min efectivos.
 */
export function resolveDose(
  drugId: string,
  doseId: string,
  weightKg: number,
  route: RouteId,
): ResolvedDose {
  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    throw new Error('Peso del paciente inválido');
  }
  const drug = DRUG_BY_ID[drugId];
  if (!drug) throw new Error(`Fármaco desconocido: ${drugId}`);
  const dose = drug.doses.find((d) => d.id === doseId);
  if (!dose) throw new Error(`Dosis desconocida: ${doseId}`);
  if (!dose.routes.includes(route)) {
    throw new Error(`Vía ${route} no válida para ${dose.label}`);
  }

  let effectiveAmount = dose.amount;
  let displayUnit: string = dose.unit;

  if (dose.weightBased) {
    if (dose.unit === 'mcg/kg/min') {
      effectiveAmount = dose.amount * weightKg;
      displayUnit = 'mcg/min';
    } else if (dose.unit === 'mg/kg') {
      effectiveAmount = dose.amount * weightKg;
      displayUnit = 'mg';
      if (dose.maxAmount != null) {
        effectiveAmount = Math.min(effectiveAmount, dose.maxAmount);
      }
    } else {
      effectiveAmount = dose.amount * weightKg;
      if (dose.maxAmount != null) {
        effectiveAmount = Math.min(effectiveAmount, dose.maxAmount);
      }
    }
  }

  // Redondeo clínico educativo a 1 decimal
  effectiveAmount = Math.round(effectiveAmount * 10) / 10;

  return {
    drugId,
    doseId,
    label: dose.label,
    effectiveAmount,
    displayUnit,
    weightBased: dose.weightBased,
    weightKg,
    route,
  };
}

export function isRouteAllowedForDose(
  drugId: string,
  doseId: string,
  route: RouteId,
): boolean {
  const dose = findDose(drugId, doseId);
  return Boolean(dose?.routes.includes(route));
}

/** Compara dosis efectiva esperada vs administrada con tolerancia relativa */
export function dosesMatch(
  expected: number,
  actual: number,
  toleranceRatio = 0.05,
): boolean {
  if (expected === 0) return actual === 0;
  return Math.abs(expected - actual) / Math.abs(expected) <= toleranceRatio;
}
