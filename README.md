# CodeBlue

Simulador educativo de **ACLS** (algoritmos estilo AHA) en el navegador. Casos clínicos con monitor ECG animado (SVG), paciente con peso/hábito corporal, barra de acciones (fármacos, vías y maniobras), temporizador, puntuación y **hoja de evolución**.

> **Aviso:** CodeBlue es un **simulador educativo**. No es consejo médico, no sustituye formación certificada ni protocolos institucionales, y no debe usarse para tomar decisiones clínicas reales.

## Características (MVP)

- Niveles progresivos: a **mayor nivel, menos fármacos** en la barra de acciones.
- Ritmos: bradicardia, taquicardia (estrecha/ancha, estable/inestable), asistolia, FV y PEA.
- Dosis por vía (IV, IO, IM, SC, ET, oral, inhalada/nebulizada según el fármaco) en `src/data/drugs.ts`.
- Peso del paciente (incluye obesidad) afecta dosis `mg/kg` y `mcg/kg/min`.
- Timer por caso, scoring con penalizaciones, narrativa entre etapas, hoja de evolución.

## Requisitos

- Node.js 20+ (recomendado 22)
- npm

## Cómo correr en local

```bash
npm install
npm run dev
```

Abrí la URL que muestra Vite (por defecto `http://localhost:5173/codeblue/`).

Otros comandos:

```bash
npm test          # tests unitarios (dosis y scoring)
npm run build     # genera dist/ estático
npm run preview   # sirve el build
```

El `base` de Vite es `/codeblue/` para un *project site* de GitHub Pages.

## Cómo agregar un caso

1. Definí el caso en `src/data/cases.ts` (`CaseDefinition`: paciente, `timeLimitSec`, `stages` con `narrative`, `rhythm`, `vitals`, `expected`).
2. Agregá el `id` del caso a un nivel en `src/data/levels.ts` (`caseIds` y `availableDrugIds`).
3. Si necesitás un fármaco nuevo, agregalo en `src/data/drugs.ts` y documentalo en `docs/farmacos-aha.md`.
4. Las acciones esperadas usan ids `drug:<id>` o `maneuver:<id>` (ver `src/data/maneuvers.ts`).

## Estructura relevante

```
src/
  data/           # fármacos, maniobras, niveles, casos
  engine/         # dosing, scoring, caseEngine
  assets/svg/     # ECG paths, avatar (mejorables)
  ui/             # monitor, action bar, evolución, app
tests/            # vitest
.github/workflows/pages.yml  # deploy Pages solo manual
```

## GitHub Pages (listo, no habilitado)

El workflow `.github/workflows/pages.yml` **solo** tiene disparador `workflow_dispatch` (no publica en cada push).

Para habilitarlo vos (este repo **no** cambia la configuración por vos):

1. En el repositorio: **Settings → Pages**.
2. En *Build and deployment*, elegí **GitHub Actions** como fuente.
3. En la pestaña **Actions**, corré el workflow **Deploy GitHub Pages** (Run workflow).
4. La app quedará en `https://<usuario>.github.io/codeblue/`.

## Disclaimer

Material de entrenamiento simulado inspirado en algoritmos públicos de la AHA. Verificá siempre las guías vigentes y la normativa local. Los autores no se responsabilizan por el uso clínico de este software.
