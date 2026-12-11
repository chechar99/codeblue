import type { ManeuverId } from '../types';

export interface ManeuverDefinition {
  id: ManeuverId;
  name: string;
  ahaNote: string;
  /** Energías sugeridas si aplica */
  energiesJ?: number[];
}

export const MANEUVERS: ManeuverDefinition[] = [
  {
    id: 'monitor_attach',
    name: 'Colocar monitor / DEA',
    ahaNote: 'Evaluación primaria: monitorizar ritmo lo antes posible.',
  },
  {
    id: 'check_pulse',
    name: 'Chequear pulso',
    ahaNote: 'Máx. 10 s. Si dudoso en parada, iniciar RCP.',
  },
  {
    id: 'check_rhythm',
    name: 'Analizar ritmo',
    ahaNote: 'Pausas mínimas de RCP para ver el ritmo.',
  },
  {
    id: 'cpr_start',
    name: 'Iniciar RCP',
    ahaNote: 'Compresiones de alta calidad 100–120/min, profundidad adecuada, recoil completo.',
  },
  {
    id: 'cpr_stop',
    name: 'Detener RCP',
    ahaNote: 'Solo para análisis de ritmo, descarga o ROSC claro.',
  },
  {
    id: 'defibrillate',
    name: 'Desfibrilación',
    ahaNote: 'FV/TVSP: descarga no sincronizada. Bifásico típ. 120–200 J según fabricante; MVP usa 200 J.',
    energiesJ: [120, 150, 200],
  },
  {
    id: 'cardioversion_sync',
    name: 'Cardioversión sincronizada',
    ahaNote:
      'Taquicardia inestable con pulso. Estrecho regular ~50–100 J; irregular ~120–200 J; ancho regular 100 J; MVP simplifica.',
    energiesJ: [50, 100, 150, 200],
  },
  {
    id: 'pace_transcutaneous',
    name: 'Marcapasos transcutáneo',
    ahaNote: 'Bradicardia sintomática si atropina ineficaz o de entrada si inestable grave.',
  },
  {
    id: 'airway_bvm',
    name: 'Vía aérea / BVM + O₂',
    ahaNote: 'Ventilación con bolsa-máscara; evitar hiperventilación.',
  },
  {
    id: 'airway_advanced',
    name: 'Vía aérea avanzada',
    ahaNote: 'IOT / dispositivo supraglótico cuando el equipo esté listo; no retrasar descarga/RCP.',
  },
  {
    id: 'access_iv',
    name: 'Acceso IV',
    ahaNote: 'Preferido para fármacos ACLS.',
  },
  {
    id: 'access_io',
    name: 'Acceso IO',
    ahaNote: 'Equivalente a IV si no hay acceso venoso.',
  },
  {
    id: 'oxygen',
    name: 'Oxígeno',
    ahaNote: 'Oxigenar; meta SpO₂ habitual 94–99% tras ROSC (educativo).',
  },
  {
    id: 'vagal_maneuvers',
    name: 'Maniobras vagales',
    ahaNote: 'Taquicardia de QRS estrecho estable (p. ej. SVT).',
  },
];

export const MANEUVER_BY_ID: Record<string, ManeuverDefinition> = Object.fromEntries(
  MANEUVERS.map((m) => [m.id, m]),
);
