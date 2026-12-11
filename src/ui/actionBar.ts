import { DRUG_BY_ID, ROUTE_LABELS } from '../data/drugs';
import { MANEUVER_BY_ID } from '../data/maneuvers';
import type { LevelDefinition, ManeuverId, RouteId } from '../types';

export interface ActionBarHandlers {
  onDrug: (drugId: string, doseId: string, route: RouteId) => void;
  onManeuver: (maneuverId: ManeuverId, energyJ?: number) => void;
}

export function renderActionBar(
  container: HTMLElement,
  level: LevelDefinition,
  handlers: ActionBarHandlers,
  disabled: boolean,
): void {
  const drugs = level.availableDrugIds
    .map((id) => DRUG_BY_ID[id])
    .filter(Boolean);

  const maneuvers = level.availableManeuverIds
    .map((id) => MANEUVER_BY_ID[id])
    .filter(Boolean);

  container.innerHTML = `
    <div class="action-bar ${disabled ? 'disabled' : ''}">
      <div class="action-section">
        <h3>Maniobras</h3>
        <div class="action-grid">
          ${maneuvers
            .map(
              (m) => `
            <button type="button" class="action-btn maneuver" data-maneuver="${m.id}" title="${escapeAttr(m.ahaNote)}" ${disabled ? 'disabled' : ''}>
              ${escapeHtml(m.name)}
            </button>`,
            )
            .join('')}
        </div>
      </div>
      <div class="action-section">
        <h3>Fármacos <span class="hint">(${drugs.length} disponibles en este nivel)</span></h3>
        <div class="action-grid drugs">
          ${drugs
            .map(
              (d) => `
            <button type="button" class="action-btn drug" data-drug="${d.id}" title="${escapeAttr(d.ahaNote)}" ${disabled ? 'disabled' : ''}>
              ${escapeHtml(d.name)}
            </button>`,
            )
            .join('')}
        </div>
      </div>
      <div id="action-modal" class="action-modal hidden" role="dialog"></div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-maneuver]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.maneuver as ManeuverId;
      const def = MANEUVER_BY_ID[id];
      if (def?.energiesJ?.length) {
        openEnergyModal(container, def.name, def.energiesJ, (j) => handlers.onManeuver(id, j));
      } else {
        handlers.onManeuver(id);
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-drug]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const drugId = btn.dataset.drug!;
      openDrugModal(container, drugId, handlers.onDrug);
    });
  });
}

function openEnergyModal(
  root: HTMLElement,
  title: string,
  energies: number[],
  onPick: (j: number) => void,
): void {
  const modal = root.querySelector('#action-modal')!;
  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="modal-card">
      <h4>${escapeHtml(title)} — energía</h4>
      <div class="modal-options">
        ${energies.map((j) => `<button type="button" data-j="${j}">${j} J</button>`).join('')}
      </div>
      <button type="button" class="modal-cancel">Cancelar</button>
    </div>
  `;
  modal.querySelectorAll<HTMLButtonElement>('[data-j]').forEach((b) => {
    b.addEventListener('click', () => {
      onPick(Number(b.dataset.j));
      modal.classList.add('hidden');
    });
  });
  modal.querySelector('.modal-cancel')!.addEventListener('click', () => modal.classList.add('hidden'));
}

function openDrugModal(
  root: HTMLElement,
  drugId: string,
  onDrug: (drugId: string, doseId: string, route: RouteId) => void,
): void {
  const drug = DRUG_BY_ID[drugId];
  if (!drug) return;
  const modal = root.querySelector('#action-modal')!;
  modal.classList.remove('hidden');

  const allRoutes = [...new Set(drug.doses.flatMap((d) => d.routes))];

  modal.innerHTML = `
    <div class="modal-card">
      <h4>${escapeHtml(drug.name)}</h4>
      <p class="modal-note">${escapeHtml(drug.ahaNote)}</p>
      <label>Dosis
        <select id="dose-select">
          ${drug.doses.map((d) => `<option value="${d.id}">${escapeHtml(d.label)}</option>`).join('')}
        </select>
      </label>
      <label>Vía
        <select id="route-select">
          ${allRoutes.map((r) => `<option value="${r}">${ROUTE_LABELS[r] ?? r}</option>`).join('')}
        </select>
      </label>
      <div class="modal-actions">
        <button type="button" class="modal-confirm">Administrar</button>
        <button type="button" class="modal-cancel">Cancelar</button>
      </div>
    </div>
  `;

  const doseSelect = modal.querySelector<HTMLSelectElement>('#dose-select')!;
  const routeSelect = modal.querySelector<HTMLSelectElement>('#route-select')!;

  const syncRoutes = () => {
    const dose = drug.doses.find((d) => d.id === doseSelect.value);
    if (!dose) return;
    routeSelect.innerHTML = dose.routes
      .map((r) => `<option value="${r}">${ROUTE_LABELS[r] ?? r}</option>`)
      .join('');
  };
  doseSelect.addEventListener('change', syncRoutes);
  syncRoutes();

  modal.querySelector('.modal-confirm')!.addEventListener('click', () => {
    onDrug(drugId, doseSelect.value, routeSelect.value as RouteId);
    modal.classList.add('hidden');
  });
  modal.querySelector('.modal-cancel')!.addEventListener('click', () => modal.classList.add('hidden'));
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttr(s: string): string {
  return escapeHtml(s).replace(/"/g, '&quot;');
}
