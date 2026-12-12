// ==========================================
// Service Worker - Gestionador de Mensajes
// Versión del caché
// ==========================================

const CACHE = "gestionador-v6";

// Archivos que se guardarán para usar sin Internet
const ARCHIVOS = [
    "./",
    "./index.html",
    "./manifest.json",
    "./LogoGDM.jpeg",
    "./Contactos.html",
    "./formularios.html",
    "./estilos.css",
    "./qrcode.min.js",
    "./Home.html",
    "./Mensajes Pitch.html",
    "./Salientes.html"

];

// ==========================================
// Instalación
// ==========================================

self.addEventListener("install", event => {

    console.log("Service Worker instalado.");

    self.skipWaiting();

    event.waitUntil(

        caches.open(CACHE)

        .then(cache => {

            return cache.addAll(ARCHIVOS);

        })

    );

});

// ==========================================
// Activación
// Elimina cachés antiguas
// ==========================================

self.addEventListener("activate", event => {

    console.log("Service Worker activado.");

    event.waitUntil(

        caches.keys().then(keys => {

            return Promise.all(

                keys.map(key => {

                    if (key !== CACHE) {
                        console.log("Eliminando caché:", key);
                        return caches.delete(key);
                    }

                })

            );

        })

    );

    self.clients.claim();

});

// ==========================================
// Peticiones
// Busca primero en caché.
// Si no existe, va a Internet.
// ==========================================

self.addEventListener("fetch", event => {
    const esArchivoActualizable =
        event.request.destination === "document" ||
        event.request.destination === "script" ||
        event.request.destination === "style";

    event.respondWith(
        esArchivoActualizable
            ? fetch(event.request)
                .then(response => {
                    if (response.ok) {
                        const copia = response.clone();
                        caches.open(CACHE).then(cache => cache.put(event.request, copia));
                    }

                    return response;
                })
                .catch(() => caches.match(event.request))
            : caches.match(event.request)
                .then(response => response || fetch(event.request))
    );
});