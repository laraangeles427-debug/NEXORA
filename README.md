# NEXORA

**Conectando conocimiento, creando oportunidades.**

NEXORA es un prototipo de plataforma web educativa que integra educación financiera, contabilidad, tributación, tecnología educativa e inclusión digital, con aprendizaje progresivo, práctica aplicada y experiencias interactivas.

> **Estado:** prototipo educativo en desarrollo. La publicación en GitHub Pages no equivale a una certificación de seguridad, una validación pedagógica completa ni una autorización para prestar asesoría profesional.

## Estado funcional del prototipo

- **Currículo:** 75 contenidos de formación base (15 por cada una de las cinco áreas) y 25 contenidos de especialización aplicada (cinco por área). En conjunto, el diseño curricular contempla 100 niveles.
- **Banco de evaluaciones:** 800 preguntas activas en Supabase, ocho por cada combinación de cinco áreas y veinte niveles.
- **Aulas interactivas:** el recorrido completo de clase, práctica, reto y evaluación está integrado en Educación Financiera, Contabilidad y Tributación para los niveles básico, intermedio y avanzado (nueve paquetes de clase). Tecnología Educativa e Inclusión Digital tienen páginas propias, pero aún no están conectadas a este mismo recorrido secuencial.
- **Pendiente de integración:** los niveles 4 al 20 cuentan con contenidos curriculares y preguntas en la base de datos, pero todavía no están conectados a un recorrido completo de clase, práctica, reto y evaluación en la interfaz. También falta integrar Tecnología Educativa e Inclusión Digital en la ruta secuencial.
- **NEXORA Juega:** cinco modalidades de refuerzo: reto relámpago, clasificación, decisiones cotidianas, memoria de conceptos y misión Portal NEXORA.
- **Herramientas personales:** presupuesto, registro de movimientos y seguimiento del progreso.
- **Motivación:** perfil, experiencia, insignias y constancias educativas rediseñadas para impresión A4 horizontal, con medidas de página y márgenes definidos. Son documentos de reconocimiento del prototipo, no títulos oficiales.
- **Accesibilidad:** controles de tamaño de texto y contraste, lectura por voz y conversación por voz cuando el navegador y el servicio están disponibles.
- **Cuenta y sincronización:** autenticación y almacenamiento personal mediante Supabase, sujetos a la configuración de sus políticas de seguridad.
- **Planes:** la modalidad Estudiante es gratuita en el prototipo. Profesor y Empresa están en preparación; Premium está en validación. La web todavía no procesa pagos ni activa suscripciones.
- **Aplicación web progresiva:** manifiesto y service worker para instalación y disponibilidad limitada sin conexión.

## Música y efectos de interfaz

- La música de fondo es **Virtual Rush (loop)**, de Vitalezzz, publicada en OpenGameArt bajo licencia **CC0 1.0** (dominio público). La pista se reproduce solo cuando la persona activa el control de música; el navegador puede exigir interacción para iniciar el audio.
- Fuente: https://opengameart.org/content/virtual-rush
- Los efectos breves de interacción se sintetizan localmente y se activan junto con el modo de música.

## Estado de cobertura

La cobertura curricular publicada es de 75 niveles (cinco áreas por quince), con 600 preguntas de evaluación en el banco. Consulta `docs/arquitectura-curricular-75-niveles.md` y `docs/fuentes-normativas-2026.md` para el detalle y las fuentes revisadas.

## Arquitectura del prototipo

- `index.html`: aplicación principal, interfaz, contenido y lógica del lado del navegador.
- `aula.html` y `clase-finanzas.html`: páginas complementarias de aprendizaje.
- `voice-conversation.js`: interacción de voz continua cuando es compatible.
- `sw.js` y `manifest.webmanifest`: comportamiento PWA.
- `server.js`: API del asistente educativo NEXORA.
- `package.json`: dependencias del servidor.

## Límites conocidos y tareas antes de abrir al público

1. **Ruta de aprendizaje:** completar la integración de los niveles 4–20 en la interfaz y añadir retos aplicados para Tecnología Educativa e Inclusión Digital. La base curricular y las preguntas ya existen, pero no basta con que estén almacenadas: deben poder cursarse de principio a fin.
2. **Validación del recorrido:** la función segura de evaluaciones ahora comprueba en el servidor que se haya aprobado el nivel previo antes de iniciar Intermedio, Avanzado o el Integrador. Los niveles 4–20 se rechazan en el servidor mientras no estén publicados; no se habilitan solo por manipular la interfaz.
3. **Privacidad:** completar una política formal, canal de contacto, conservación de datos y proceso de acceso/eliminación de cuentas y datos.
4. **Seguridad de cuentas:** la protección contra contraseñas filtradas está desactivada en la configuración actual de Supabase y debe revisarse antes de una apertura pública.
5. **Seguridad del asistente:** el servidor de chat tiene un límite de 30 consultas por IP cada 15 minutos para controlar abuso y costos. El servicio requiere despliegue y monitorización independientes de GitHub Pages; no debe prometerse disponibilidad ilimitada.
6. **Evaluaciones:** la función de evaluaciones está desplegada y valida la sesión del usuario en servidor. Se deben mantener pruebas de inicio, envío, expiración, recuperación del historial y aislamiento entre cuentas.
7. **Constancias:** el diseño se normalizó para A4 horizontal con una sola regla de impresión, dimensiones fijas de 297 × 210 mm y tipografías estables. Son constancias educativas del prototipo, basadas en el progreso disponible; no son títulos oficiales ni cuentan todavía con verificación pública de autenticidad.
8. **Sincronización:** la cuenta y el progreso utilizan Supabase; se debe probar el registro, inicio de sesión, recuperación de sesión y sincronización entre dispositivos con cuentas de prueba autorizadas.
9. **Calidad pedagógica:** revisar todas las respuestas, ejercicios y criterios con docentes. En tributación, las cifras y reglas deben fecharse por ejercicio fiscal y contrastarse con las fuentes oficiales registradas en `docs/fuentes-normativas-2026.md`.
10. **Historial de base de datos:** Supabase registra cinco migraciones aplicadas, mientras que el repositorio contiene actualmente solo el archivo de migración más reciente. Hay que recuperar y versionar las cuatro migraciones históricas faltantes antes de considerar reproducible una instalación desde cero.
11. **Pruebas:** no hay todavía una suite automatizada de extremo a extremo. Se requiere probar las rutas, los formularios y los flujos completos en navegadores y teléfonos reales. Una publicación exitosa no demuestra por sí sola que todas las funciones estén validadas.

NEXORA debe presentarse como un **prototipo educativo en evolución**, no como una plataforma financiera profesional ni como un emisor de certificaciones oficiales.

## Ejecutar localmente

Para revisar las páginas estáticas, con Python instalado:

```bash
python -m http.server 8000
```

Luego abre `http://localhost:8000/`.

Para ejecutar el servidor del asistente, instala las dependencias con `npm install`, configura la variable de entorno `OPENAI_API_KEY` en el entorno del servidor y ejecuta `npm start`. No coloques esa clave en el código del navegador ni en el repositorio. La configuración de CORS del servidor debe coincidir con el dominio de la aplicación publicada.

## Publicación

La interfaz se publica mediante GitHub Pages desde la rama principal. El servidor del asistente se gestiona por separado y necesita su propio despliegue y comprobaciones de salud.

NEXORA debe presentarse como un **prototipo educativo en evolución**, no como una plataforma financiera profesional ni como un emisor de certificaciones oficiales.
