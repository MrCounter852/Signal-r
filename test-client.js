

import "./signalr-shim.js";
import { hubConnection } from "signalr-no-jquery";


const empresaId = '4cbdd00d-3241-48ab-9056-0a46f6eefdf5';
const usuarioId = '3fb71883-75bd-497b-aaab-52aaf591b0a9';
const sucursalId = '1646b232-9d50-4b5f-9dd9-8af84e84c43b';
const opcionMenu = 'CRM/CentroContacto/Principal';


const baseUrl = 'https://devadmin.sedisolutions.co:444/API_SIS/signalr';


const qs = {
    EmpresaUniqueID: empresaId,
    UsuarioUniqueID: usuarioId,
    SucursalUniqueID: sucursalId,
    OpcionMenu: opcionMenu
};

const connection = hubConnection(baseUrl, {
    useDefaultPath: false,
    qs: qs,
    logging: true
});


const hubProxy = connection.createHubProxy('hubnotificaciones');


hubProxy.on('message', message => {
    console.log("MENSAJE RECIBIDO:", message);
});


connection.start()
    .done(() => {
        console.log("Conectado! ID:", connection.id);
    })
    .fail(err => {
        console.log("NO SE PUDO CONECTAR", err);
    });
