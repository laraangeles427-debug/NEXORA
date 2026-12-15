# NEXORA

**Conectando conocimiento, creando oportunidades.**

NEXORA es un prototipo de plataforma web educativa que reúne Educación Financiera, Contabilidad, Tributación, Tecnología Educativa e Inclusión Digital. Su propuesta combina rutas progresivas, clases, prácticas, retos aplicados, laboratorios y seguimiento del aprendizaje.

> **Estado:** prototipo educativo en evolución. La publicación web y la existencia de contenidos o datos no equivalen a una validación pedagógica integral, certificación de seguridad ni acreditación oficial.

## Estado funcional actualizado — 15-12-2026

- **Currículo:** 100 niveles definidos: 20 por cada una de las cinco áreas. Finanzas, Contabilidad y Tributación combinan tres niveles introductorios, doce contenidos de formación inicial y cinco de especialización; Tecnología Educativa e Inclusión Digital organizan quince contenidos iniciales y cinco de especialización. En todos los casos, la ruta completa comprende veinte niveles.
- **Banco de evaluaciones:** 800 preguntas activas en Supabase, ocho por combinación de área y nivel.
- **Evaluaciones:** Edge Function `nexora-assessments` desplegada en versión 19. Admite los 20 niveles y verifica en el servidor que cada estudiante apruebe la fase o nivel previo de la misma área.
- **Pruebas estáticas automatizadas (15-12-2026):** 102/102 comprobaciones aprobadas, incluidas las verificaciones nuevas de NEXORA 360, su simulador, Student OS, pasaporte local, enlaces institucionales y selector de idioma. Se alineó la interfaz con las seis preguntas de la evaluación ordinaria y se corrigió el panel de progreso de las cinco rutas. Estas pruebas no sustituyen un recorrido manual autenticado.
- **Registro de resultados:** la entrega se finaliza mediante una función transaccional de PostgreSQL. La sesión no se marca como enviada si el resultado no se guarda; los reenvíos de la misma entrega recuperan el resultado y no crean intentos duplicados.
- **Certificados:** la emisión se valida y registra en el servidor, con código único y página pública de verificación que muestra datos limitados. El PDF A4 horizontal incluye el código y el enlace de comprobación. No es un título ni una acreditación oficial.
- **Privacidad:** aviso v3 (05-12-2026) informa el envío de texto del asistente a OpenAI y el procesamiento de audio por el proveedor de reconocimiento del navegador. Las cuentas con consentimiento anterior deben aceptar la nueva versión; la interfaz y los servicios de evaluación/IA la verifican. La aceptación se registra en una tabla con RLS. Las cuentas antiguas sin registro deben aceptar el aviso al volver a entrar; la interfaz bloquea la navegación y el servidor rechaza evaluaciones hasta registrar la aceptación. Se añadió una función autenticada para eliminar la cuenta y los datos asociados.
- **Experiencia móvil:** se añadieron reglas específicas para navegación, formularios, tarjetas, rutas de aprendizaje, evaluaciones, perfil y clasificación en pantallas pequeñas.
- **Accesibilidad:** controles de tamaño de texto y contraste, lectura sintetizada, dictado y navegación por voz cuando el navegador lo admite; hay comandos para abrir secciones y leer el contenido visible.
- **Herramientas personales:** presupuesto didáctico, registro de movimientos y seguimiento del progreso.
- **NEXORA 360:** espacio integrado para aprender, aplicar y evidenciar habilidades. Incluye un simulador didáctico de microempresa (ingresos, costos, punto de equilibrio y resultado estimado), una agenda personal de actividades (Student OS), un pasaporte de evidencias y un mapa de recursos públicos verificados de Ecuador.
- **Herramientas profesionales de NEXORA 360 (nueva versión):** libro diario didáctico con asientos simples de doble partida y resumen del mayor; constructor de plan de negocio con propuesta de valor, cliente, costos y punto de equilibrio; Kardex de inventario con entradas, salidas y valoración por promedio ponderado móvil; y control de límite personal mensual con alertas al 80 % y 100 %. Los registros se guardan localmente y se aíslan por identificador de cuenta cuando hay sesión. No se presentan como contabilidad oficial, gestión colaborativa ni datos bancarios sincronizados.
- **Alcance del pasaporte y Student OS:** las tareas y evidencias de NEXORA 360 se almacenan localmente en el dispositivo; no se sincronizan entre equipos ni equivalen a certificados oficiales. La simulación no calcula impuestos y no sustituye asesoría profesional.
- **Idiomas:** selector de español, inglés, portugués y francés disponible en la navegación principal, NEXORA 360 y páginas auxiliares. El currículo y el resto de las secciones existentes permanecen en español mientras se completa una traducción revisada.
- **Red de oportunidades y comunidad:** NEXORA 360 enlaza a recursos institucionales verificables de Ecuador. No se anuncian vacantes, becas, perfiles de docentes ni directorios de egresados como servicios propios hasta contar con fuentes vigentes, consentimiento y un mecanismo real de gestión.
- **Motivación:** perfil, experiencia, insignias, clasificación voluntaria y seguimiento de avance.
- **Comunidad:** clasificación voluntaria por alias y NEXORA Pulso, con retos de participación y resultados agregados mediante una función de servidor autenticada; los votos individuales no se exponen. La mesa de ideas sigue siendo un borrador privado local. No existe muro público de publicaciones ni mensajería entre estudiantes.
- **Planes:** la modalidad Estudiante es gratuita en el prototipo. Profesor, Empresa y Premium continúan en preparación/validación; la web no procesa pagos ni activa suscripciones.
- **Aplicación web progresiva:** manifiesto y service worker para instalación y disponibilidad limitada sin conexión. Las funciones que requieren servidor necesitan internet.

