# Fármacos y dosis (referencia educativa)

Este documento acompaña `src/data/drugs.ts`. **No es consejo clínico** ni sustituye las guías oficiales ni los protocolos locales.

## Base

- American Heart Association (AHA) *Guidelines for CPR and Emergency Cardiovascular Care* (2020) y algoritmos ACLS de adulto.
- Énfasis MVP: bradicardia, taquicardia (estable/inestable), asistolia, FV/TVSP, PEA.

## Notas por fármaco

| Fármaco | Uso ACLS (educativo) | Dosis típica MVP | Vías |
|--------|----------------------|------------------|------|
| Atropina | Bradicardia sintomática | 1 mg IV/IO c/3–5 min, máx 3 mg | IV, IO (ET no preferido) |
| Adrenalina | Parada; bradi (infusión) | 1 mg IV/IO c/3–5 min; 2–10 mcg/min | IV, IO |
| Amiodarona | FV/TVSP; taqui con pulso | 300 mg luego 150 mg; 150 mg/10 min | IV, IO |
| Lidocaína | Alternativa antiarrítmica | 1–1,5 mg/kg (techo educativo 100 mg) | IV, IO |
| Adenosina | SVT estable QRS estrecho | 6 mg luego 12 mg IV rápido | IV |
| Magnesio | Torsades / hipoMg | 1–2 g IV | IV, IO |
| Dopamina | Bradi / hipotensión | 5–20 mcg/kg/min | IV |
| Bicarbonato | No rutinario; hiperK, etc. | 1 mEq/kg | IV, IO |

## Peso y obesidad

Las dosis marcadas `weightBased` en el catálogo se multiplican por el peso del paciente del caso. En obesidad mórbida el MVP aplica techos donde están definidos (p. ej. lidocaína) para reflejar que el cálculo mg/kg no es ilimitado en la práctica educativa.
