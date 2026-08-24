# Monopoly de Ventas — versión web corporativa

Esta versión toma como base `monopoly_ventas_windows_v1` y conserva el juego local. En una publicación de Azure Static Web Apps activa sincronización entre computadoras mediante `/api/state`.

## Qué necesitas en Azure

1. Una suscripción de Azure y una Azure Static Web App.
2. Una aplicación de Microsoft Entra ID configurada como proveedor personalizado para **un solo tenant**.
3. En la Static Web App, agrega los Application Settings:
   - `AZURE_CLIENT_ID` = Application (client) ID de la app de Entra.
   - `AZURE_CLIENT_SECRET` = nombre/valor del secreto usado por la configuración del proveedor.
   - `ALLOWED_EMAIL_DOMAIN` = `istmocenter.com`.
   - `AZURE_STORAGE_CONNECTION_STRING` = connection string de una cuenta de Azure Storage.
   - `MONOPOLY_TABLE_NAME` = `MonopolyState` (opcional).
4. Reemplaza `TU_TENANT_ID` en `staticwebapp.config.json` por el Tenant ID de Istmo Center.
5. Publica la carpeta como Static Web App con `api` como ubicación de API.

## Qué hace esta versión

- Obliga a iniciar sesión para entrar al juego.
- Usa Microsoft Entra ID como proveedor.
- El API vuelve a validar que el correo termine en `@istmocenter.com`.
- Los proyectos activos y finalizados se guardan en Azure Table Storage.
- Los navegadores consultan el estado cada 3 segundos para que un supervisor pueda ver cambios de otros equipos.
- Si se abre como archivo local (`file://`) continúa funcionando como antes, usando almacenamiento local.

## Importante sobre permisos por proyecto

Esta primera capa protege el acceso corporativo y centraliza el estado. Antes de usarlo en producción conviene añadir una tabla de membresías para que cada equipo pueda modificar solamente su proyecto y el supervisor tenga acceso a todos.
