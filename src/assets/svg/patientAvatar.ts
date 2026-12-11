/**
 * Avatares SVG por hábito corporal (mejorables luego en esta carpeta).
 */

import type { BodyHabitus, Patient } from '../../types';

function bodyWidth(habitus: BodyHabitus): number {
  switch (habitus) {
    case 'slim':
      return 36;
    case 'average':
      return 46;
    case 'obese':
      return 62;
    case 'morbid_obese':
      return 78;
  }
}

export function renderPatientSvg(patient: Patient, cprActive: boolean): string {
  const w = bodyWidth(patient.bodyHabitus);
  const cx = 80;
  const skin = patient.sex === 'F' ? '#e8b89a' : '#d4a574';
  const gown = '#4a7c8c';
  const shake = cprActive ? 'class="cpr-shake"' : '';

  return `
<svg viewBox="0 0 160 200" xmlns="http://www.w3.org/2000/svg" aria-label="Paciente ${patient.name}">
  <defs>
    <linearGradient id="bed" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2a3f4a"/>
      <stop offset="100%" stop-color="#1a2830"/>
    </linearGradient>
  </defs>
  <rect x="10" y="150" width="140" height="40" rx="6" fill="url(#bed)"/>
  <g ${shake} transform="translate(0,0)">
    <!-- torso -->
    <ellipse cx="${cx}" cy="110" rx="${w / 2}" ry="42" fill="${gown}"/>
    <!-- head -->
    <circle cx="${cx}" cy="48" r="22" fill="${skin}"/>
    <!-- eyes -->
    <circle cx="${cx - 8}" cy="46" r="2.5" fill="#1a1a1a"/>
    <circle cx="${cx + 8}" cy="46" r="2.5" fill="#1a1a1a"/>
    <!-- mouth -->
    <path d="M${cx - 6},56 Q${cx},58 ${cx + 6},56" stroke="#8b5a4a" stroke-width="1.5" fill="none"/>
    <!-- arms -->
    <rect x="${cx - w / 2 - 14}" y="85" width="14" height="40" rx="6" fill="${skin}"/>
    <rect x="${cx + w / 2}" y="85" width="14" height="40" rx="6" fill="${skin}"/>
    <!-- legs -->
    <rect x="${cx - 18}" y="145" width="14" height="28" rx="4" fill="#3d5a66"/>
    <rect x="${cx + 4}" y="145" width="14" height="28" rx="4" fill="#3d5a66"/>
  </g>
  <text x="80" y="195" text-anchor="middle" fill="#9bb8c4" font-size="9" font-family="Outfit, sans-serif">
    ${patient.bodyHabitus.replace('_', ' ')} · ${patient.weightKg} kg
  </text>
</svg>`.trim();
}
