// 1. Nombre y versión de la caché
// (subí el número cada vez que cambies archivos)
const CACHE_NAME = "mi-portfolio-v2";

// 2. Archivos principales que queremos guardar
// Ojo: si alguno de estos paths da 404, el SW no se instala.
const ARCHIVOS_CACHE = [
    "./",
    "./index.html",
    "./manifest.json",
    "./css/estilos.css",
    "./js/script.js",
    "./img/icons/icon-192.png",
    "./img/icons/icon-512.png"
];

// 3. Dominios externos que también queremos cachear
// (fuentes e íconos que se cargan desde un CDN)
const ORIGENES_EXTERNOS = [
    "fonts.googleapis.com",
    "fonts.gstatic.com",
    "cdnjs.cloudflare.com",
    "cdn.jsdelivr.net"
];

// 4. Evento INSTALL: instalación del Service Worker
self.addEventListener("install", (event) => {

    // Abrimos la caché y guardamos los archivos
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(ARCHIVOS_CACHE);
            })
    );

    // Activamos el nuevo Service Worker sin esperar
    self.skipWaiting();
});

// 5. Evento ACTIVATE: activación del Service Worker
self.addEventListener("activate", (event) => {

    // Eliminamos las cachés de versiones anteriores
    event.waitUntil(
        caches.keys().then((nombresCache) => {
            return Promise.all(
                nombresCache.map((nombre) => {
                    if (nombre !== CACHE_NAME) {
                        return caches.delete(nombre);
                    }
                })
            );
        })
    );

    // El Service Worker comienza a controlar las páginas abiertas
    self.clients.claim();
});

// 6. Evento FETCH: interceptamos las solicitudes
self.addEventListener("fetch", (event) => {

    const url = new URL(event.request.url);
    const mismoOrigen = url.origin === self.location.origin;
    const esCDN = ORIGENES_EXTERNOS.includes(url.hostname);

    // Solo trabajamos con solicitudes GET de nuestro sitio o de los CDN permitidos
    if (event.request.method !== "GET" || (!mismoOrigen && !esCDN)) {
        return;
    }

    // Para las páginas HTML, intentamos primero acceder a Internet
    if (event.request.mode === "navigate") {

        event.respondWith(
            fetch(event.request)
                .then((respuesta) => {

                    // Guardamos la respuesta si fue correcta
                    if (respuesta.ok) {
                        const copia = respuesta.clone();

                        caches.open(CACHE_NAME).then((cache) => {
                            cache.put(event.request, copia);
                        });
                    }

                    return respuesta;
                })
                .catch(async () => {

                    // Si no hay Internet, buscamos el portfolio en caché
                    return (
                        await caches.match(event.request) ||
                        await caches.match("./index.html") ||
                        await caches.match("./")
                    );
                })
        );

        return;
    }

    // Para CSS, JavaScript, imágenes, fuentes e íconos:
    // primero buscamos en la caché
    event.respondWith(
        caches.match(event.request).then((respuestaCache) => {

            // Si existe en caché, la devolvemos
            if (respuestaCache) {
                return respuestaCache;
            }

            // Si no existe, intentamos descargarla
            return fetch(event.request).then((respuesta) => {

                // Guardamos una copia si fue correcta
                // (las respuestas "opaque" son las de CDN sin CORS)
                if (respuesta.ok || respuesta.type === "opaque") {
                    const copia = respuesta.clone();

                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, copia);
                    });
                }

                return respuesta;
            });
        })
    );
});