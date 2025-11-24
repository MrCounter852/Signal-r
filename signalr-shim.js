// signalr-shim.js

const locationShim = {
    protocol: 'https:',
    host: 'localhost',
    search: '',
    hash: '',
    pathname: '/',
    href: 'https://localhost/'
};

// 1. WINDOW SHIM
if (typeof global.window === 'undefined') {
    global.window = global;
}

// Asegurar que window tenga addEventListener (React Native a veces no lo tiene en global)
if (!global.window.addEventListener) {
    global.window.addEventListener = (event, handler) => {
        // console.log(`[Shim] window.addEventListener called for ${event}`);
    };
}
if (!global.window.removeEventListener) {
    global.window.removeEventListener = () => { };
}

// Asegurar location en window
if (!global.window.location) {
    global.window.location = locationShim;
}

// 2. DOCUMENT SHIM
if (typeof global.document === 'undefined') {
    global.document = {
        readyState: 'complete',
        addEventListener: (event, handler) => { },
        removeEventListener: () => { },
        createElement: (tagName) => {
            if (tagName === 'a') {
                return {
                    _href: '',
                    set href(val) {
                        this._href = val;
                        // Lógica simple de parseo para evitar errores en la librería
                        try {
                            if (val && val.startsWith('//')) {
                                val = 'https:' + val;
                            }
                            // En RN no hay URL nativa completa a veces, pero JSCore suele tenerla.
                            // Si falla, usamos valores dummy.
                            if (typeof URL !== 'undefined') {
                                const parsed = new URL(val, 'http://localhost');
                                this.protocol = parsed.protocol;
                                this.host = parsed.host;
                                this.hostname = parsed.hostname;
                                this.port = parsed.port;
                                this.pathname = parsed.pathname;
                                this.search = parsed.search;
                                this.hash = parsed.hash;
                            } else {
                                this.protocol = 'https:';
                                this.host = 'localhost';
                            }
                        } catch (e) {
                            // ignore
                        }
                    },
                    get href() { return this._href; }
                };
            }
            return {};
        },
        location: locationShim,
    };
}

// 3. NAVIGATOR SHIM
if (typeof global.navigator === 'undefined') {
    global.navigator = {
        userAgent: 'react-native',
    };
} else if (!global.navigator.userAgent) {
    global.navigator.userAgent = 'react-native';
}

// 4. XMLHTTPREQUEST SHIM (Solo para Node.js)
// En React Native, XMLHttpRequest YA EXISTE globalmente.
// No necesitamos importarlo. De hecho, el require podría romper el bundler de RN.
if (typeof global.XMLHttpRequest === 'undefined') {
    try {
        // Este bloque solo se ejecutará en Node.js puro si falta XHR.
        // En React Native no entrará aquí.
        global.XMLHttpRequest = require('xmlhttprequest').XMLHttpRequest;
    } catch (e) {
        console.warn("xmlhttprequest module not found. SignalR might fail if it needs XHR.");
    }
}
