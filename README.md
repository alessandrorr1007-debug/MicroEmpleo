# MicroEmpleo 4.0 — marketplace laboral
Piloto académico UPAO, Customer Development. Trujillo, Perú.
## Arquitectura
Frontend nativo index.html; worker.js y market.js; Durable Object MicroStore existente (SQLite-backed storage). No Tally ni servicios externos en la interfaz. Se mantienen las claves de datos v3 y API de seguimiento histórica, sin migrar registros a cuentas. Nuevas claves m: aisladas. Los registros históricos no se muestran en el panel v4; el registro nuevo por código se deshabilita. El catálogo muestra solamente ofertas revisadas.
## Despliegue
Conservar wrangler.jsonc y el Worker existente. Build: mkdir -p dist && cp index.html dist/
Deploy: npx wrangler deploy
URL: https://microempleo.alessandrorr1007.workers.dev/
Configurar ADMIN_TOKEN como secreto de Cloudflare (32+ caracteres). No se incluye en GitHub. En la pantalla Ingresar, abrir Configuración inicial del administrador, introducir correo propio, contraseña única de al menos 12 caracteres y el secreto. Solo se crea una cuenta admin. Después se accede con correo y contraseña. El secreto se usa también para habilitar altas del piloto y las rutas históricas de administración.
## Recorridos
Negocio: cuenta, perfil, publicación pendiente, moderación por admin, lista de postulantes, selección, confirmación, historial, valoración. Estudiante: cuenta, perfil, catálogo con filtros, postulación, retiro pendiente, confirmación, historial, valoración. Admin: cuenta inicial protegida, revisión, aprobación/rechazo, cancelación y finalización después de la hora de término con doble confirmación, métricas y contactos operativos. Una oferta cubre un estudiante. Se bloquea selección solapada. No hay cobros ni empleos garantizados.
## Seguridad y límites
PBKDF2 SHA-256 con 100 000 iteraciones y sal aleatoria; sesión opaca aleatoria de 256 bits, almacenada por hash, cookie Secure HttpOnly SameSite Strict de 7 días, revocación al ingresar o salir. Autorización por rol y propietario en servidor, validación de entrada, rate limit por IP, transacciones. Datos privados no se incluyen en catálogo. Los contactos se muestran solo a admin; postulantes muestran nombre, zona y descripción al negocio dueño de la oferta. Sin credenciales en GitHub. Capacidad 500 usuarios, 300 ofertas y 50 postulaciones por oferta. No verificación de correo, recuperación automática, MFA, borrado de cuenta desde UI ni políticas formales de retención. Requiere revisión de privacidad, seguridad, contacto operativo y validación comercial antes de producción. No se migran datos de Tally/Sheets ni se crean ofertas ficticias.
## Verificación
Pruebas de dominio en almacenamiento simulado; validar publicación en Cloudflare y probar flujo de tres cuentas y revisión de seguridad antes del uso real.

Resultado de esta ejecución: 36/36 comprobaciones aprobadas (lógica de dominio con almacenamiento y criptografía simulados, sintaxis e identificadores HTML). No se ejecutaron registros reales ni pruebas del runtime público.
