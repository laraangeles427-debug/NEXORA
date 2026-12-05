# NEXORA · Especialización aplicada (niveles 16–20)

## Propósito

Los niveles 1–15 constituyen la formación progresiva inicial. Al aprobar el nivel 15, el estudiante puede continuar con cinco niveles de especialización aplicada (16–20) en cada una de las cinco áreas de NEXORA.

La ampliación incorpora 25 experiencias formativas adicionales y 200 preguntas evaluables nuevas (8 por nivel). El total del mapa pasa a 100 niveles: 20 por área.

## Estructura común

- **Nivel 16 · Diagnóstico profesional:** comprender el caso, reunir información y definir el problema.
- **Nivel 17 · Planificación especializada:** organizar procedimientos, recursos y entregables.
- **Nivel 18 · Análisis estratégico:** comparar alternativas, escenarios y consecuencias.
- **Nivel 19 · Control y validación:** revisar evidencia, riesgos, calidad y límites.
- **Nivel 20 · Proyecto integrador:** presentar una solución aplicada, documentada y revisable.

Cada aula mantiene la secuencia de NEXORA: clase explicada, práctica, reto aplicado y evaluación protegida en el servidor. El siguiente nivel se habilita al aprobar el anterior con al menos 70 %. La especialización se habilita después de completar la formación inicial y su examen integrador.

## Enfoque por área

| Área | Proyectos y laboratorios |
|---|---|
| Educación Financiera | Diagnóstico de un negocio, costos y precios, flujo de caja, escenarios y plan financiero |
| Contabilidad | Ciclo contable, ajustes y cierre, análisis de estados, controles y cierre de caso |
| Tributación | Perfil del contribuyente, IVA y retenciones, renta y regímenes, conciliación y expediente educativo |
| Tecnología Educativa | Diseño de experiencias, análisis de datos, IA responsable, seguridad y producto educativo |
| Inclusión Digital | Investigación de barreras, auditoría práctica, tecnologías de apoyo, diseño de servicios y solución comunitaria |

## Evaluación y límites

- El banco contiene 8 preguntas por nivel y área; la evaluación selecciona 4 al azar. Las preguntas de especialización (16–20) cuentan con cuatro alternativas por ítem y banco versión 2.
- Las respuestas correctas permanecen en el servidor; la función mantiene autenticación JWT y calificación del lado del servidor.
- Los casos son simulados y educativos. No constituyen asesoría financiera, contable, tributaria, auditoría, certificación profesional ni acreditación estatal.
- En Tributación se exige verificar período y normativa en fuentes oficiales del SRI. En Inclusión Digital, WCAG 2.2 es una referencia técnica y no una declaración de conformidad.
- Los proyectos deben distinguir datos del caso, supuestos y evidencia. Los entregables finales incluyen limitaciones y próximos pasos.

## Cambios técnicos

- curriculum-profesional-2026.js: contenido de los 25 nuevos niveles.
- index.html: navegación, desbloqueo progresivo, perfil, progreso y certificados para 20 niveles por área.
- supabase/functions/nexora-assessments/index.ts: progresión secuencial de los niveles 1–20, selección del banco versionado y calificación transaccional.
- public.nexora_assessment_questions: 200 preguntas nuevas.
- sw.js: caché PWA v29 y precarga del currículo profesional.

La revisión funcional debe confirmar el flujo de extremo a extremo con una cuenta de prueba autorizada antes de anunciar que todos los procesos de evaluación están validados en producción.
