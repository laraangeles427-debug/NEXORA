# Auditoría técnica, de producto y accesibilidad — NEXORA

**Fecha de corte:** 06-12-2026  
**Clasificación:** prototipo avanzado en validación; no es un servicio público plenamente certificado.

## Alcance de esta revisión

Se revisaron el repositorio, scripts, estructura de la base de datos, políticas RLS, funciones Edge, manifiesto PWA y configuración del servidor de IA. Se aplicaron correcciones de código y migraciones. Esta revisión no sustituye pruebas manuales en dispositivos, una auditoría de penetración, una evaluación jurídica ni una validación docente.

## Cambios aplicados

### Producto y coherencia
- Se corrigieron textos antiguos sobre tres áreas, tres caminos y nueve niveles.
- Se alineó la navegación y las descripciones con cinco áreas y veinte niveles por área.
- Se actualizó la descripción curricular del archivo base y la escala de rangos de experiencia.
- Se incorporó un enlace de salto al contenido principal.

### Evaluaciones
- El informe de resultados construye el contenido dinámico con nodos DOM y `textContent`; ya no concatena preguntas, habilidades y explicaciones devueltas por el servidor dentro de `innerHTML`.
- Banco activo: 800 preguntas, 100 grupos área/nivel y ocho preguntas por grupo.
- Comprobación SQL: cero opciones vacías, cero índices de respuesta correcta fuera del arreglo y cero preguntas vacías.
- Comprobación SQL adicional: cero prompts duplicados dentro de la misma área/nivel y cero preguntas con opciones repetidas.
- Las evaluaciones ordinarias seleccionan seis preguntas aleatorias de ocho; el integrador inicial selecciona nueve (tres por cada fase).
- El informe de resultados utiliza nodos DOM y `textContent` para mostrar preguntas, habilidades y explicaciones devueltas por el servidor; se eliminó ese punto de inserción dinámica mediante `innerHTML`.
- Edge Function `nexora-assessments` v19: progresión secuencial en servidor, sesión con expiración, respuestas correctas no enviadas al navegador y finalización transaccional.
- Las tablas de preguntas, sesiones e intentos están explícitamente denegadas a roles de navegador; solo las funciones autenticadas utilizan service_role.

### Privacidad y base de datos
- Se conservaron las políticas propias existentes para estado de usuario, consentimiento y clasificación voluntaria.
- Se eliminaron políticas RLS duplicadas y se optimizó la evaluación de `auth.uid()`.
- La clasificación muestra únicamente registros con participación voluntaria.
- El consentimiento se verifica también en servidor antes de iniciar evaluaciones y usar el asistente. La versión v3 del aviso explica categorías de datos, finalidades, proveedores, derechos, reglas diferenciadas para adolescentes y limitaciones pendientes. La interfaz y los servicios exigen una nueva aceptación de esta versión.
- La función de eliminación de cuenta exige autenticación y confirmación.
- Las tablas de evaluaciones y certificados permanecen inaccesibles a los roles anon/authenticated.

### Constancias verificables
- Se añadió una tabla de constancias con código aleatorio único, titular, tipo, área/nivel, resultado, fecha y estado de revocación.
- La emisión verifica resultados aprobados desde el servidor.
- Se añadió una función pública de verificación que devuelve solo datos limitados y el nombre enmascarado.
- Se añadió `verificar.html` para consultar códigos.
- Las constancias siguen siendo reconocimientos educativos del prototipo, no títulos oficiales ni acreditaciones profesionales.

### Voz y accesibilidad
- Se añadieron comandos hablados para abrir las cinco áreas formativas, Inicio, Explorar, Guía, Aulas, Laboratorio, Comunidad, Accesibilidad, Perfil, Planes, Herramientas y Privacidad.
- Se puede pedir que NEXORA lea la sección actual y repita la respuesta.
- Se añadió una explicación de que el reconocimiento de voz del navegador puede procesar el audio para transcribirlo.
- Se mantiene lectura sintetizada de respuestas cuando el navegador lo admite.
- Se incorporó enlace para saltar al contenido y objetivos táctiles mínimos en móvil.

