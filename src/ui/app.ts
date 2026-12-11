import { CASE_BY_ID, CASES } from '../data/cases';
import { LEVELS, LEVEL_BY_ID } from '../data/levels';
import { CaseEngine } from '../engine/caseEngine';
import { renderPatientSvg } from '../assets/svg/patientAvatar';
import { renderActionBar } from './actionBar';
import { renderEvolutionSheet } from './evolutionSheet';
import { renderMonitor } from './monitor';
import type { CaseDefinition, GameSnapshot, LevelDefinition } from '../types';

export class App {
  private root: HTMLElement;
  private engine: CaseEngine | null = null;
  private level: LevelDefinition | null = null;
  private caseDef: CaseDefinition | null = null;
  private timerId: number | null = null;
  private evolutionOpen = false;
  private lastSnap: GameSnapshot | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
  }

  start(): void {
    this.renderMenu();
  }

  private clearTimer(): void {
    if (this.timerId != null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private renderMenu(): void {
    this.clearTimer();
    this.root.innerHTML = `
      <div class="shell menu-shell">
        <header class="hero">
          <p class="eyebrow">Simulador educativo</p>
          <h1>CodeBlue</h1>
          <p class="tagline">Entrená algoritmos ACLS estilo AHA — con peso, dosis, timer y hoja de evolución.</p>
          <p class="disclaimer-inline">No es consejo clínico. Uso solo educativo.</p>
        </header>
        <section class="levels">
          ${LEVELS.map(
            (l) => `
            <article class="level-card">
              <h2>${escapeHtml(l.title)}</h2>
              <p>${escapeHtml(l.description)}</p>
              <p class="level-meta">${l.availableDrugIds.length} fármacos en barra · ${l.caseIds.length} casos</p>
              <ul class="case-list">
                ${l.caseIds
                  .map((id) => {
                    const c = CASE_BY_ID[id];
                    return `<li><button type="button" data-start-case="${id}" data-level="${l.id}">${escapeHtml(c?.title ?? id)}</button></li>`;
                  })
                  .join('')}
              </ul>
            </article>`,
          ).join('')}
        </section>
        <footer class="menu-footer">
          <p>${CASES.length} casos · ritmos: bradicardia, taquicardia, asistolia, FV, PEA</p>
        </footer>
      </div>
    `;

    this.root.querySelectorAll<HTMLButtonElement>('[data-start-case]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const caseId = btn.dataset.startCase!;
        const levelId = btn.dataset.level!;
        this.startCase(caseId, levelId);
      });
    });
  }

  private startCase(caseId: string, levelId: string): void {
    const caseDef = CASE_BY_ID[caseId];
    const level = LEVEL_BY_ID[levelId];
    if (!caseDef || !level) return;

    this.caseDef = caseDef;
    this.level = level;
    this.engine = new CaseEngine(caseDef);
    this.evolutionOpen = false;

    this.engine.onChange((snap) => {
      this.lastSnap = snap;
      if (snap.finished) {
        this.clearTimer();
        this.renderResult(snap);
      } else {
        this.paintPlay(snap);
      }
    });

    this.clearTimer();
    this.timerId = window.setInterval(() => this.engine?.tick(1), 1000);
    this.paintPlay(this.engine.snapshot());
  }

  private paintPlay(snap: GameSnapshot): void {
    if (!this.engine || !this.level || !this.caseDef) return;
    const patient = this.caseDef.patient;
    const remaining = Math.max(0, this.caseDef.timeLimitSec - snap.elapsedSec);
    const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
    const ss = String(remaining % 60).padStart(2, '0');
    const stage = this.caseDef.stages[snap.stageIndex];
    const needsContinue = stage.expected.length === 0 && !snap.finished;

    this.root.innerHTML = `
      <div class="shell play-shell">
        <div class="top-bar">
          <button type="button" class="btn-text" data-action="back-menu">← Menú</button>
          <div class="case-title">${escapeHtml(this.caseDef.title)} · ${escapeHtml(this.level.title)}</div>
          <div class="score-timer">
            <span class="score">Puntos: <strong>${snap.score}</strong></span>
            <span class="timer ${remaining <= 30 ? 'urgent' : ''}">⏱ ${mm}:${ss}</span>
            <button type="button" class="btn-secondary" data-action="toggle-evolution">Evolución</button>
          </div>
        </div>

        <section class="zone zone-top" id="monitor-zone"></section>

        <section class="zone zone-center">
          <div class="patient-pane">
            <div class="patient-svg" id="patient-svg">${renderPatientSvg(patient, snap.cprActive)}</div>
            <div class="case-summary">
              <h2>${escapeHtml(patient.name)}</h2>
              <p>${patient.age} años · ${patient.sex === 'F' ? 'Mujer' : 'Hombre'} · <strong>${patient.weightKg} kg</strong></p>
              <p class="status-line">${escapeHtml(stage.narrative)}</p>
              <div class="chips">
                <span class="chip">Antecedentes: ${patient.history.join(', ') || '—'}</span>
                <span class="chip">Comorbilidades: ${snap.comorbidities.join(', ') || '—'}</span>
                <span class="chip">Acceso: ${snap.hasIv ? 'IV' : ''}${snap.hasIv && snap.hasIo ? ' + ' : ''}${snap.hasIo ? 'IO' : ''}${!snap.hasIv && !snap.hasIo ? 'ninguno' : ''}</span>
              </div>
              ${needsContinue ? '<button type="button" class="btn-primary" data-action="continue-stage">Continuar</button>' : ''}
            </div>
          </div>
        </section>

        <section class="zone zone-bottom" id="action-zone"></section>
        <div id="evolution-zone"></div>
      </div>
    `;

    renderMonitor(
      this.root.querySelector('#monitor-zone')!,
      snap.rhythm,
      snap.vitals,
      snap.cprActive,
    );

    renderActionBar(
      this.root.querySelector('#action-zone')!,
      this.level,
      {
        onDrug: (drugId, doseId, route) => this.engine?.applyDrug(drugId, doseId, route),
        onManeuver: (id, j) => this.engine?.applyManeuver(id, j),
      },
      snap.finished,
    );

    renderEvolutionSheet(
      this.root.querySelector('#evolution-zone')!,
      snap.evolution,
      this.evolutionOpen,
    );

    this.bindPlayChrome();
  }

  private bindPlayChrome(): void {
    this.root.querySelector('[data-action="back-menu"]')?.addEventListener('click', () => {
      this.engine?.finish('Abandonado');
      this.renderMenu();
    });
    this.root.querySelector('[data-action="toggle-evolution"]')?.addEventListener('click', () => {
      this.evolutionOpen = !this.evolutionOpen;
      if (this.lastSnap) this.paintPlay(this.lastSnap);
    });
    this.root.querySelector('#evolution-zone [data-action="toggle-evolution"]')?.addEventListener('click', () => {
      this.evolutionOpen = false;
      if (this.lastSnap) this.paintPlay(this.lastSnap);
    });
    this.root.querySelector('[data-action="continue-stage"]')?.addEventListener('click', () => {
      this.engine?.continueNarrative();
    });
  }

  private renderResult(snap: GameSnapshot): void {
    const caseDef = this.caseDef!;
    this.root.innerHTML = `
      <div class="shell result-shell">
        <h1>Caso finalizado</h1>
        <p class="result-title">${escapeHtml(caseDef.title)}</p>
        <p class="result-score">Puntaje: <strong>${snap.score}</strong></p>
        <p>Tiempo usado: ${formatSec(snap.elapsedSec)} / ${formatSec(caseDef.timeLimitSec)}</p>
        <h2>Objetivos de aprendizaje</h2>
        <ul>${caseDef.learningGoals.map((g) => `<li>${escapeHtml(g)}</li>`).join('')}</ul>
        <h2>Hoja de evolución</h2>
        <ol class="evolution-list result-evo">
          ${snap.evolution
            .map((e) => {
              const t = formatSec(e.timestampSec);
              return `<li class="evo-item evo-${e.kind}"><time>${t}</time><span>${escapeHtml(e.text)}</span></li>`;
            })
            .join('')}
        </ol>
        <div class="result-actions">
          <button type="button" class="btn-primary" data-action="retry">Reintentar</button>
          <button type="button" class="btn-secondary" data-action="menu">Volver al menú</button>
        </div>
        <p class="disclaimer-inline">Simulador educativo — no sustituye formación ni protocolos institucionales.</p>
      </div>
    `;

    this.root.querySelector('[data-action="retry"]')?.addEventListener('click', () => {
      this.startCase(caseDef.id, caseDef.levelId);
    });
    this.root.querySelector('[data-action="menu"]')?.addEventListener('click', () => this.renderMenu());
  }
}

function formatSec(sec: number): string {
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
