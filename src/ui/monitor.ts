import { RHYTHM_LABELS, waveformPath } from '../assets/svg/ecgPaths';
import type { RhythmId, Vitals } from '../types';

export function renderMonitor(
  container: HTMLElement,
  rhythm: RhythmId,
  vitals: Vitals,
  cprActive: boolean,
): void {
  const path = waveformPath(rhythm);
  const hr = vitals.hr == null ? '—' : String(vitals.hr);
  const bp =
    vitals.sbp == null ? '—' : vitals.dbp == null ? `${vitals.sbp}` : `${vitals.sbp}/${vitals.dbp}`;
  const spo2 = vitals.spo2 == null ? '—' : `${vitals.spo2}%`;
  const pulse =
    vitals.pulse === 'absent' ? 'SIN PULSO' : vitals.pulse === 'weak' ? 'Débil' : 'Presente';

  container.innerHTML = `
    <div class="monitor-frame">
      <div class="monitor-header">
        <span class="monitor-brand">CodeBlue MONITOR</span>
        <span class="monitor-rhythm">${RHYTHM_LABELS[rhythm]}</span>
        ${cprActive ? '<span class="monitor-cpr">RCP ACTIVA</span>' : ''}
      </div>
      <svg class="ecg-svg" viewBox="0 0 600 80" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0 L0 0 0 20" fill="none" stroke="rgba(0,255,140,0.08)" stroke-width="1"/>
          </pattern>
        </defs>
        <rect width="600" height="80" fill="url(#grid)"/>
        <g class="ecg-scroll">
          <path d="${scalePath(path, 0)}" fill="none" stroke="#3dff9a" stroke-width="2" stroke-linejoin="round"/>
          <path d="${scalePath(path, 200)}" fill="none" stroke="#3dff9a" stroke-width="2" stroke-linejoin="round"/>
          <path d="${scalePath(path, 400)}" fill="none" stroke="#3dff9a" stroke-width="2" stroke-linejoin="round"/>
        </g>
      </svg>
      <div class="monitor-vitals">
        <div class="vital"><span class="vital-label">FC</span><span class="vital-value hr">${hr}</span></div>
        <div class="vital"><span class="vital-label">PA</span><span class="vital-value bp">${bp}</span></div>
        <div class="vital"><span class="vital-label">SpO₂</span><span class="vital-value spo2">${spo2}</span></div>
        <div class="vital"><span class="vital-label">Pulso</span><span class="vital-value">${pulse}</span></div>
      </div>
    </div>
  `;
}

/** Escala el path de 200×40 a 200×80 con offset X */
function scalePath(d: string, xOffset: number): string {
  return d.replace(
    /([ML])(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,
    (_m, cmd: string, x: string, y: string) => {
      const nx = Number(x) + xOffset;
      const ny = Number(y) * 2;
      return `${cmd}${nx},${ny}`;
    },
  );
}