**Limitación importante:** el reconocimiento de voz web no está disponible en todos los navegadores y puede depender de servicios del proveedor del navegador. La lectura sintetizada y el reconocimiento de voz son capacidades distintas. La navegación por voz no sustituye compatibilidad con lectores de pantalla, teclado ni controles visibles. No se ha certificado compatibilidad total con NVDA, JAWS, VoiceOver o TalkBack.

### PWA y móvil
- El manifiesto declara idioma español y orientación flexible.
- El service worker utiliza caché versionada y ahora incluye la página de verificación.
- La estrategia de navegación intenta actualizar páginas desde red y usa caché como respaldo.
- Se ajustaron áreas táctiles y estilos adaptativos.

**Pendiente:** instalación y actualización PWA deben comprobarse en Android/iOS reales, incluidos permisos, modo sin conexión y recuperación de una versión anterior.

### Asistente de IA
- El servidor ahora exige sesión Supabase válida y consentimiento registrado.
- La interfaz consulta primero `/health` para distinguir un servidor que tarda en activarse de una configuración incompleta; después realiza la consulta autenticada. Si la API no tiene saldo, el servidor devuelve un mensaje específico y no se presenta como una respuesta normal.
- La clave de servicio se usa únicamente en el backend.
- Límites configurados: 12 solicitudes por usuario y 30 por IP cada 15 minutos.
- Límite de entrada 4.000 caracteres y salida 650 tokens; timeout 25 segundos.
- Modelo: GPT-5.4 mini.
- El despliegue de Render y sus variables privadas requieren conexión al panel de Render; no se afirma que estén configurados hasta comprobar el servicio.


## Correcciones adicionales iniciadas — 05-12-2026

### Tributación Ecuador
- Se reconstruyeron los tres niveles iniciales: función del SRI, RUC y RIMPE, con ejemplos sencillos y preguntas de comprobación.
- Se reorganizaron los niveles 4–15 para avanzar desde comprobantes hacia IVA, renta, retenciones, declaraciones, calendario, servicios del SRI, conciliación y proyecto integrador.
- Se incorporaron enlaces a páginas oficiales del SRI y referencias fechadas. Las tarifas y obligaciones se presentan con advertencias de verificación por período y tipo de contribuyente.
- Se renovó el banco de preguntas completo de Tributación: **160 preguntas, 20 niveles y 8 por nivel**. Los 160 enunciados son únicos; no se detectaron opciones con formato inválido ni índices de respuesta fuera del arreglo.
- Las preguntas de niveles 1–15 están en versión 2 y las de especialización 16–20 en versión 3. Se añadieron casos de RUC, RIMPE, comprobantes, IVA, crédito tributario, renta, retenciones, declaraciones, vencimientos, servicios del SRI, conciliación y verificación normativa.
- La actualización de contenido no equivale todavía a una revisión pedagógica firmada por un docente o especialista tributario.
### Protección de datos
- Se publicó aviso v3 con categorías de datos, finalidades, proveedores, derechos reconocidos, reglas generales para adolescentes y límites del prototipo.
- Se corrigió el texto de edad: distingue a adolescentes desde 15 años y menores de 15, conforme a la orientación normativa consultada.
- Se elevó la versión exigida por interfaz, API de IA y evaluaciones a `2026-12-05-v3`, para que cuentas anteriores revisen el aviso actualizado.
- Continúan pendientes el nombramiento/publicación del responsable, canal formal de derechos, plazos de conservación, revisión de transferencias internacionales y validación jurídica/institucional. Por ello, no se declara cumplimiento legal certificado.

### Evaluaciones
- Se confirmó que el servidor mezcla el orden de las opciones y calcula el índice correcto después de mezclarlas. La distribución histórica de `correct_index` en la base no demuestra por sí sola sesgo visible al estudiante.
- Se añadió una comprobación de regresión para impedir que se elimine la mezcla de opciones o se desalineen las claves de respuesta.

## Mejora adicional de calidad de prácticas — 05-12-2026

