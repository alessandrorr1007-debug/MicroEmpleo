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
