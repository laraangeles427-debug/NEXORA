# NEXORA — Plan de mejora integral: diez prioridades

**Fecha de revisión:** 05-12-2026  
**Objetivo:** elevar la madurez del prototipo con evidencia verificable.  
**Criterio:** una tarea solo se considera cerrada cuando existe prueba reproducible; las validaciones externas no se sustituyen por una autoevaluación del equipo.

| N.º | Prioridad | Trabajo aplicado | Estado real | Evidencia o condición de cierre |
|---:|---|---|---|---|
| 1 | Calidad y secuencia de Tributación | Se reescribieron los niveles iniciales sobre SRI, RUC y RIMPE y se reorganizaron los niveles 4–15. Se añadieron fuentes oficiales, ejemplos sencillos y advertencias por período y tipo de contribuyente. También se renovaron las 160 preguntas de Tributación (20 niveles × 8), con 160 enunciados únicos y validación SQL de opciones e índices correctos. En las prácticas de clase se añadieron errores frecuentes diferenciados para Finanzas, Contabilidad, Tributación, Tecnología e Inclusión, evitando reutilizar un mismo distractor genérico para todas las áreas. | **Implementado en código y base de datos; revisión docente pendiente** | Recorrido de los 15 niveles y validación firmada por docente/especialista tributario. |
| 2 | Protección de datos y estudiantes | Aviso v3: categorías, finalidades, proveedores, derechos, reglas para adolescentes, limitaciones y bloqueos previos a lanzamiento. Se actualizó la versión exigida por la interfaz, API y evaluaciones. | **Mejorado; cierre legal pendiente** | Definir responsable, canal de derechos, conservación, transferencias y respuesta a incidentes; revisión jurídica e institucional. |
| 3 | Integridad de evaluaciones | Se confirmó la mezcla de opciones en servidor y el ajuste de la clave correcta. Se añadió prueba de regresión para impedir que se pierda esa correspondencia. | **Implementado y comprobado estáticamente** | Pruebas autenticadas de inicio, respuesta, calificación, repetición y progresión con cuentas de prueba. |
| 4 | Seguridad de contenido dinámico | El informe de evaluación dejó de concatenar prompts, explicaciones y habilidades del servidor dentro de `innerHTML`; ahora utiliza nodos DOM y `textContent`. | **Corrección aplicada** | Revisión de los demás puntos de inserción HTML, pruebas de entradas hostiles y auditoría de seguridad independiente. |
| 5 | Disponibilidad del asistente | Se añadió comprobación previa de `/health`, mensajes separados para servidor no disponible, configuración incompleta y consulta en curso. | **Mejorado; validación operativa pendiente** | Verificar en producción arranque en frío de Render, cuota de API, autenticación, límites y respuestas reales. |
| 6 | Funcionamiento integral y constancias | Se conservan progresión y calificación en servidor, finalización transaccional y emisión/verificación de constancias. | **Base implementada; extremo a extremo pendiente** | Completar una ruta con usuario de prueba: registro, clase, práctica, examen, aprobación, constancia y verificación pública. |
| 7 | Seguridad de infraestructura y base de datos | Se mantienen RLS, claves secretas solo en backend, autenticación y límites de solicitudes. | **Controles implementados; riesgo residual** | Resolver/configurar protección de contraseñas filtradas cuando el plan lo permita, revisar secretos, permisos, copias y pruebas de penetración. |
| 8 | Accesibilidad real | Existen navegación por teclado, enlace de salto, controles de voz y lectura cuando el navegador los admite. | **Parcial; no certificado** | Auditoría manual WCAG 2.2 AA, NVDA/VoiceOver/TalkBack, contraste, foco, formularios y pruebas con personas usuarias. |
| 9 | Validación externa especializada | Se preparó evidencia técnica, curricular y de privacidad para revisión. | **Pendiente de terceros** | Obtener revisión documentada de docentes de las áreas, especialista tributario, profesional de privacidad y auditor de seguridad. No declarar 10/10 antes de recibirla. |
| 10 | Operación y preparación para lanzamiento | Se mantiene despliegue automático y documentación de configuración. | **Prototipo en validación** | Definir presupuesto, monitoreo, recuperación, copias, responsables de soporte, disponibilidad, dominio y plan de respuesta a incidentes. |

## Regla para la puntuación de madurez

La meta del proyecto es **10/10**, pero no se asignará esa calificación por intención ni por cambios únicamente estáticos. Para alcanzar el nivel máximo deben cerrarse las diez prioridades, ejecutarse pruebas de extremo a extremo en un entorno controlado y adjuntarse las validaciones externas correspondientes.

Una comprobación automática aprobada demuestra que una condición de código se cumple; no demuestra por sí sola que el servicio funcione con usuarios reales, que sea jurídicamente conforme, que sea accesible para todas las personas o que esté listo para producción.

## Evidencia ya disponible en esta revisión

- GitHub Actions: 55/55 comprobaciones estáticas aprobadas (run 113, commit 4823df11eb737043f2f86bfb16ae108884bd1888).
- Currículo de Tributación reorganizado y enlazado a fuentes oficiales del SRI.
- Aviso de privacidad v3 conectado a la versión exigida por interfaz, backend y evaluaciones.
- Opciones de examen mezcladas en servidor con la clave correcta reubicada de forma coherente.
- Informe de evaluación renderizado sin insertar contenido dinámico del servidor mediante `innerHTML`.
- Prevalidación de disponibilidad del asistente antes de enviar una consulta.
- Prácticas de clase con distractores específicos por área, corrección del mensaje de progreso y reparación de la referencia residual que interrumpía la generación de retos; se añadieron pruebas de regresión.

## Lo que no se debe afirmar todavía

- Que NEXORA está certificado bajo WCAG 2.2 AA.
- Que cumple integralmente la LOPDP o que existe un responsable/canal de derechos formalmente designado.
- Que el asistente de IA siempre está disponible o tiene saldo de API.
- Que todas las rutas y constancias han superado pruebas completas con cuentas independientes.
- Que existe una auditoría externa de ciberseguridad o validación docente formal.
- Que NEXORA está listo para un lanzamiento público a gran escala.
