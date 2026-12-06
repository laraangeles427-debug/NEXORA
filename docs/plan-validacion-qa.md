# Plan de validación y aseguramiento de calidad — NEXORA

**Versión:** 1.0 · **Corte:** 05-12-2026  
**Objetivo:** comprobar el funcionamiento de NEXORA antes de presentarla como servicio público. La publicación de GitHub Pages no sustituye esta validación.

## Evidencia técnica disponible

- 800 preguntas activas: ocho por cada combinación de cinco áreas y veinte niveles.
- Las 200 preguntas de especialización (niveles 16–20) están en banco versión 2 y ofrecen cuatro alternativas.
- La función `nexora-assessments` v19 admite niveles 1–20, valida la secuencia en servidor, selecciona seis preguntas aleatorias por evaluación ordinaria y registra resultados mediante una operación transaccional.
- La función `nexora-account-delete` v2 requiere JWT y elimina la cuenta y los datos asociados.
- Se comprobó la sintaxis de los 13 scripts incrustados, la unicidad de los identificadores HTML y la existencia de destinos de navegación.
- La prueba transaccional de base de datos verificó cálculo, versión de banco e idempotencia y se ejecutó dentro de una transacción revertida; no alteró resultados de estudiantes.

## 1. Cuenta, consentimiento y privacidad

- [ ] Crear una cuenta de prueba con un alias, correo de prueba y contraseña que cumpla los requisitos.
- [ ] Confirmar que el formulario impide continuar sin aceptar el aviso y declarar autorización de uso.
- [ ] Verificar que se registra una fila propia en `nexora_privacy_consents`.
- [ ] Con una cuenta anterior sin consentimiento, comprobar que la app muestra el aviso y bloquea navegación y evaluaciones hasta aceptar.
- [ ] Confirmar que una cuenta no puede leer el consentimiento de otra.
- [ ] Confirmar que las cuentas con consentimiento v1 quedan bloqueadas hasta aceptar el aviso v2, que informa el envío de texto del asistente a OpenAI.
- [ ] Confirmar que la API de evaluaciones y el servidor de IA rechazan consentimientos con una versión anterior.
- [ ] Probar inicio de sesión, cierre de sesión y recuperación de sesión.
- [ ] Con una cuenta desechable, probar la eliminación de cuenta y comprobar que desaparecen Auth, progreso, intentos, clasificación y consentimiento.
- [ ] Verificar que la clasificación solo publica un alias cuando la persona activa voluntariamente la opción.

## 2. Ruta de aprendizaje y evaluaciones

Repetir por separado en las cinco áreas:

- [ ] Nivel Básico: iniciar, responder, aprobar y reprobar.
- [ ] Nivel Intermedio y Avanzado: confirmar que requieren aprobación previa.
- [ ] Examen integrador: comprobar que recoge preguntas de las tres fases y exige el umbral definido.
- [ ] Nivel 4: confirmar que solo abre después del integrador aprobado.
- [ ] Niveles 5, 15, 16 y 20: comprobar desbloqueo secuencial.
- [ ] Intentar iniciar un nivel posterior sin aprobar el anterior; el servidor debe rechazarlo.
- [ ] Enviar dos veces la misma evaluación; debe recuperarse el resultado sin duplicar intentos.
- [ ] Simular pérdida de conexión durante el envío y comprobar que la persona puede recuperar el resultado.
- [ ] Comprobar expiración de sesión, reintento y sincronización entre dispositivos.
- [ ] Verificar que los certificados solo se generan si el servidor registra una evaluación aprobada; comprobar que cada código abre `verificar.html` y que los datos públicos están limitados y enmascarados.

## 3. Calidad académica

- [ ] Revisar las 800 preguntas con un docente por área.
- [ ] Confirmar que cada ítem mide el objetivo del nivel y no solo recuerda frases de la clase.
- [ ] Revisar plausibilidad, claridad y ausencia de ambigüedad de los distractores.
- [ ] Comprobar que la respuesta correcta no se reconoce solo por ser más extensa.
- [ ] Verificar explicación, fuente, fecha y vigencia de contenidos tributarios.
- [ ] Revisar que las preguntas de lección, práctica, reto y examen no sean copias entre sí.
- [ ] Registrar versión y aprobación docente del banco.

## 4. Móvil, accesibilidad y presentación

Probar al menos en anchos de 320, 360, 390, 430 y 768 px, en Android y iOS cuando sea posible:

- [ ] Navegación principal y menú secundario, sin desplazamiento horizontal.
- [ ] Inicio, áreas, aulas, evaluaciones, perfil, comunidad y privacidad.
- [ ] Formularios, botones y controles táctiles con tamaño cómodo.
- [ ] Tarjetas y gráficos legibles; tablas con alternativa de desplazamiento.
- [ ] Teclado externo, foco visible, lector de pantalla y texto ampliado.
- [ ] Contraste, subtítulos/transcripciones, lectura sintetizada, dictado, comandos de navegación por voz y movimiento reducido.\n- [ ] Con permiso de micrófono concedido tras una acción inicial, probar comandos para abrir las cinco áreas, perfil, aulas y accesibilidad.\n- [ ] Probar «leer sección», «repetir», «ayuda» y «detener conversación»; confirmar que la síntesis no se interrumpe por el reconocimiento.\n- [ ] Confirmar que si el navegador no admite reconocimiento de voz existe alternativa por teclado/dictado y que el aviso de procesamiento de audio es visible.
- [ ] Instalación PWA, actualización y comportamiento sin conexión limitado.

## 5. Seguridad y operación

- [ ] Habilitar requisitos de contraseña del lado del servidor en Supabase Auth.
- [ ] Si el plan lo permite, activar protección contra contraseñas filtradas.
- [ ] Revisar CORS, JWT, RLS y ausencia de claves secretas en el navegador.
- [ ] Comprobar autenticación JWT del asistente, consentimiento, límites por usuario/IP, presupuesto y alertas de consumo.
- [ ] Revisar errores de Edge Functions, registros y respuestas ante fallos.
- [ ] Confirmar que no se usan datos personales o financieros reales en pruebas.

## 6. Registro de resultados de validación

Para cada prueba registrar: fecha, versión de la aplicación, dispositivo/navegador, área, nivel, pasos ejecutados, resultado esperado, resultado observado, evidencia, responsable, incidencia y estado de corrección.

**Criterio de aprobación:** no declarar NEXORA lista para lanzamiento público hasta completar los bloques críticos de cuenta, evaluaciones, privacidad y móvil; obtener revisión docente; y resolver las incidencias de seguridad que correspondan al plan de Supabase.
