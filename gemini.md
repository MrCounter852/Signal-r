# Análisis de SignalR y Plan de Modernización para App Móvil

## Contexto

Se necesita integrar una nueva aplicación móvil desarrollada en React Native con el sistema ERP existente. La aplicación móvil requiere funcionalidades de chat y notificaciones en tiempo real.

El problema principal es que el ERP utiliza una versión muy antigua de SignalR (`jquery.signalR-2.4.3.js` para ASP.NET), la cual es incompatible con las librerías modernas de SignalR (`@microsoft/signalr`) que se usan en React Native.

## Archivos Analizados

*   **Chat Frontend:** `C:\Fuentes\ERP\SIS\js\Areas\CRM\CentroContacto\PrincipalController.js`
*   **Chat Backend (API):** `C:\Fuentes\ERP\API_COM\Controllers\ComunicacionesController.cs`
*   **Notificaciones Frontend:** `C:\Fuentes\ERP\SIS\js\Home\BaseMain.js`
*   **Notificaciones Backend (API):** `C:\Fuentes\ERP\API_COM\Controllers\NotificacionesPushController.cs`

## Resumen del Análisis

1.  **Ubicación del Hub de SignalR:** El hub de SignalR no se encuentra en `API_COM` como se pensaba inicialmente. El análisis del frontend (`BaseMain.js`) reveló que el hub se llama `hubNotificaciones` y está alojado en el proyecto `API_SIS`, accesible a través de la URL `.../API_SIS/signalr/`. Este hub centraliza tanto las notificaciones como la comunicación del chat.

2.  **Flujo de Comunicación (Chat):** La comunicación no es directa del cliente al hub.
    *   Un cliente web envía un mensaje a través de una llamada a una API REST estándar en `API_COM`.
    *   `API_COM` procesa y guarda el mensaje.
    *   Posteriormente, el backend (probablemente `API_COM` o un servicio relacionado) se comunica con el `hubNotificaciones` en `API_SIS` para que este distribuya el mensaje a los demás clientes web conectados.

3.  **Complejidad de la Actualización:** Actualizar la versión de SignalR en el backend es **extremadamente complejo y riesgoso**.
    *   **Incompatibilidad total:** Se trata de una migración de `ASP.NET SignalR` a `ASP.NET Core SignalR`, que son frameworks completamente diferentes.
    *   **Impacto masivo:** Requeriría reescribir el hub en `API_SIS` a .NET Core y, más importante, actualizar **todo el código JavaScript** del ERP que interactúa con SignalR, ya que el API del cliente es totalmente distinto y no depende de jQuery.

## Solución Recomendada: Arquitectura de "Puente" (Bridge)

La estrategia más segura y pragmática es crear un microservicio que actúe como intermediario sin modificar el núcleo del ERP.

### Arquitectura Propuesta

1.  **Nuevo Microservicio (Puente):**
    *   Crear un proyecto ligero con **ASP.NET Core Web API**.
    *   Implementar un hub de **ASP.NET Core SignalR** dentro de este nuevo servicio.

2.  **Conexión de la App Móvil:**
    *   La aplicación de React Native se conectará exclusivamente a este nuevo hub moderno.

3.  **Flujo de Comunicación Bidireccional:**
    *   **Móvil -> ERP:**
        1.  La app móvil envía un mensaje a su hub en el servicio "puente".
        2.  El puente recibe el mensaje y lo reenvía al ERP haciendo una llamada HTTP al endpoint existente de la API (`API_COM/.../CuentasMensajeriaMensajesEnviar`).
        3.  El ERP procesa el mensaje como si viniera de un cliente web normal.
    *   **ERP -> Móvil:**
        1.  **ÚNICA MODIFICACIÓN EN EL ERP:** En el backend del ERP (probablemente en `API_COM` donde se gestiona el envío de mensajes), después de enviar la notificación al `hubNotificaciones` local, se debe **agregar una línea de código**.
        2.  Esta nueva línea hará una llamada HTTP POST a un nuevo endpoint en el servicio "puente" (ej. `api/bridge/sendToMobileApp`), pasándole el mensaje.
        3.  El servicio "puente" recibe la llamada y utiliza su hub moderno para enviar el mensaje a los clientes de React Native conectados.

### Ventajas de este Enfoque

*   **Bajo Riesgo:** Mínima intervención en el código legado del ERP.
*   **Tecnología Moderna:** Permite a la app móvil usar librerías actuales y compatibles.
*   **Desacoplamiento:** Mantiene los sistemas aislados y facilita futuras migraciones.

### Estado Actual de la Implementación

El microservicio "ERP Bridge" ha sido completamente implementado y configurado:

*   **Proyecto:** `C:\Fuentes\ERP Bridge\ERP.Puente.Servicio`
*   **Tecnología:** ASP.NET Core 8 Web API con SignalR.
*   **Hub SignalR:** `MobileChatHub` expuesto en `/mobileChatHub`.
    *   Maneja la recepción de mensajes desde la app móvil (`EnviarMensajeHaciaERP`) y los reenvía al ERP vía HTTP POST.
    *   Maneja el envío de mensajes a la app móvil (`ReceiveMessageFromERP`) recibidos desde el ERP vía HTTP POST.
*   **Controlador API:** `BridgeController` expuesto en `api/bridge`.
    *   Endpoint `POST /api/bridge/sendToMobileApp` recibe mensajes del ERP y los distribuye a los clientes móviles conectados a través del `MobileChatHub`.
*   **Configuración:** Se ha configurado `appsettings.json` para gestionar la URL del ERP API, y `Program.cs` para registrar `IHttpClientFactory` y `ILogger` para una gestión eficiente de HTTP y un mejor registro.
*   **Comunicación Bidireccional:** El servicio puente está listo para manejar la comunicación en ambas direcciones entre la app móvil y el ERP.

### Próximos Pasos

El único paso pendiente es realizar la **única modificación necesaria en el backend del ERP** para que se comunique con el servicio puente:

1.  **Modificar `CuentasMensajeriaMensajesController.cs` en `API_COM`:**
    *   Localizar el método `CuentasMensajeriaMensajesEnviar`.
    *   Después de que el mensaje sea procesado y enviado por el ERP (es decir, después de la llamada a `CallService` y si esta fue exitosa), se debe agregar una llamada HTTP POST al endpoint del servicio puente: `http://localhost:5070/api/bridge/sendToMobileApp`.
    *   Se enviará el mismo `jsonPayload` que el ERP procesó, para que el puente lo retransmita a la app móvil.