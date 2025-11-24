const axios = require("axios");

const empresaId = '4cbdd00d-3241-48ab-9056-0a46f6eefdf5';
const usuarioId = '3fb71883-75bd-497b-aaab-52aaf591b0a9';
const sucursalId = '1646b232-9d50-4b5f-9dd9-8af84e84c43b';
const opcionMenu = 'CRM/CentroContacto/Principal';

const url = `https://devadmin.sedisolutions.co:444/API_SIS/signalr/ping?EmpresaUniqueID=${empresaId}&UsuarioUniqueID=${usuarioId}&SucursalUniqueID=${sucursalId}&OpcionMenu=${opcionMenu}`;

axios.get(url)
    .then(r => console.log("OK:", r.status))
    .catch(err => console.error(err));
