# Fase 9 · Firebase Authentication en emulador

GitHub Pages conserva cuentas ficticias locales y selector de perfiles. No carga el SDK ni envía correos. No usar datos reales.

- firebase/auth.mjs usa Firebase Auth modular con sesión, verificación, Google, recuperación y reautenticación. Solo conecta a demo-cioratoria en 127.0.0.1:9198. El test inyecta el adaptador en memoria.
- firebase/roles.cjs es una herramienta exclusiva del emulador. El usuario empieza como estudiante. El administrador se identifica por el atributo admin del token renovado. Suspender deshabilita la cuenta y revoca sesiones renovables. La interfaz comprueba al ingresar o recargar. Antes de producción sincronizar el estado activo en Firestore, revalidar permisos en servidor y contemplar tokens aún vigentes.
- El teléfono se conserva durante la sesión de registro. Perfiles y cursos aún no se sincronizan con Firestore. Falta aprovisionar usuarios/{uid} desde servidor.
- Pruebas con Node 24, firebase 13.5.1, firebase-admin 14.7.0, firebase-tools 16.0.1, esbuild 0.28.2 y Playwright Chromium. Con dependencias instaladas ejecutar node build.cjs y firebase emulators:exec --only auth --project demo-cioratoria "node tests/auth.cjs". Google utiliza una credencial sintética. Los enlaces se obtienen del emulador. Antes de conectar configurar proveedores y plantillas con URL de acción y retirar la simulación.


# Aula Cioratoria · fase 8

**Firebase sin conectar.** GitHub Pages sirve el aula con almacenamiento local. El navegador no importa Firebase ni conoce un proyecto. No hay despliegue automático, migración de usuarios, facturación, cuentas reales, mensajes ni cobros. En Administración → Ajustes → Datos y conexiones se muestra el diseño previsto.

## Estructura

- [Modelo documental](firebase/model.cjs) con rutas, identificadores y condiciones de aprobación, publicación y certificación.
- [Reglas Firestore](firebase/firestore.rules), [índices](firebase/firestore.indexes.json) y [reglas de Storage](firebase/storage.rules).
- [Configuración local](firebase.json) sin alias de producción. Emuladores limitados a loopback. Hosting apunta a un paquete separado que se prepara con `node firebase/hosting.cjs` en un directorio public limpio. No se despliega.
- [Pruebas del modelo](tests/model.cjs) y [pruebas de acceso](tests/firestore.cjs). El SQL de database/ queda solo como referencia histórica. No ejecutar migraciones SQL en Firestore.

## Modelo y permisos

Firestore crea sus colecciones al escribir documentos. Los contratos describen lo que se cargará después. Usar marcas de tiempo del servidor, identificadores opacos y un documento por relación, sin listas crecientes.

| Dominio | Documentos y campos principales | Control |
|---|---|---|
| Cuenta | usuarios/{uid} con activo, correo y celular. avisos por usuario con leido, creado, destino | Auth emite el UID y el servidor asigna el atributo admin. Correo verificado y cuenta activa. Solo el dueño marca avisos leídos. |
| Perfil | perfiles/{uid} con nombre, semblanza, temas, trayectoria, publicar | Edición privada del titular. Publicación mínima en directorio solo tras aprobación y consentimiento. Retirar la copia al revocar cualquiera de los dos. |
| Formación | cursos con publicado y titulo. Subcolecciones inscripciones/{uid}, lecciones, actividades | Inscripción activa para contenido. Mantener las soluciones en evaluacionesPrivadas. |
| Aula | progreso, entregas con uid, cursoId, estado y creado | El servidor valida pertenencia, entrega y calificación. |
| Foro | temas y respuestas con uid, texto y creado | Autor autenticado e inscrito o administrador. Inicializar fijado en servidor antes de ordenar por ese campo. Moderación por servidor. |
| Acreditación | solicitudes con uid, estado y creado. Subcolección requisitos con identidad, pago, hojaDeVida y experiencia | Verificar primero identidad y pago. Después revisar trayectoria y video o entrevista. Exigir cuatro confirmaciones con revisor. |
| Distinciones | calificaciones privadas, distinciones públicas, directorio visible | No publicar evidencias ni datos de contacto privados. |
| Certificación | pagos, identidades y certificados con uid. verificar/{codigo} solo lectura individual | Comprobar inscripción, identidad, pago aplicable, lecciones y actividades obligatorias. Generar código aleatorio y proyección mínima. |
| Eventos | eventos con publicado e inicio, asistentes/{uid} | Reservar cupos en transacción. |
| Operaciones | auditoria, configuracion | Lectura administrativa. Sin secretos ni credenciales. |

## Verificación local

Con Node 24 y herramientas locales de Firebase y Java instaladas:

1. `node tests/model.cjs`
2. `firebase emulators:exec --only firestore --project demo-cioratoria "node tests/firestore.cjs"`
3. `node build.cjs` y `node tests/browser.cjs` con Playwright.

Las pruebas usan exclusivamente 127.0.0.1:8188, proyecto ficticio demo-cioratoria y usuarios sintéticos. Se verificaron reglas en el emulador Firestore 1.23.0 con Java 25 en inglés. Los índices compuestos requieren verificación posterior en un entorno de pruebas. Storage se mantiene cerrado salvo lectura de copias públicas. No se probaron servicios reales.

## Antes de conectar

1. Crear proyectos separados de pruebas y producción solo tras autorización. Definir ubicación, presupuestos, retención y respaldos. No incluir claves privadas en Pages.
2. Conectar Auth y reemplazar el selector de roles. Aprovisionar usuarios desde servidor. Aplicar reglas, App Check y pruebas de aislamiento entre cuentas. El acceso simulado actual no protege datos reales.
3. Implementar adaptadores de src/platform.js por área, con paginación y filtros compatibles con reglas. No importar sesiones locales, material de demostración, claves ni información personal sin revisión.
4. Implementar Functions con validación propia de identidad, rol, estado y propiedad. El SDK Admin omite las reglas. Usar transacciones idempotentes y auditoría para pagos, cupos, calificaciones, aprobaciones, moderación y certificados. Las funciones puras del modelo no sustituyen esas comprobaciones.
5. Mediar archivos privados por servidor con enlaces temporales y revisión de tamaño, formato y contenido. Mantener los avisos externos y correos desactivados hasta completar pruebas independientes.
6. Probar restauración y revocación de permisos antes del piloto. Eliminar accesos de demostración antes de admitir datos reales.



## Desarrollo del cliente

Con Node 24, ejecutar desde la raíz:

- `node build.cjs` comprueba la sintaxis y genera aula.js desde src en orden de dependencia. Publicar el resultado junto con las fuentes. Los scripts conservan el ámbito compartido de la aplicación anterior.
- Abrir index.html. Los estilos se cargan en orden base y features. Cambiar la versión de los recursos en index.html al publicar cambios.

## Organización

- platform centraliza almacenamiento de sesión, datos locales, documentos IndexedDB y contratos desactivados. state mantiene las claves existentes. access conserva el flujo local con clave de proveedor vacía.
- navigation, workspace, public y bootstrap controlan navegación y arranque. learner, profile y tracking gestionan el aula personal.
- courses, classroom, assignments y forum agrupan formación e interacción.
- speakers, distinctions, applications, verification y documents gestionan acreditación.
- admin, users, events, settings y actions gestionan el panel y sus acciones. fixtures contiene datos iniciales.