## Calidad de las evaluaciones

La base de datos se verificó con ocho preguntas activas por área y nivel. La evaluación ordinaria selecciona seis preguntas al azar de un banco de ocho por área/nivel; el integrador inicial selecciona nueve, tres por cada fase inicial. El servidor baraja las opciones, conserva las claves correctas fuera del navegador y calcula el resultado.

La revisión estructural detectó que los niveles 1–3 ofrecen tres alternativas y los niveles 4–20 cuatro. Las 200 preguntas de especialización (niveles 16–20) fueron actualizadas a la versión 2 del banco: se añadieron distractores diferenciados por competencia y área, con cuatro alternativas por pregunta. Aun así, se requiere revisión docente de pertinencia, dificultad y plausibilidad de cada distractor antes de utilizar los resultados como evidencia formal.

## Privacidad y seguridad pendientes

- La clasificación es voluntaria y utiliza el alias de la persona, no su correo electrónico.
- Las tablas personales aplican políticas por propietario; las evaluaciones se consultan y califican desde funciones autenticadas.
- La eliminación de cuenta requiere sesión activa y confirmación explícita; elimina la cuenta de autenticación y los registros asociados mantenidos por NEXORA.
- **Acción administrativa pendiente:** la organización NEXORA está en Supabase Free y la protección de contraseñas filtradas no está disponible en ese plan; Supabase Pro cuesta actualmente USD 25/mes e incluye esa función. No se recomienda pagar ese upgrade todavía para el prototipo escolar: primero configurar en Auth la longitud y complejidad de contraseña disponibles en Free, completar pruebas y decidir con un adulto responsable/institución si el lanzamiento público justifica Pro. El formulario exige 12 caracteres con mayúscula, minúscula, número y símbolo, pero la política del servidor también debe configurarse. Fuente de planes: https://supabase.com/pricing.
- El aviso de privacidad todavía requiere revisión de la institución y asesoría competente para definir responsable del tratamiento, canal oficial, plazos de conservación y procedimientos de acceso/corrección.
- Para estudiantes menores de edad, la confirmación de autorización del representante es una declaración en el registro; no constituye por sí sola una verificación documental ni sustituye los procedimientos institucionales.