- Se sustituyeron distractores genéricos compartidos por errores frecuentes específicos de cada área: decisiones de costo y obligaciones en Finanzas; diferencias entre cuadre y exactitud en Contabilidad; verificación de RUC, actividad y norma vigente en Tributación; validación de origen y permisos en Tecnología; y alternativas de acceso en Inclusión.
- Se reformuló una pregunta de análisis para que presente el caso y pida identificar el error que debe evitarse, con retroalimentación explícita.
- Se corrigió un mensaje de progreso que todavía hablaba de «las tres primeras áreas»; ahora describe las cinco áreas y los 100 niveles.
- La mejora está comprobada por regresión estática, pero la calidad pedagógica final todavía requiere revisión docente y pruebas con estudiantes.

## Corrección de generación de retos — 05-12-2026

- La revisión posterior a la mejora de distractores detectó una referencia residual a `weakAction`, una variable que ya no existía. Podía interrumpir la construcción de los retos prácticos al cargar las rutas.
- Se sustituyó por los distractores específicos del área (`wrong.action` y `wrong.outcome`).
- Se añadieron dos comprobaciones de regresión: referencias definidas en los retos generados y escape de contenido curricular antes de insertarlo en el HTML.
- GitHub Actions run 113: **55/55 comprobaciones estáticas aprobadas**. Esto confirma sintaxis y condiciones estáticas; la interacción real de las 100 rutas aún requiere pruebas de navegador.

## Pruebas automáticas ejecutadas

- GitHub Actions: **55/55 comprobaciones estáticas aprobadas** tras las mejoras del 05-12-2026 (run 109).
- Se comprobaron sintaxis de los 13 scripts incrustados, scripts externos de voz/PWA/currículo, el verificador público, manifiesto PWA, IDs HTML, navegación, coherencia 5×20, consentimiento v3, emisión/verificación de constancias y seguridad del asistente.
- También se ejecutó `node --check` sobre `server.js`, `voice-conversation.js` y el script de QA.

Estas comprobaciones no equivalen a pruebas visuales, pruebas de extremo a extremo autenticadas ni auditoría de accesibilidad manual.

## Ajustes de integración final — 06-12-2026

- Se corrigió un desajuste entre el servicio de evaluaciones y la interfaz: el servidor entregaba seis preguntas por evaluación ordinaria, pero el navegador esperaba cuatro. La interfaz ahora espera y presenta las seis; el integrador continúa utilizando nueve.
- Se corrigió el panel de progreso para reconocer resultados aprobados por estado, porcentaje o historial, y para abrir directamente la ruta de cualquiera de las cinco áreas. Se retiraron mensajes antiguos que indicaban que los niveles 4–20 estaban en preparación.
- La comprobación automatizada se amplió a **66/66 controles estáticos aprobados** (GitHub Actions, run 47585733891, commit `55bd97f2`). Incluye integridad de los cinco currículos, coherencia de las seis preguntas, navegación de las cinco rutas y conservación de los criterios de progresión.
- La consulta agregada de Supabase confirmó **800 preguntas activas**: 160 por área, 20 niveles y ocho preguntas por nivel; no detectó opciones mal formadas ni enunciados duplicados dentro de cada área.
- Supabase informa `nexora-assessments` v19 como activa y las migraciones registradas hasta la actualización del banco tributario del 05-12-2026. GitHub Pages y el servicio Render completaron el despliegue del commit `55bd97f2`.

**Límite de esta comprobación:** los resultados anteriores acreditan consistencia del código, del banco y de los despliegues. No sustituyen una sesión de prueba con una cuenta autorizada, ni la comprobación manual en navegador de registro, recorrido, aprobación, sincronización y emisión/verificación de constancias.

## Hallazgos pendientes en el panel de Supabase

La revisión de seguridad, rendimiento y salud devuelve un único aviso de configuración:

- **Protección contra contraseñas filtradas desactivada.** La organización NEXORA está en el plan Free. La función requiere Supabase Pro o superior; el precio público actual de Pro es USD 25/mes. No se recomienda el upgrade para el prototipo sin decisión de la institución/adulto responsable; mientras tanto, configurar requisitos de longitud y complejidad del lado de Auth. Fuente: https://supabase.com/pricing.

Las políticas de tablas internas de evaluaciones y constancias están explícitamente denegadas a los roles de navegador; por eso su ausencia de acceso directo es intencional. La base de datos no reporta actualmente avisos adicionales de políticas duplicadas ni de evaluación repetida de RLS.

