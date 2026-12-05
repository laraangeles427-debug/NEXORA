# Configuración y operación del asistente de IA NEXORA

**Corte:** 05-12-2026  
**Servicio:** `server.js` en Render  
**Modelo configurado:** `gpt-5.4-mini`

## 1. Variables privadas requeridas

Configurar en el panel del servicio de Render → Environment:

| Variable | Uso | Secreto |
|---|---|---|
| `OPENAI_API_KEY` | Autoriza llamadas a la API de OpenAI | Sí |
| `SUPABASE_URL` | URL del proyecto Supabase | No es secreto |
| `SUPABASE_ANON_KEY` | Clave pública/publishable para validar el token de sesión | No es secreto |
| `SUPABASE_SERVICE_ROLE_KEY` | Consulta privada del registro de consentimiento | **Sí, crítica** |

La clave `SUPABASE_SERVICE_ROLE_KEY` nunca debe estar en GitHub, HTML, JavaScript del navegador, mensajes, capturas ni archivos compartidos. Debe guardarse únicamente como variable privada de Render. No se debe copiar al chat.

Si faltan variables, el endpoint de IA responde con HTTP 503 y no procesa la consulta. Es un comportamiento de cierre seguro, no un fallo que deba resolverse desactivando la autenticación.

## 2. Configuración del servicio

- Runtime: Node.js 20 o superior.
- Build: `npm install`.
- Start: `npm start`.
- Health check: `/health`.
- Origen CORS permitido actualmente: `https://laraangeles427-debug.github.io`.
- Si se publica un dominio propio, agregarlo explícitamente a la lista CORS del servidor.
- No habilitar CORS universal.

## 3. Controles implementados

1. La aplicación obtiene el access token de la sesión Supabase y lo envía como Bearer token.
2. El servidor valida el token consultando Supabase Auth.
3. El servidor comprueba que exista el consentimiento de privacidad de esa cuenta.
4. El servidor aplica límite por IP y por usuario autenticado.
5. Se limita la entrada a 4.000 caracteres y la salida a 650 tokens.
6. Se configura un timeout de 25 segundos para la llamada a OpenAI.
7. El prompt restringe el asistente a educación financiera, contabilidad, tributación, tecnología educativa e inclusión digital; pide verificar normativa ecuatoriana con fuentes oficiales y evita solicitar credenciales o datos sensibles.

Límites actuales: 30 solicitudes por IP y 12 por usuario cada 15 minutos. El limitador utiliza almacenamiento en memoria del proceso; si se ejecutan varias instancias de Render, se debe migrar a un almacén compartido (por ejemplo Redis) para aplicar límites globales consistentes.

## 4. Presupuesto y facturación

La API de OpenAI se factura por uso y es independiente de una suscripción ChatGPT. Antes de habilitar el asistente a toda la comunidad:

- Definir un presupuesto mensual pequeño de prueba.
- Configurar alertas de consumo y revisar el uso diario.
- Establecer límites de gasto disponibles en el panel de API.
- Revisar el costo por modelo y los tokens de entrada/salida antes de cambiar de modelo.
- No asumir que un límite de uso de la aplicación equivale a un límite de facturación de OpenAI.
- Registrar el número de consultas y errores sin almacenar innecesariamente el contenido personal de los estudiantes.

## 5. Privacidad y uso responsable

Las preguntas enviadas al asistente se transmiten desde el servidor a OpenAI para generar respuestas. No se deben introducir contraseñas, datos bancarios, números de identificación, datos médicos ni información personal de otras personas. El aviso de privacidad de NEXORA debe explicar esta transferencia, el proveedor, el propósito y el canal para ejercer derechos.

Las respuestas de NEXORA son material educativo, no asesoría financiera, tributaria, legal ni profesional personalizada. Las normas ecuatorianas cambian; se deben contrastar con SRI y otras fuentes oficiales.

## 6. Estado de despliegue

El código del servidor ya exige las cuatro variables indicadas y falla de forma segura si faltan las variables de Supabase. La conexión de Render no está disponible en esta sesión para modificar el panel de variables ni confirmar el despliegue. Hasta verificar las variables y el endpoint `/health`, el asistente no debe anunciarse como habilitado para producción.
