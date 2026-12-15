# NEXORA — Blueprint de producto, arquitectura y preparación para lanzamiento

**Estado:** documento rector de evolución. **Horizonte:** prototipo avanzado → piloto institucional → producto público.
**Principio:** no se declara una capacidad terminada sin evidencia reproducible.

## 1. Visión de producto

NEXORA será una plataforma educativa web accesible, centrada en aprendizaje práctico y progresivo en cinco áreas: Educación Financiera, Contabilidad, Tributación, Tecnología Educativa e Inclusión Digital.

**Propuesta de valor:** aprender conceptos útiles, practicar con retroalimentación, resolver casos aplicados y demostrar progreso con evaluaciones verificables.

La unidad central del producto es el recorrido de aprendizaje. Simuladores, comunidad, juegos, asistente y herramientas personales deben reforzarlo, no competir con él.

## 2. Jerarquía funcional

### Producto principal — NEXORA Academy
- Cinco rutas independientes de 20 niveles.
- Cada nivel: objetivo observable, explicación por bloques, ejemplo resuelto, recurso visual, práctica, reto aplicado, evaluación y cierre.
- Progresión validada en servidor; desbloqueo secuencial por área.
- Retroalimentación que explica por qué una respuesta es correcta o incorrecta.
- Seguimiento de progreso sincronizado entre dispositivos.

### Aplicación práctica
- **NEXORA Lab:** experimentos, casos y prácticas guiadas.
- **NEXORA 360:** simulación de microempresa, presupuesto personal, decisiones y escenarios.
- **Contabilidad:** libro diario, libro mayor, balance de comprobación, ajustes, estados financieros y plan de cuentas didáctico.
- **Plan de negocio:** propuesta de valor, clientes, mercado, costos, precio, punto de equilibrio, flujo de caja y plan de acción.
- **Kardex de inventario:** registro de productos, entradas y salidas, documentos de respaldo, existencias y valoración mediante costo promedio ponderado móvil. Herramienta didáctica local, no sistema contable oficial.
- **Límite personal NEXORA 360:** presupuesto máximo configurable, alertas por umbral, categorías, proyección y pausa de decisiones. Herramienta educativa, no cuenta bancaria ni asesoría financiera personalizada.

### Experiencias complementarias
NEXORA Juega, Comunidad, asistente de IA y pasaporte de habilidades. Se mantienen subordinadas al recorrido principal y se muestran según el contexto del estudiante.

### Funciones institucionales futuras
Panel docente, aulas, grupos, seguimiento, rúbricas, revisión de contenido, reportes agregados y gestión de cuentas. No presentar planes institucionales como contratables hasta implementar facturación, permisos, soporte y contratos.

## 3. Motor de evaluación ampliable

No se promete un número literalmente infinito de preguntas. Se diseña un motor que pueda crecer sin límite fijo de catálogo, con generación controlada y trazabilidad.

1. Banco editorial de preguntas revisadas y versionadas.
2. Plantillas paramétricas para generar variantes seguras (valores, fechas, escenarios y datos de casos).
3. Selección aleatoria con control de exposición y prevención de repetición.
4. Dificultad etiquetada y alineada a resultados de aprendizaje.
5. Revisión docente antes de promover nuevas plantillas o preguntas a producción.
6. Métricas de calidad: dificultad observada, discriminación, distractores, tasa de impugnación y preguntas reportadas.
7. Evaluación final calculada exclusivamente en servidor; nunca enviar claves correctas al navegador.

Cada pregunta debe registrar área, nivel, objetivo, competencia, tipo, dificultad, fuente, versión, idioma, estado editorial y fecha de revisión. La IA puede proponer borradores, nunca aprobarse a sí misma.

## 4. Arquitectura de software objetivo

Separar el monolito actual por capas, preservando el comportamiento existente durante la migración.
- **Presentación:** componentes, estilos, diseño adaptable, accesibilidad y navegación.
- **Dominio:** currículo, progresión, evaluaciones, simuladores, libros contables y Kardex de inventario.
- **Aplicación:** casos de uso, validación de formularios y coordinación de pantallas.
- **Datos:** repositorios y contratos de acceso a Supabase.
- **Servicios:** autenticación, IA, certificados, analítica y notificaciones.
- **Calidad:** pruebas unitarias, integración, contrato, accesibilidad y extremo a extremo.

### Organización objetivo del repositorio
- src/app: inicio, rutas y navegación.
- src/features/academy: rutas, aulas, lecciones y progreso.
- src/features/assessment: banco, sesiones y resultados.
- src/features/accessibility: teclado, lector, voz, contraste y preferencias.
- src/features/lab: prácticas y simuladores.
- src/features/nexora-360: microempresa, presupuesto y límites personales.
- src/features/accounting: libros y estados didácticos.
- src/features/business-plan: propuesta y plan de negocio.
- src/features/kardex: productos, movimientos, existencias y valoración de inventario.
- src/features/community: publicaciones, moderación y reportes.
- src/services: Supabase, OpenAI, certificados y analítica.
- src/shared: diseño, validadores, utilidades y componentes comunes.
- supabase/migrations y supabase/functions: esquema y lógica segura del servidor.
- tests: unitarias, integración, e2e y accesibilidad.