## Puertas de validación antes de lanzamiento

| Control | Estado |
|---|---|
| Coherencia curricular 5×20 | Corregida en interfaz y documentación; requiere recorrido visual |
| Banco 800 / 100 grupos / 8 ítems | Verificado estructuralmente por SQL |
| Selección aleatoria de 6 ítems | Implementada en Edge Function v19; falta prueba autenticada real de extremo a extremo |
| RLS de datos personales | Políticas propias conservadas; falta prueba con dos cuentas independientes |
| Emisión y verificación de constancias | Código y funciones desplegados; tabla sin constancias emitidas en el momento de la revisión |
| Navegación por voz | Comandos implementados; falta prueba con hablantes y navegadores reales |
| WCAG 2.2 AA | No certificado; falta auditoría manual completa y pruebas con personas usuarias |
| PWA | Manifiesto y service worker actualizados; falta instalación real en dispositivos |
| IA | Backend endurecido en código; falta configurar/confirmar variables de Render y revisar gasto |
| Protección de contraseñas filtradas | Pendiente en configuración de Supabase |
| Revisión pedagógica | Pendiente con docentes de las cinco áreas |
| Auditoría de seguridad independiente | Pendiente antes de un lanzamiento público |


## Plan de mejora integral: diez prioridades

El registro detallado y el criterio de cierre de las diez prioridades se encuentran en `docs/plan-mejora-integral-10-prioridades.md`. La puntuación anterior de madurez no se convierte automáticamente en 10/10 por incorporar cambios: se recalculará después de pruebas funcionales autenticadas y validaciones independientes.

## Criterio de liberación

NEXORA no debe presentarse como producto internacionalmente certificado hasta completar pruebas funcionales autenticadas, validación pedagógica, auditoría de accesibilidad con tecnologías de apoyo, configuración de seguridad pendiente y revisión de privacidad para menores. El estado correcto de comunicación es **prototipo avanzado en validación**.


## Anexo de revisión — 15-12-2026

### Cambios y verificaciones posteriores
- Se incorporó un acceso rápido de teclado al panel de NEXORA mediante **Alt + Mayús + N**. El atajo no captura escritura dentro de campos editables y no activa el micrófono; la persona decide si inicia la conversación y concede el permiso del navegador.
- Se amplió el QA estático para revisar la sintaxis del módulo de accesibilidad y las condiciones básicas del atajo.
- Se añadió el blueprint rector de producto y arquitectura en `docs/blueprint-producto-y-arquitectura.md`, que organiza Academy, evaluación ampliable, NEXORA 360, contabilidad, plan de negocio, Kanban, accesibilidad, seguridad y puertas de lanzamiento.
- Se añadieron cinco índices de soporte a claves foráneas de las tablas de comunidad/reportes. La migración aplicada en Supabase quedó registrada como `20261215230050_nexora_community_foreign_key_indexes` y el archivo de Git quedó alineado con esa versión.
- Consulta posterior de Supabase: dejaron de aparecer avisos de claves foráneas sin índice. Los índices recién creados pueden aparecer temporalmente como no utilizados hasta que exista carga de consultas representativa; no deben eliminarse por esa sola observación.
- El workflow de QA estático y la publicación de GitHub Pages terminaron correctamente para el commit `dafbd8faf727f4b01931cb72497e4499996c5721`.
- El servicio Render `nexora-ai-server` quedó desplegado con el commit anterior y comenzó un despliegue automático del commit más reciente. El plan observado es Free. Se verificó la presencia de los nombres de variables requeridas (`OPENAI_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`), sin leer ni exponer sus valores.

### Hallazgos vigentes de Supabase
- **Protección de contraseñas filtradas desactivada:** continúa como advertencia de seguridad. La organización conectada está en plan Free; la habilitación depende de las opciones del plan y de la configuración de Auth. No se cambió el plan ni se alteró esta configuración.
- **RLS sin políticas en cuatro tablas de comunidad/valoraciones:** se conserva como denegación por defecto para clientes de navegador. Antes de cambiarlo hay que revisar los flujos de las funciones de servidor; no se deben abrir tablas por intentar silenciar el aviso.
- **Índices no utilizados:** Supabase marca varios índices como no utilizados en el momento de la consulta. Se requiere observar tráfico real antes de retirar índices; esto no es una falla funcional por sí sola.

