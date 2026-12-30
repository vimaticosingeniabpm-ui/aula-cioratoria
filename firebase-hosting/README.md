# Cioratoria · Aula en Firebase

La carpeta `live/` contiene la versión de Firebase Hosting. El proyecto anterior de la raíz se conserva por separado. El despliegue de Hosting no modifica las reglas de Firestore.

Para revisar la sintaxis desde esta carpeta ejecuta `node --check live/aula.js`. Para publicar desde esta carpeta con una cuenta autorizada usa `firebase deploy --only hosting --project cioratoria-aula`.

## Comprobaciones de la etapa 5

- Una cuenta nueva tiene la campana vacía y puede explorar el catálogo.
- Un evento próximo solo genera avisos para asistentes inscritos. Al cancelar la inscripción desaparece el aviso.
- Tras validar un pago, solo queda la confirmación en la campana. El historial está en Ajustes.
- Las categorías silenciadas se consultan en Silenciadas y no incrementan el contador.
- Verificar el resumen, la campana y los paneles a 360 y 1366 píxeles.
