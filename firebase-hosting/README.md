# Cioratoria · Aula en Firebase

La carpeta `live/` contiene la versión de Firebase Hosting. El proyecto anterior de la raíz se conserva por separado. El despliegue de Hosting no modifica las reglas de Firestore.

Para revisar la sintaxis desde esta carpeta ejecuta `node --check live/aula.js`. Para publicar desde esta carpeta con una cuenta autorizada usa `firebase deploy --only hosting --project cioratoria-aula`.

## Comprobaciones de la etapa 5

- Una cuenta nueva tiene la campana vacía y puede explorar el catálogo.
- Un evento próximo solo genera avisos para asistentes inscritos. Al cancelar la inscripción desaparece el aviso.
- Tras validar un pago, solo queda la confirmación en la campana. El historial está en Ajustes.
- Las categorías silenciadas se consultan en Silenciadas y no incrementan el contador.
- Verificar el resumen, la campana y los paneles a 360 y 1366 píxeles.

## Comprobaciones de la etapa 6

En cuentas de prueba, comprobar lo siguiente antes de publicar.

- Cambiar el perfil en cada rol. Esperar el aviso de guardado, recargar y comprobar los campos.
- Con las lecciones al 100 % y una evaluación obligatoria por corregir, el curso permanece en la lista activa. Al aprobarla pasa a Finalizados.
- Registrar un pago sin validarlo. Verificar que el curso siga bloqueado, que el aviso abra el pago correspondiente y que el titular sea el mismo en administración.
- Verificar el desbloqueo tras la validación y comprobar por separado el estado de rechazo.
- Probar los enlaces desde la campana hacia el foro, la entrega y el certificado.
- Recorrer los paneles a 320, 390, 768 y 1366 píxeles.
