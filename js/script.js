// ==========================
// MENÚ HAMBURGUESA
// ==========================

// Seleccionamos el botón del menú.
const botonMenu = document.querySelector(".menu-toggle");

// Seleccionamos el menú de navegación.
const menu = document.querySelector("nav");

// Cuando el usuario hace clic en el botón...
botonMenu.addEventListener("click", function () {

    // Agregamos o quitamos la clase "activo".
    menu.classList.toggle("activo");

    // Actualizamos aria-expanded para accesibilidad.
    const abierto = menu.classList.contains("activo");
    botonMenu.setAttribute("aria-expanded", abierto);
    
});


// ==========================
// MODO OSCURO
// ==========================

const botonTema = document.querySelector(".tema-toggle");
const iconoTema = botonTema.querySelector("i");

// Aplica el tema y actualiza el botón (icono y texto accesible).
function aplicarTema(oscuro) {
    document.body.classList.toggle("modo-oscuro", oscuro);
    botonTema.setAttribute("aria-pressed", oscuro);
    botonTema.setAttribute("aria-label", oscuro ? "Activar modo claro" : "Activar modo oscuro");
    iconoTema.className = oscuro ? "fa-solid fa-sun" : "fa-solid fa-moon";
}

// Tema inicial: el guardado por la persona o, si no hay, el del sistema.
let temaGuardado = null;
try {
    temaGuardado = localStorage.getItem("tema");
} catch (e) {}

const sistemaOscuro = window.matchMedia("(prefers-color-scheme: dark)").matches;
aplicarTema(temaGuardado ? temaGuardado === "oscuro" : sistemaOscuro);

// Al hacer clic, cambiamos de tema y lo recordamos.
botonTema.addEventListener("click", function () {
    const oscuro = !document.body.classList.contains("modo-oscuro");
    aplicarTema(oscuro);
    try {
        localStorage.setItem("tema", oscuro ? "oscuro" : "claro");
    } catch (e) {}
});

// ==========================
// SERVICE WORKER (PWA)
// ==========================

if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
        navigator.serviceWorker
            .register("./sw.js")
            .then(function (reg) {
                console.log("SW registrado, scope:", reg.scope);
            })
            .catch(function (err) {
                console.error("Error registrando SW:", err);
            });
    });
}