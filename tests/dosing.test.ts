import { describe, expect, it } from 'vitest';
import { dosesMatch, isRouteAllowedForDose, resolveDose } from '../src/engine/dosing';

describe('resolveDose', () => {
  it('aplica mg/kg con techo para lidocaína en paciente obeso', () => {
    const resolved = resolveDose('lidocaine', 'lido_1mgkg', 130, 'iv');
    // 1 mg/kg * 130 = 130, techo 100
    expect(resolved.effectiveAmount).toBe(100);
    expect(resolved.displayUnit).toBe('mg');
    expect(resolved.weightBased).toBe(true);
  });

  it('calcula lidocaína sin alcanzar techo en peso normal', () => {
    const resolved = resolveDose('lidocaine', 'lido_1mgkg', 70, 'iv');
    expect(resolved.effectiveAmount).toBe(70);
  });

  it('calcula dopamina en mcg/min según peso', () => {
    const resolved = resolveDose('dopamine', 'dopamine_5_20', 80, 'iv');
    // 10 mcg/kg/min * 80 = 800 mcg/min
    expect(resolved.effectiveAmount).toBe(800);
    expect(resolved.displayUnit).toBe('mcg/min');
  });

  it('deja dosis fijas sin multiplicar por peso', () => {
    const resolved = resolveDose('epinephrine', 'epi_1mg_arrest', 130, 'io');
    expect(resolved.effectiveAmount).toBe(1);
    expect(resolved.displayUnit).toBe('mg');
    expect(resolved.weightBased).toBe(false);
  });

  it('calcula bicarbonato 1 mEq/kg', () => {
    const resolved = resolveDose('sodium_bicarbonate', 'bicarb_1meqkg', 62, 'iv');
    expect(resolved.effectiveAmount).toBe(62);
  });

  it('rechaza vía no permitida', () => {
    expect(() => resolveDose('adenosine', 'adeno_6', 80, 'im')).toThrow(/no válida/);
  });
});

describe('isRouteAllowedForDose / dosesMatch', () => {
  it('valida rutas de atropina', () => {
    expect(isRouteAllowedForDose('atropine', 'atropine_1mg', 'iv')).toBe(true);
    expect(isRouteAllowedForDose('atropine', 'atropine_1mg', 'oral')).toBe(false);
  });

  it('compara dosis con tolerancia', () => {
    expect(dosesMatch(100, 100)).toBe(true);
    expect(dosesMatch(100, 104)).toBe(true);
    expect(dosesMatch(100, 120)).toBe(false);
  });
});
