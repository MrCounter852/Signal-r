const signalR = require('signalr-client');

const empresaId = '4cbdd00d-3241-48ab-9056-0a46f6eefdf5';
const usuarioId = '3fb71883-75bd-497b-aaab-52aaf591b0a9';
const sucursalId = '1646b232-9d50-4b5f-9dd9-8af84e84c43b';
const opcionMenu = 'CRM/CentroContacto/Principal';

const baseUrl = 'https://devadmin.sedisolutions.co:444/API_SIS/signalr';
const fullUrl = `${baseUrl}?EmpresaUniqueID=${empresaId}&UsuarioUniqueID=${usuarioId}&SucursalUniqueID=${sucursalId}&OpcionMenu=${opcionMenu}`;

const hubName = "hubnotificaciones";

const client = new signalR.client(
    fullUrl,
    [hubName],
    2,
    true
);

console.log("⏳ Conectando a SignalR...");

// HANDLERS DE ESTADO
client.serviceHandlers.connected = function () {
    console.log("✅ Conectado a SignalR");
};

client.serviceHandlers.reconnected = function () {
    console.log("🔄 Reconectado a SignalR");
};

client.serviceHandlers.disconnected = function () {
    console.log("❌ Desconectado");
};

client.serviceHandlers.reconnecting = function () {
    console.log("⏳ Intentando reconectar...");
};

client.serviceHandlers.connectionLost = function (err) {
    console.log("⚠️ Conexión perdida:", err);
};

client.serviceHandlers.onerror = function (err) {
    console.log("❌ Error:", err);
};

// MENSAJES DEL SERVIDOR
client.on(hubName, "SincronizarOpcionMenuEmpresa", function (data) {
    console.log("📩 Mensaje recibido:", data);
});
