# Clave web de Aula Cioratoria

El JSON documenta las restricciones aplicadas en Google Cloud a la clave del navegador. Firebase Hosting no aplica este archivo al desplegar. No guardar aquí claves ni copias de credenciales.

La aplicación usa Identity Toolkit para el acceso, Secure Token para renovar sesiones y Firestore para datos. Para desarrollo local usar emuladores. Antes de añadir un dominio, revisar tanto los referentes HTTPS de la clave como los dominios autorizados en Authentication.

## Comprobaciones tras un cambio

- En ambos dominios abrir /ingresar/, comprobar el formulario y la ventana de Google, y revisar /cursos/.
- Con una cuenta de prueba verificar ingreso, renovación de sesión y acceso únicamente al expediente propio.
- Comprobar que Authentication bloquea un referente ajeno. El catálogo público puede seguir disponible. Las reglas de Firestore deben proteger los datos privados de forma independiente.
- Antes de editar, conservar una copia privada de las restricciones. Ante una regresión restaurar únicamente las restricciones anteriores y repetir las comprobaciones.

[Guía de claves de Firebase](https://firebase.google.com/docs/projects/api-keys)
