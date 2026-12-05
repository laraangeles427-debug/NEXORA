# Estimación de costos de infraestructura — NEXORA

**Fecha de consulta:** 05-12-2026  
**Moneda:** USD. Los precios pueden cambiar y no incluyen impuestos, dominio ni comisiones de pago.

## 1. Costos por servicio

| Servicio | Estado/plan actual | Opción de pago | Para qué serviría |
|---|---|---|---|
| GitHub Pages | Publicación actual | USD 0 para este uso público | Alojar la interfaz estática |
| Supabase | Free confirmado | Pro: desde USD 25/mes | Protección contra contraseñas filtradas, respaldos diarios y mayor capacidad/retención |
| Render | Plan del servicio pendiente de comprobar | Free: USD 0 con suspensión tras 15 minutos sin tráfico y arranque en frío; servicio web pequeño siempre activo desde USD 7/mes | Mantener activo el servidor del asistente |
| OpenAI API | Facturación separada; uso por tokens | Prepago inicial mínimo USD 5; después depende del uso | Generar respuestas del asistente NEXORA |
| Dominio propio | No incluido en esta estimación | Renovación según registrador | Usar un dominio como Somosnexora.ec |

Fuentes oficiales:
- OpenAI API: https://developers.openai.com/api/docs/pricing
- OpenAI prepago: https://help.openai.com/en/articles/8264644-setting-up-prepaid-api-billing
- Supabase: https://supabase.com/pricing
- Render: https://render.com/pricing

## 2. Costo aproximado del asistente

El código usa `gpt-5.4-mini`. La tarifa estándar consultada es USD 0,75 por millón de tokens de entrada y USD 4,50 por millón de tokens de salida.

Ejemplo de planificación (no es una factura ni una garantía):
- 1.000 tokens de entrada + 650 tokens de salida ≈ USD 0,003675 por respuesta.
- 1.000 respuestas de ese tamaño ≈ USD 3,68.
- 5.000 respuestas de ese tamaño ≈ USD 18,38.

El costo real varía según las preguntas, el contexto que se envía y la longitud de las respuestas. Para probar el sistema, una recarga inicial de USD 5 es suficiente como presupuesto pequeño de laboratorio si el uso se limita. Durante la compra, desactiva la recarga automática si no deseas compras recurrentes; OpenAI la muestra activada por defecto durante el alta prepaga.

Configura también un límite duro de gasto y alertas en el proyecto de API. La aplicación limita consultas por usuario e IP, pero esos límites no sustituyen los controles de facturación. La aplicación del límite duro puede tener retraso.

## 3. Recomendación de compra por etapas

### Etapa A — Prueba escolar controlada
- Mantener GitHub Pages y Supabase Free.
- Usar Render Free mientras se prueba el asistente y se comprueba su disponibilidad; recuerda que puede dormir tras 15 minutos sin tráfico y tardar cerca de un minuto en despertar.
- Cargar solo USD 5 de crédito API, sin recarga automática.
- Probar con cuentas autorizadas y no utilizar datos reales sensibles.

**Costo inicial estimado:** USD 5 de crédito API; el resto puede mantenerse en planes gratuitos si los límites actuales bastan.

### Etapa B — Piloto institucional con estudiantes
- Confirmar el costo y la disponibilidad del servicio Render. Si el servicio gratuito duerme o no ofrece la continuidad necesaria, valorar el servicio web pequeño de USD 7/mes.
- Valorar Supabase Pro (USD 25/mes) antes de abrir el servicio a estudiantes, especialmente porque la protección contra contraseñas filtradas no está incluida en Free.
- Mantener el presupuesto API con alertas, límites y revisión semanal.

**Escenario orientativo con ambos servicios de pago:** USD 32/mes (Render desde USD 7 + Supabase Pro desde USD 25), más el consumo de OpenAI API y el dominio. No es necesario contratarlo para una demostración cerrada.

## 4. Qué no comprar todavía

- No contratar un plan de IA mensual: la API se cobra por uso, no por una suscripción ChatGPT.
- No activar recargas automáticas de API durante el piloto.
- No pagar Supabase Pro únicamente para quitar el aviso si todavía no se hará un piloto público. La protección contra contraseñas filtradas es una mejora valiosa, pero no sustituye la revisión de privacidad, las pruebas ni la protección de menores.
- No pagar Render sin comprobar primero el plan actual y la disponibilidad del servicio.

## 5. Decisión pendiente

El servicio Render aún debe conectarse para revisar el plan, comprobar el despliegue y añadir las variables privadas del servidor. No se deben pegar en el chat `OPENAI_API_KEY` ni `SUPABASE_SERVICE_ROLE_KEY`. La compra y administración de pagos debe realizarla un adulto responsable o la institución que patrocine el proyecto.
