# Herramientas profesionales de NEXORA 360

**Versión:** 1.0 · **Fecha:** 15-12-2026  
**Estado:** implementadas en el cliente web; pendientes de validación manual con estudiantes y docentes.

## 1. Libro diario y mayor didáctico
- Permite registrar una operación sencilla con fecha, concepto, cuenta deudora, cuenta acreedora e importe.
- Genera dos líneas por asiento: debe y haber.
- Presenta totales y diferencia acumulada, además de un resumen por cuenta para introducir el concepto de mayor.
- Valida importe positivo y cuentas distintas.
- Límite deliberado: cada asiento de esta primera versión utiliza una cuenta en el debe y una en el haber. No pretende sustituir un sistema contable de varias líneas ni un libro oficial.

## 2. Constructor de plan de negocio
- Recoge nombre, cliente, necesidad, oferta, propuesta de valor y canal.
- Calcula margen de contribución, punto de equilibrio, ingresos estimados y resultado antes de otros conceptos.
- Conserva el borrador en el navegador.
- Límite: no sustituye estudio de mercado, flujo de caja completo, análisis de sensibilidad, tratamiento tributario ni asesoría profesional.

## 3. Kardex de inventario
- Permite crear productos con código único y registrar entradas y salidas con fecha y detalle del documento.
- Calcula las existencias, el costo promedio ponderado móvil y el valor del inventario después de cada movimiento.
- Impide registrar salidas superiores a las existencias disponibles y conserva el historial por producto.
- Límite: es una herramienta didáctica local. No contempla todos los ajustes, devoluciones, impuestos ni reportes de un sistema de inventario oficial.

## 4. Límite personal
- Configura un máximo mensual, registra gastos por categoría y calcula saldo disponible.
- Muestra advertencias al alcanzar el 80 % y el 100 % del límite.
- Límite: no se conecta a bancos, no bloquea compras y no debe utilizarse para registrar credenciales, cuentas ni información sensible.

## 5. Almacenamiento y privacidad
- Los datos se almacenan en localStorage del navegador. La herramienta comienza en el espacio de invitado y cambia al espacio del identificador de cuenta cuando NEXORA confirma la sesión mediante su evento de autenticación. Al cerrar sesión vuelve al espacio de invitado; nunca mezcla ni migra automáticamente los datos de invitado a una cuenta.
- Los datos no se sincronizan entre dispositivos ni se respaldan en Supabase.
- En equipos compartidos, cada estudiante debe cerrar sesión y evitar guardar datos personales sensibles. El almacenamiento local puede borrarse al limpiar los datos del navegador.
- Las herramientas se construyen con etiquetas HTML, controles etiquetados, mensajes aria-live, navegación por teclado y estilos de foco visible. Esto no constituye una certificación WCAG ni una prueba con NVDA, JAWS, VoiceOver o TalkBack.

## 6. Siguiente evolución
Para convertir estas herramientas en servicios institucionales sincronizados se necesitarán tablas propias con RLS, políticas de retención y exportación, pruebas con dos cuentas independientes, permisos por rol y revisión de seguridad. La migración debe realizarse antes de prometer sincronización entre equipos o trabajo colaborativo.