## Validación que todavía falta

Aunque se actualizaron la función del servidor, el flujo de certificados, el registro de consentimiento y los estilos móviles, no se afirma que el sistema haya superado una validación integral con estudiantes reales. Antes de presentarlo como servicio listo para el público, se debe:

1. Ejecutar el recorrido completo con cuentas de prueba autorizadas en las cinco áreas y en varios niveles, incluidos 4, 15, 16 y 20.
2. Verificar aprobación, reintento, expiración, recuperación tras pérdida de conexión, sincronización entre dispositivos y emisión de constancias.
3. Revisar pedagógicamente las 800 preguntas, en especial los distractores de los niveles 16–20.
4. Probar en teléfonos reales, varios tamaños de pantalla, teclado y lector de pantalla.
5. Habilitar la protección de contraseñas filtradas y completar la revisión institucional de privacidad.
6. Incorporar pruebas automatizadas de interfaz y servidor, monitoreo de errores y límites de consumo para el asistente de IA.

## Validación y pruebas

Ejecuta `npm test` para comprobar sintaxis de scripts, destinos de navegación, estructura curricular, voz, emisión/verificación de constancias, protección del asistente y controles de privacidad. Las pruebas de base de datos y las pruebas manuales de dispositivos se describen en `docs/plan-validacion-qa.md`. La estimación por etapas de OpenAI, Supabase y Render está en `docs/estimacion-costos-infraestructura.md`.

## Arquitectura del prototipo

- `index.html`: aplicación principal, interfaz, contenidos y lógica del navegador.
- `curriculum-2026.js` y `curriculum-profesional-2026.js`: contenidos curriculares de las rutas 1–15 y 16–20.
- `supabase/functions/nexora-assessments/index.ts`: inicio, progresión, evaluación y recuperación de resultados.
- `supabase/functions/nexora-account-delete/index.ts`: eliminación autenticada de cuenta.
- `supabase/functions/nexora-community-pulse/index.ts`: consulta autenticada de resultados agregados de NEXORA Pulso, sin exponer votos individuales.
- `supabase/functions/nexora-verify-certificate/index.ts` y `verificar.html`: verificación pública de constancias con titular enmascarado.
- `supabase/migrations/`: cambios de esquema y funciones transaccionales.
- `aula.html` y `clase-finanzas.html`: páginas complementarias de aprendizaje.
- `voice-conversation.js`: interacción de voz continua cuando es compatible.
- `nexora-360-professional-tools.js` y `nexora-360-professional-tools.css`: herramientas locales de contabilidad didáctica, plan de negocio, Kardex de inventario y límite personal.
- `sw.js` y `manifest.webmanifest`: comportamiento PWA.
- `server.js`: API del asistente educativo NEXORA.
- `package.json`: dependencias del servidor.

## Música y efectos de interfaz

- La música de fondo es **Virtual Rush (loop)**, de Vitalezzz, publicada en OpenGameArt bajo licencia **CC0 1.0**. Se reproduce solo cuando la persona activa el control de música; el navegador puede exigir interacción para iniciar el audio.
- Fuente: https://opengameart.org/content/virtual-rush
- Los efectos breves de interacción se sintetizan localmente y se activan junto con el modo de música.

## NEXORA Conecta

