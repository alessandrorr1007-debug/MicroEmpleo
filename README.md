# MicroEmpleo
Portal web estático del MVP Concierge de Customer Development (UPAO, Trujillo).
## Uso
Abrir index.html en un navegador. No requiere dependencias, credenciales ni servidor de aplicación.
## Arquitectura
Navegador → formularios Tally → revisión operativa del equipo → coordinación por WhatsApp → registro y métricas en Google Sheets. El portal no implementa una base de datos, autenticación, asignación automática ni pasarela de pagos. La integración Tally → Sheets y el flujo completo requieren prueba independiente.
## Formularios publicados
- Negocios: https://tally.so/r/9NdNkG
- Estudiantes: https://tally.so/r/kbYbo6
- Confirmación: https://tally.so/r/vXNXZA
- Seguimiento: https://tally.so/r/zEKjyk
- Entrevista: https://tally.so/r/0VEdB9
## Despliegue
En Settings → Pages → Build and deployment, seleccionar Deploy from a branch, main y /(root), y guardar. La URL esperada es https://alessandrorr1007-debug.github.io/MicroEmpleo/; comprobar el despliegue antes de usarla.
## Alcance y validación
Piloto académico. Meta de confirmación: 48 horas, no garantizada. Tarifa experimental S/10 por turno cubierto; primer turno sin tarifa de intermediación. Sin tracción comercial demostrada. El ejemplo de turno de la portada es ilustrativo. Los datos personales se gestionan fuera del repositorio.
## Pruebas
Comprobaciones estáticas iniciales: cinco enlaces Tally, anclas internas, IDs únicos, viewport, idioma español, media queries, ausencia de credenciales en el HTML y aviso de ejemplo ilustrativo. La publicación, pruebas de navegador y envíos reales quedan sujetos a verificación.


## Versión 2 — portal interactivo
- Accesos a los cinco formularios Tally mediante iframe cargado a demanda; cada operación conserva una alternativa de enlace directo sin JavaScript.
- Navegación por operación, instrucciones, indicador de selección, cierre y confirmación antes de descartar datos no enviados.
- Calculadora de presupuesto en soles: horas × remuneración por hora × trabajadores, más tarifa de S/10 por turno cubierto; oferta inicial aplicada a un solo turno cuando se selecciona.
- El portal no guarda datos personales, no genera vacantes ficticias y no consulta el estado de solicitudes. Los envíos se confirman en Tally, no mediante mensajes simulados.
- El cálculo es orientativo y no sustituye la revisión de las obligaciones laborales.

### Despliegue actual: Cloudflare Workers
- URL proporcionada por el equipo: https://microempleo.alessandrorr1007.workers.dev/
- Rama: main. Build: `mkdir -p dist && cp index.html dist/`
- Deploy: `npx wrangler deploy --assets ./dist --name microempleo`
- Configuración de compatibilidad en wrangler.jsonc. Se conserva la estructura estática para que el build existente siga funcionando.

### Verificación técnica de esta versión
- 20 comprobaciones estáticas y de lógica aprobadas antes del commit 1130494eb3382e185df20c9fadd23cea6ad7aa3e.
- 13 comprobaciones de interacción con DOM simulado aprobadas después de recuperar el HTML guardado: selección de las cinco rutas, enlace directo, cancelación del cambio, cierre, retorno de foco, cálculo y entrada inválida.
- Cinco formularios publicados comprobados mediante Tally; al momento de la revisión no tenían respuestas registradas.
- Pendientes: confirmar build de Cloudflare, abrir la URL pública en navegador, comprobar vista móvil y carga de iframes, realizar un envío controlado autorizado y comprobar la recepción en Tally/Sheets. Las pruebas simuladas no equivalen a validación comercial ni a una prueba end-to-end.
