import type { EvolutionEntry } from '../types';

export function renderEvolutionSheet(
  container: HTMLElement,
  entries: EvolutionEntry[],
  open: boolean,
): void {
  const rows = [...entries]
    .reverse()
    .map((e) => {
      const mm = String(Math.floor(e.timestampSec / 60)).padStart(2, '0');
      const ss = String(e.timestampSec % 60).padStart(2, '0');
      return `<li class="evo-item evo-${e.kind}"><time>${mm}:${ss}</time><span>${escapeHtml(e.text)}</span></li>`;
    })
    .join('');

  container.innerHTML = `
    <aside class="evolution-sheet ${open ? 'open' : ''}" aria-label="Hoja de evolución">
      <header class="evolution-header">
        <h2>Hoja de evolución</h2>
        <button type="button" class="btn-icon" data-action="toggle-evolution" aria-label="Cerrar">✕</button>
      </header>
      <ol class="evolution-list">${rows || '<li class="evo-empty">Sin eventos aún</li>'}</ol>
    </aside>
  `;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