### Límites de validación
- El QA aprobado es estático. No demuestra por sí solo funcionamiento completo en navegador, compatibilidad con NVDA/VoiceOver/TalkBack, precisión de la IA, saldo vigente de OpenAI API ni emisión real de una constancia.
- Render confirma los nombres de variables configuradas, no la validez del secreto ni el saldo/facturación de OpenAI. Los valores secretos no se consultaron.
- No se declara cumplimiento WCAG 2.2 AA, auditoría de penetración ni aprobación jurídica/pedagógica independiente.
- NEXORA continúa en estado **prototipo avanzado en validación**; no está autorizada como lanzamiento público.


## Anexo de verificación — 15-12-2026, actualización de feria

### Correcciones y evidencia de publicación
- Se corrigió el salto de línea literal que impedía ejecutar `scripts/qa-static.js`. La corrección quedó integrada en `main` mediante el PR #87.
- GitHub Actions completó **162/162 comprobaciones estáticas correctas** en el commit `bb6ab241a3c41ac0f23d1f0802542d61d0ed0062`.
- GitHub Pages completó la publicación de ese commit y Render confirmó el servicio `nexora-ai-server` como `live`.
- Se incorporó una auditoría de dependencias npm al flujo de calidad mediante el PR #88. En GitHub Actions, ejecutada con Node 24, la auditoría del árbol resuelto reportó **0 vulnerabilidades (0 altas y 0 críticas)**. Sin embargo, los registros de instalación de Render siguen mostrando el resumen `1 high severity vulnerability`; la discrepancia entre el resultado de npm audit en CI y el resumen de npm install en Render debe investigarse antes de afirmar que el riesgo de dependencias está cerrado.
- El commit `96255666af443fc0a82a457b1e8238820fb2ff7b` completó despliegue en Render y GitHub Pages. El servidor inició y quedó `live`.
- Supabase reporta como activas las funciones `nexora-assessments` v19, `nexora-community` v3, `nexora-community-pulse` v1, `nexora-account-delete` v2 y `nexora-verify-certificate` v1. La base registra 21 migraciones hasta `20261215230050`.

### Estado de los avisos de seguridad y rendimiento
- Supabase mantiene un aviso de seguridad: **protección contra contraseñas filtradas desactivada**. No se cambió el plan ni la configuración de Auth; su habilitación depende de las opciones disponibles en el plan y debe decidirse con la institución o persona adulta responsable.
- Supabase informa RLS activado sin políticas en cuatro tablas de comunidad/valoraciones. Se mantiene la denegación de acceso directo a clientes de navegador; no se deben abrir esas tablas para eliminar el aviso sin revisar y rediseñar los flujos de servidor.
- Supabase muestra siete índices sin uso observado. Son avisos informativos; no se eliminan sin tráfico representativo y análisis de consultas.
- No se detectaron errores de aplicación ni respuestas HTTP 5xx en los registros consultados durante la ventana posterior al despliegue; el servicio registró inicio correcto. La consulta de métricas no tuvo muestras de tráfico, por lo que no demuestra disponibilidad continua ni carga real.

### Alcance real de la preparación para feria
- **Aprobado:** sintaxis, consistencia estructural y 162 controles estáticos; publicación de GitHub Pages; despliegue activo de Render; existencia y estado ACTIVE de las funciones Edge consultadas.
- **Pendiente de prueba manual:** registro e inicio de sesión, aislamiento entre dos cuentas, recorrido completo de clases y evaluaciones, persistencia del progreso, emisión y verificación de constancias, uso real del asistente IA, flujo de Comunidad, instalación PWA y operación desde móvil.
- **Pendiente de revisión externa:** validación pedagógica docente, revisión institucional/jurídica de privacidad para adolescentes, prueba con lector de pantalla y auditoría WCAG 2.2 AA.
- El aviso de protección de contraseñas filtradas y la discrepancia del aviso npm de Render deben cerrarse o explicarse antes de un lanzamiento público. Para la feria, presentar NEXORA como **prototipo avanzado funcional en validación**, no como producto certificado ni servicio comercial terminado.
