# Aula Cioratoria · fase 6

GitHub Pages sirve una aplicación estática. Los datos siguen en el navegador. No hay servidor, migración de cuentas, envío de correo ni cobro automático. Usar únicamente datos de prueba. El acceso simulado y las comprobaciones de rol en pantalla no son controles de seguridad de producción.

## Desarrollo

Con Node 24, ejecutar desde la raíz:

- `node build.cjs` comprueba la sintaxis y genera aula.js desde src en orden de dependencia. Publicar el resultado junto con las fuentes. Los scripts conservan el ámbito compartido de la aplicación anterior.
- `node tests/schema.test.cjs` ejecuta la migración en memoria y prueba aprobaciones, restricciones y certificados. No crea archivos de datos.
- Abrir index.html. Los estilos se cargan en orden base y features. Cambiar la versión de los recursos en index.html al publicar cambios.

## Organización

- platform centraliza almacenamiento de sesión, datos locales, documentos IndexedDB y contratos desactivados. state mantiene las claves existentes. access conserva el flujo local con clave de proveedor vacía.
- navigation, workspace, public y bootstrap controlan navegación y arranque. learner, profile y tracking gestionan el aula personal.
- courses, classroom, assignments y forum agrupan formación e interacción.
- speakers, distinctions, applications, verification y documents gestionan acreditación.
- admin, users, events, settings y actions gestionan el panel y sus acciones. fixtures contiene datos iniciales.

## Conexiones futuras

Los métodos de connections rechazan llamadas con INTEGRATION_DISABLED. Ninguna clave privada debe estar en Pages. Las referencias a YouTube y WhatsApp existentes siguen siendo enlaces de usuario. No existe un proceso que consuma outbox.

1. En un servidor separado crear una base SQLite vacía con database/001_initial.sql. Activar foreign_keys en cada conexión. Guardar copias, probar restauración y diseñar migración consentida antes de importar datos. No publicar la base en GitHub.
2. Integrar identidad por correo y Google mediante sesiones de servidor. Asociar provider_id con users. Resolver el rol y la propiedad de cada recurso en servidor. Mantener phone y documentos privados. Solo exponer fichas con permiso y acreditación vigente.
3. Sustituir el almacenamiento local por operaciones de API autorizadas por área. Nunca exponer SQL al cliente. Validar evidencias y aplicar los cambios de estado con auditoría en transacciones. Tratar emisiones como inmutables y gestionar revocaciones por separado.
4. Archivos privados mediante enlaces temporales. Para pagos conservar la revisión manual hasta definir proveedor, importe y moneda. Validar confirmaciones en servidor y evitar duplicados con identificadores únicos.
5. Probar recuperación, certificados y avisos en entorno aislado. Usar plantillas y referencias internas, sin contraseñas ni documentos en outbox. Habilitar cada servicio solo tras autorización. No procesar registros de prueba al activar.