- **Feed global:** publicaciones por área sobre educación financiera, contabilidad, tributación, emprendimiento, tecnología educativa e inclusión digital. El feed inicia con contenidos editoriales del equipo NEXORA.
- **Participación:** usuarios autenticados pueden enviar publicaciones y comentarios. El contenido de estudiantes queda pendiente de revisión antes de hacerse visible; los autores reciben un alias seudónimo y no se muestra su correo.
- **Reportes y convivencia:** se pueden reportar publicaciones o comentarios por spam, datos personales, acoso, contenido inapropiado, información posiblemente engañosa u otros motivos. Se aplican límites de envío y controles básicos para evitar publicar datos de contacto.
- **Valoración:** cada cuenta puede registrar una calificación de 1 a 5 estrellas. El promedio es agregado; las opiniones escritas quedan privadas y pendientes de revisión.
- **Privacidad y alcance:** para participar se exige sesión, aviso de privacidad v3 vigente y confirmación de autorización. La moderación de contenido pendiente se gestiona desde el entorno administrativo de Supabase; todavía no existe un panel de moderación dentro del sitio. Los filtros automáticos no sustituyen la revisión humana.

## Experiencia global, idiomas y accesibilidad — revisión 16-12-2026

- **Idiomas de interfaz:** español, inglés, portugués y francés. La preferencia se conserva en el dispositivo y el selector cambia los textos de interfaz que cuentan con traducción revisada, incluidos navegación, herramientas principales, NEXORA 360 y controles de accesibilidad.
- **Alcance de traducción:** los textos de interfaz y las descripciones seleccionadas están traducidos; los 100 niveles del currículo, bancos de preguntas y algunos textos dinámicos de módulos aún conservan su idioma original en español. No se presenta el sitio completo como traducido hasta terminar la revisión pedagógica de esos materiales.
- **Lectura guiada de controles:** opción voluntaria que lee en voz alta nombres accesibles al enfocar controles y anuncia mensajes de estado después de acciones. Utiliza las voces disponibles en el navegador/dispositivo y se adapta al idioma seleccionado. No sustituye un lector de pantalla ni una auditoría WCAG.
- **Conversación por voz:** el idioma de reconocimiento y síntesis se adapta a español, inglés, portugués o francés cuando el navegador ofrece soporte. La disponibilidad depende del navegador, sistema operativo, conexión y permisos del micrófono.
- **Continuidad sin IA:** si el servicio de IA no responde, NEXORA ofrece una guía local educativa sobre conceptos básicos de activos, pasivos, presupuesto, IVA, asientos contables, punto de equilibrio y seguridad digital. Esta guía no es un modelo de IA ni reemplaza las clases completas o asesoría profesional.
- **Modo sin conexión:** la caché PWA incluye la capa de idiomas y accesibilidad. Las aulas y recursos ya almacenados pueden seguir disponibles; autenticación, sincronización, comunidad y asistente remoto necesitan internet.

## Publicación

La interfaz se publica mediante GitHub Pages desde la rama principal. El servidor del asistente se gestiona por separado y necesita su propio despliegue y comprobaciones de salud.

NEXORA debe presentarse como un **prototipo educativo en evolución**, no como una plataforma financiera profesional ni como un emisor de certificaciones oficiales.

## Actualización de la aplicación

El aviso de actualización permanece oculto cuando la versión instalada está al día. Solo aparece cuando el service worker detecta una nueva versión lista para activar. Si la persona elige «Después», el aviso se oculta durante esa sesión; vuelve a comprobarse al abrir o recargar la aplicación. Al elegir «Actualizar ahora», se activa la nueva versión y la página se recarga una sola vez.

## Ejecutar localmente

Para revisar las páginas estáticas, con Python instalado:

```bash
python -m http.server 8000
```

Luego abre `http://localhost:8000/`.

Para ejecutar el servidor del asistente, instala las dependencias con `npm install`, configura en el proveedor del servidor `OPENAI_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`. La clave de servicio debe permanecer únicamente en el entorno privado del servidor; nunca la coloques en el navegador ni en el repositorio. El asistente exige una sesión válida y consentimiento registrado, limita las consultas por IP y por usuario y solo permite el origen de GitHub Pages. Consulta `docs/configuracion-asistente-ia.md`.
