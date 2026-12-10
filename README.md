# MicroEmpleo 4.1 — negocios y estudiantes
Piloto académico UPAO, Trujillo. Web nativa sin Tally.
## Operación
Dos perfiles públicos: negocio y estudiante. Registro por correo/contraseña, perfiles, catálogo, postulaciones, selección, doble confirmación e historial. Las publicaciones válidas aparecen directamente en catálogo, sin moderación previa. Las antiguas ofertas en revisión pueden publicarse explícitamente por su dueño si aún son futuras. Las ofertas no están verificadas por un tercero.
Negocio y estudiante pueden coordinar por celular tras doble confirmación. Ambos confirman finalización después del horario previsto para marcar el turno completado y evaluar. Antes del inicio, un turno confirmado requiere aceptación de ambas partes para cancelar. Una asignación sin doble confirmación puede rechazarse. La web no resuelve disputas ni procesa pagos.
## Administración
Se ocultó completamente la configuración inicial administrativa de la interfaz pública; no es necesario crear administrador ni configurar ADMIN_TOKEN para registrar cuentas, publicar o completar turnos. Se conservan las rutas administrativas protegidas, las cuentas previas y los datos históricos para soporte futuro, sin promover ni exponer su alta en el frontend. Si existe un administrador autorizado, mantiene su acceso anterior. No se borran ni migran registros v3.
## Despliegue
Cloudflare Worker: https://microempleo.alessandrorr1007.workers.dev/
Build: mkdir -p dist && cp index.html dist/
Deploy: npx wrangler deploy
Conservar wrangler.jsonc, Worker y Durable Object existente. ADMIN_TOKEN es opcional para el recorrido de los dos perfiles públicos.
## Seguridad y límites
PBKDF2 SHA-256 con sal aleatoria, sesiones por hash y cookies HttpOnly Secure SameSite Strict, autorización por rol y propietario, transacciones y rate limit. Catálogo sin teléfonos ni correos. Contacto visible únicamente para las partes de un turno confirmado o completado. No hay verificación de identidad, correo, recuperación automática, resolución de disputas ni moderación automática. Se necesita política operativa de privacidad, retención, prevención de fraude y revisión de ofertas antes del uso comercial.

## Verificación
26/26 comprobaciones de dominio simulado y sintaxis aprobadas. Pendiente despliegue y prueba real de navegador.

## UI/UX 4.4
Rediseño integral de la interfaz con un único sistema visual, buscador en portada, navegación de cuenta privada, catálogo en cuadrícula o lista, estados de carga y reintento, acceso y registro visual por perfil, y área privada con navegación lateral. Sin cambios en API, base de datos ni comandos de Cloudflare. Ejemplo de portada identificado como ilustración, no una oferta real. Validaciones de sintaxis, referencias HTML y rutas de frontend realizadas; pendiente prueba en navegador de producción.
