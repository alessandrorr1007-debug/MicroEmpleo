# MicroEmpleo 3.0 — portal web nativo
Piloto académico Customer Development, UPAO, Trujillo.
## Arquitectura
HTML/CSS/JavaScript propio (index.html) + Cloudflare Worker (worker.js) + Durable Object SQLite-backed KV (MicroStore). Sin Tally en la interfaz ni dependencias frontend. Los formularios históricos Tally permanecen independientes y no se migran ni eliminan. El equipo coordina manualmente las coincidencias.
## Despliegue
Cloudflare Worker existente: https://microempleo.alessandrorr1007.workers.dev/
Build: `mkdir -p dist && cp index.html dist/`
Deploy recomendado: `npx wrangler deploy` (wrangler.jsonc define assets, binding, worker y migración SQLite v1). El comando anterior con --assets ./dist --name microempleo puede funcionar, pero usar la configuración del repositorio evita ambigüedades.
En Cloudflare > Workers & Pages > microempleo > Settings > Variables and Secrets, crear secreto ADMIN_TOKEN con una clave aleatoria de 32 caracteres como mínimo, no publicarla ni guardarla en GitHub. Aplicar y verificar despliegue. Por seguridad, no se aceptan nuevos registros hasta configurar esta clave. La ruta /api/health muestra versión, almacenamiento y si acepta registros, sin exponer datos.
## Operación
Negocios registran actividad, zona, fecha/hora, duración y remuneración. Estudiantes registran actividad y disponibilidad. Se entrega un código privado aleatorio; se conserva solo su hash. Mi turno permite seguimiento, cancelación de registro pendiente, confirmación individual, evaluación tras completar y eliminación de registros no activos. El equipo accede desde Panel de gestión mediante ADMIN_TOKEN y coordina manualmente una asignación. Dos confirmaciones son necesarias; completar requiere que el turno termine. No hay pagos, vacantes ficticias ni notificaciones automáticas. Una inscripción admite una asignación; para otra se crea un registro nuevo. Capacidad piloto: 500 registros.
## Seguridad y límites
Validación servidor, código aleatorio de 128 bits, autenticación administrativa por secreto (no en el frontend), comparación de hash, límites por IP, transacciones de almacenamiento, CSP, respuestas API sin caché, sin datos en el repositorio, sin credenciales en URL. No hay recuperación automática de códigos, identidad verificada, pago, geolocalización, ni calendario de múltiples turnos. Requiere auditoría, política de retención y canal de privacidad antes de uso comercial. Los datos anteriores en Tally/Sheets no se sincronizan con la nueva base.
## Pruebas
Pruebas de dominio con almacenamiento simulado: registro de ambos perfiles, acceso con código, autorización, asignación, confirmación doble, finalización, feedback y eliminación, casos inválidos. No equivalen a prueba del runtime de Cloudflare ni a validación con usuarios reales. Comprobar deploy, GET /api/health, registros controlados y flujo completo con el equipo.