La migración se hará módulo por módulo, con pruebas de regresión y posibilidad de revertir cada cambio. No se hará una reescritura masiva en una sola entrega.

## 5. Accesibilidad como requisito de aceptación

Objetivo de diseño: WCAG 2.2 AA, sujeto a auditoría externa. Accesibilidad no equivale a activar voz.
- Navegación completa por teclado, orden de foco lógico, foco visible y saltar al contenido.
- Compatibilidad probada con NVDA/Firefox y NVDA/Chrome; VoiceOver/Safari; TalkBack/Chrome.
- Semántica HTML, encabezados jerárquicos, etiquetas, nombres accesibles y mensajes anunciados.
- Contraste, ampliación/reflujo, reducción de movimiento, lectura sencilla y lenguaje claro.
- Texto alternativo significativo; subtítulos y transcripciones para multimedia.
- Voz opcional, iniciada por gesto explícito, con permiso de micrófono, estado visible y botón para detener.
- Atajo predecible Alt+Mayús+N para abrir el asistente; no interceptar escritura ni activar el micrófono por sorpresa.
- El usuario siempre puede usar teclado, lector de pantalla o texto si el reconocimiento de voz no está disponible.

## 6. IA responsable y privacidad

- OpenAI se consume desde backend; ninguna clave privada en HTML, JS público o repositorio.
- Autenticación, consentimiento vigente, límites por usuario/IP, cuotas y tiempos de espera.
- No solicitar ni almacenar contraseñas, números de tarjetas, identificaciones ni datos financieros reales.
- Respuestas educativas con límites explícitos; normativa tributaria debe citar fuentes oficiales vigentes.
- Controles de abuso, registros minimizados, retención definida y procedimiento de incidentes.
- Para menores: revisión institucional/jurídica, responsable del tratamiento, base de legitimación y mecanismos adecuados de autorización y derechos antes de piloto amplio.
- El consentimiento no sustituye por sí solo una evaluación legal ni el deber de protección de menores.

## 7. Seguridad y certificados

- RLS en todas las tablas expuestas; denegación explícita cuando el acceso sea solo de servidor.
- Claves privilegiadas solo en entorno backend; autorización por rol y propiedad, no por metadatos editables por usuario.
- Validación de entrada, rate limits compartidos entre instancias, protección contra abuso y observabilidad.
- Backups, recuperación probada, rotación de secretos y procedimiento de respuesta.
- Emisión de constancias solo a partir de resultados aprobados y registrados por el servidor.
- Código aleatorio no enumerable, revocación, auditoría de emisión, respuesta pública minimizada y protección anti-enumeración/rate limit.
- La página pública informa autenticidad y estado, pero no revela correo, identificaciones ni datos innecesarios.
- La constancia educativa no se presenta como título oficial ni acreditación estatal.

## 8. Experiencia de usuario y organización

- Inicio con una acción primaria: continuar aprendiendo o elegir un área.
- Navegación con máximo cinco destinos principales visibles; herramientas secundarias agrupadas.
- No duplicar nombres, tarjetas ni entradas entre menú, inicio y panel personal.
- Una pantalla = una tarea principal; textos cortos, ayuda contextual y detalles bajo demanda.
- Progreso, siguiente paso y estado siempre visibles.
- Estados vacíos, carga, error, sin conexión y éxito diseñados; no dejar spinners indefinidos.
- Móvil desde 320 px, tablet y escritorio; controles táctiles cómodos.

## 9. Analítica de producto

Medir eventos minimizados y agregados: activación (registro y primera lección), aprendizaje (lecciones completadas y evaluaciones aprobadas), retención (retorno a 7/30 días), calidad (abandono, errores, preguntas reportadas), accesibilidad (uso de preferencias y bloqueos detectados sin perfilar discapacidades) y rendimiento (LCP, INP, CLS, errores JS y disponibilidad). No exponer públicamente el comportamiento individual del estudiante.

## 10. Puertas de calidad antes de piloto y lanzamiento

### Antes de piloto cerrado
- Pruebas E2E de registro, login, progreso, evaluación, constancia y borrado.
- Dos cuentas independientes para verificar aislamiento de datos.
- Prueba manual con lector de pantalla y teclado.
- Revisión docente de muestras representativas de las cinco áreas.
- Validación del presupuesto de IA y límites de gasto.
- Revisión de privacidad y autorización institucional para el grupo piloto.

### Antes de lanzamiento público
- Auditoría de seguridad independiente y resolución de hallazgos críticos/altos.
- Auditoría WCAG 2.2 AA con evidencia.
- Pruebas de carga, recuperación, copias y monitoreo.
- Revisión legal y de protección de menores.
- Política de soporte, incidentes, retención, eliminación y continuidad.
- Pagos y planes solo si están implementados y probados.
- Declaración pública precisa de alcance y límites de las constancias.

## 11. Regla de madurez

La meta 10/10 es un objetivo de aceptación, no una calificación automática. Cada dimensión solo obtiene 10 cuando sus criterios están definidos, existe implementación, pasan pruebas automatizadas y manuales, hay evidencia reproducible y las revisiones externas aplicables están documentadas.

**Estado actual:** prototipo avanzado en validación. No declarar listo para lanzamiento público.