
let cartas = [];
let primeraCarta = null;
let segundaCarta = null;
let bloqueoTablero = false;
let movimientos = 0;
let parejasEncontradas = 0;
let totalParejas = 6;
let tiempoInicio = null;
let cronometro = null;
let tiempoTranscurrido = 0;
let partidaFinalizada = false;

const cantidadesPorNivel = {
    facil: 6,
    medio: 8,
    dificil: 12
};

function mezclar(array) {
    return [...array].sort(() => Math.random() - 0.5);
}

function formatoTiempo(segundos) {
    const minutos = Math.floor(segundos / 60);
    const resto = segundos % 60;

    return (
        String(minutos).padStart(2, "0") +
        ":" +
        String(resto).padStart(2, "0")
    );
}

// ESTILOS DE LA PANTALLA DE VICTORIA
function crearEstilosVictoria() {
    if (document.getElementById("estilosVictoria")) return;

    const estilos = document.createElement("style");
    estilos.id = "estilosVictoria";

    estilos.textContent = `
        #pantallaVictoria {
            position: fixed;
            inset: 0;
            z-index: 99999;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(30, 15, 45, 0.82);
            backdrop-filter: blur(6px);
        }

        #pantallaVictoria[hidden] {
            display: none !important;
        }

        .tarjeta-victoria {
            width: 100%;
            max-width: 440px;
            padding: 32px 24px;
            text-align: center;
            color: #ffffff;
            background: linear-gradient(145deg, #54266F, #3478B8);
            border: 2px solid #B99AD8;
            border-radius: 22px;
            box-shadow: 0 15px 50px rgba(0,0,0,.4);
            animation: aparecerVictoria .45s ease;
        }

        .victoria-corazones {
            font-size: 30px;
            color: #DCC9F0;
            margin: 12px 0;
        }

        .tarjeta-victoria h2 {
            color: #ffffff;
            font-size: 30px;
            margin: 0 0 10px;
        }

        .tarjeta-victoria p {
            margin: 8px 0;
        }

        .datos-victoria {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
            margin: 24px 0;
        }

        .dato-victoria {
            background: rgba(255,255,255,.13);
            border-radius: 12px;
            padding: 15px 8px;
        }

        .dato-victoria span {
            display: block;
            color: #E9DDF5;
            font-size: 13px;
            margin-bottom: 7px;
        }

        .dato-victoria strong {
            display: block;
            color: #ffffff;
            font-size: 25px;
        }

        .estado-guardado {
            font-size: 14px;
            margin: 15px 0;
            color: #E9F5FF;
        }

        .boton-victoria {
            width: 100%;
            padding: 14px;
            border: none;
            border-radius: 12px;
            background: #ffffff;
            color: #54266F;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
        }

        .boton-victoria:hover {
            background: #F1EAF8;
        }

        @keyframes aparecerVictoria {
            from {
                opacity: 0;
                transform: translateY(25px) scale(.95);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }
    `;

    document.head.appendChild(estilos);
}

function iniciarCronometro() {
    clearInterval(cronometro);

    tiempoInicio = Date.now();

    cronometro = setInterval(() => {
        if (partidaFinalizada) return;

        tiempoTranscurrido = Math.floor(
            (Date.now() - tiempoInicio) / 1000
        );

        document.getElementById("tiempo").textContent =
            formatoTiempo(tiempoTranscurrido);

    }, 1000);
}

// =====================================
// INICIAR JUEGO SEGÚN EL MODO ELEGIDO
// =====================================

async function iniciarJuego() {

    const nivel = sessionStorage.getItem("nivelSeleccionado") || "facil";
    const nombre = sessionStorage.getItem("nombreJugador");
    const modo = sessionStorage.getItem("modoSeleccionado") || "actores";

    const cantidad = cantidadesPorNivel[nivel] || 6;

    const tablero = document.getElementById("tablero");
    const mensaje = document.getElementById("mensajeJuego");

    try {

        clearInterval(cronometro);

        const victoriaAnterior = document.getElementById("pantallaVictoria");

        if (victoriaAnterior) {
            victoriaAnterior.hidden = true;
        }

        partidaFinalizada = false;

        mensaje.textContent = modo === "series"
            ? "Cargando carteles de las series..."
            : "Cargando fotografías de los actores...";

        // Seleccionar tabla según el modo
        const tabla = modo === "series" ? "series" : "actores";

        const { data: elementos, error } = await supabaseClient
            .from(tabla)
            .select("id, nombre, foto_url")
            .eq("activo", true);

        if (error) throw error;

        if (!elementos || elementos.length < cantidad) {
            throw new Error(
                `Necesitas registrar al menos ${cantidad} ${
                    modo === "series" ? "series" : "actores"
                } activos.`
            );
        }

        // Seleccionar imágenes aleatorias
        const seleccionados = mezclar(elementos).slice(0, cantidad);

        // Crear dos cartas por cada elemento
        cartas = mezclar(
            seleccionados.flatMap(elemento => [
                { ...elemento, identificador: elemento.id },
                { ...elemento, identificador: elemento.id }
            ])
        );

        // Reiniciar estadísticas
        movimientos = 0;
        parejasEncontradas = 0;
        totalParejas = cantidad;
        primeraCarta = null;
        segundaCarta = null;
        bloqueoTablero = false;
        tiempoTranscurrido = 0;

        document.getElementById("movimientos").textContent = "0";
        document.getElementById("parejas").textContent = `0/${cantidad}`;
        document.getElementById("tiempo").textContent = "00:00";

        document.getElementById("saludoJugador").textContent =
            `Jugador: ${nombre} · Nivel: ${nivel} · Modo: ${
                modo === "series" ? "Series BL" : "Actores BL"
            }`;

        tablero.innerHTML = "";

        tablero.style.gridTemplateColumns =
            cantidad === 12
                ? "repeat(6, minmax(0, 1fr))"
                : "repeat(4, minmax(0, 1fr))";

        // Crear las tarjetas
        cartas.forEach(elemento => {

            const carta = document.createElement("button");

            carta.type = "button";
            carta.className = "carta";
            carta.dataset.actor = elemento.identificador;
            carta.setAttribute("aria-label", "Carta oculta");

            carta.innerHTML = `
                <div class="carta-interior">

                    <div class="carta-frente">
                        <strong>BL</strong>
                        <small>MEMORY</small>
                    </div>

                    <div class="carta-reverso">
                        <img src="${elemento.foto_url}"
                             alt="${elemento.nombre}"
                             loading="lazy">
                    </div>

                </div>
            `;

            carta.addEventListener("click", () => voltearCarta(carta));

            tablero.appendChild(carta);
        });

        document.getElementById("pantallaInicio").hidden = true;
        document.getElementById("pantallaJuego").hidden = false;

        mensaje.textContent =
            "Selecciona dos cartas para encontrar una pareja.";

        iniciarCronometro();

    } catch (error) {

        console.error("Error al iniciar el juego:", error);

        alert("No se pudo iniciar la partida:\n" + error.message);

        mensaje.textContent = "No se pudo cargar el tablero.";
    }
}

// =====================================
// VOLTEAR CARTAS
// =====================================

function voltearCarta(carta) {

    if (
        partidaFinalizada ||
        bloqueoTablero ||
        carta.classList.contains("volteada") ||
        carta.classList.contains("encontrada")
    ) {
        return;
    }

    carta.classList.add("volteada");
    carta.setAttribute("aria-label", "Carta descubierta");

    if (!primeraCarta) {
        primeraCarta = carta;
        return;
    }

    segundaCarta = carta;

    movimientos++;

    document.getElementById("movimientos").textContent = movimientos;

    comprobarPareja();
}

// =====================================
// COMPROBAR PAREJAS
// =====================================

function comprobarPareja() {

    const esPareja =
        primeraCarta.dataset.actor === segundaCarta.dataset.actor;

    if (esPareja) {

        primeraCarta.classList.add("encontrada");
        segundaCarta.classList.add("encontrada");

        primeraCarta.disabled = true;
        segundaCarta.disabled = true;

        parejasEncontradas++;

        document.getElementById("parejas").textContent =
            `${parejasEncontradas}/${totalParejas}`;

        reiniciarSeleccion();

        if (parejasEncontradas >= totalParejas) {
            finalizarJuego();
        }

    } else {

        bloqueoTablero = true;

        setTimeout(() => {

            primeraCarta.classList.remove("volteada");
            segundaCarta.classList.remove("volteada");

            primeraCarta.setAttribute("aria-label", "Carta oculta");
            segundaCarta.setAttribute("aria-label", "Carta oculta");

            reiniciarSeleccion();

        }, 900);
    }
}

function reiniciarSeleccion() {
    primeraCarta = null;
    segundaCarta = null;
    bloqueoTablero = false;
}

// =====================================
// FINALIZAR Y GUARDAR PARTIDA
// =====================================


async function finalizarJuego() {

    if (partidaFinalizada) return;

    partidaFinalizada = true;

    tiempoTranscurrido = Math.floor(
        (Date.now() - tiempoInicio) / 1000
    );

    clearInterval(cronometro);
    cronometro = null;

    document.getElementById("tiempo").textContent =
        formatoTiempo(tiempoTranscurrido);

    const nombre = sessionStorage.getItem("nombreJugador");
    const jugadorId = sessionStorage.getItem("jugadorId");
    const nivel = sessionStorage.getItem("nivelSeleccionado");
    const modo = sessionStorage.getItem("modoSeleccionado") || "actores";

    let estadoGuardado = "No se pudo guardar el resultado.";
    let estadoRecord = "";

    try {

        if (!jugadorId) {
            throw new Error("No se encontró el identificador del jugador.");
        }

        // Consultar el mejor resultado anterior del jugador
        const { data: anteriores, error: errorConsulta } =
            await supabaseClient
                .from("partidas")
                .select("tiempo_segundos, movimientos")
                .eq("jugador_id", Number(jugadorId))
                .eq("nivel", nivel)
                .eq("modo", modo)
                .order("tiempo_segundos", { ascending: true })
                .order("movimientos", { ascending: true })
                .limit(1);

        let esNuevoRecord = false;

        if (errorConsulta) {
            console.error("No se pudo consultar el récord anterior:", errorConsulta);
            estadoRecord = "No fue posible comprobar tu récord personal.";
        } else if (!anteriores || anteriores.length === 0) {

            // Primera partida en esta modalidad y dificultad
            esNuevoRecord = true;

        } else {

            const mejorAnterior = anteriores[0];

            esNuevoRecord =
                tiempoTranscurrido < Number(mejorAnterior.tiempo_segundos) ||
                (
                    tiempoTranscurrido === Number(mejorAnterior.tiempo_segundos) &&
                    movimientos < Number(mejorAnterior.movimientos)
                );
        }

        // Guardar la nueva partida
        const { error } = await supabaseClient
            .from("partidas")
            .insert([{
                jugador_id: Number(jugadorId),
                nivel: nivel,
                modo: modo,
                tiempo_segundos: tiempoTranscurrido,
                movimientos: movimientos
            }]);

        if (error) throw error;

        estadoGuardado = "✓ Tu resultado se guardó correctamente.";

        if (estadoRecord !== "") {
            // Se conserva el mensaje de error de consulta.
        } else if (esNuevoRecord) {
            estadoRecord = "🏆 ¡NUEVO RÉCORD PERSONAL! ¡Superaste tu mejor marca!";
        } else {
            estadoRecord = "¡Muy bien! Sigue intentando superar tu mejor marca.";
        }

        // Actualizar el ranking si está disponible
        if (typeof cargarRanking === "function") {
            cargarRanking();
        }

    } catch (error) {

        console.error("Error al guardar la partida:", error);

        estadoGuardado = "⚠ La partida terminó, pero no se pudo guardar.";
        estadoRecord = "";
    }

    mostrarVictoria(nombre, estadoGuardado, estadoRecord);
}


// =====================================
// MOSTRAR PANTALLA DE VICTORIA
// =====================================


function mostrarVictoria(nombre, estadoGuardado, estadoRecord = "") {

    crearEstilosVictoria();

    let pantalla = document.getElementById("pantallaVictoria");

    if (!pantalla) {
        pantalla = document.createElement("div");
        pantalla.id = "pantallaVictoria";
        document.body.appendChild(pantalla);
    }

    const nombreSeguro = String(nombre || "Jugador").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);

    pantalla.innerHTML = `
        <div class="tarjeta-victoria">

            <div class="victoria-corazones">♥ ♥ ♥</div>

            <h2>¡FELICIDADES!</h2>

            <p>¡${nombreSeguro}!</p>

            <p>¡Encontraste todas las parejas!</p>

            <div class="datos-victoria">

                <div class="dato-victoria">
                    <span>TIEMPO</span>
                    <strong>${formatoTiempo(tiempoTranscurrido)}</strong>
                </div>

                <div class="dato-victoria">
                    <span>MOVIMIENTOS</span>
                    <strong>${movimientos}</strong>
                </div>

            </div>

            <p>Parejas encontradas: ${parejasEncontradas}/${totalParejas}</p>

            <p class="estado-guardado">${estadoGuardado}</p>

            ${estadoRecord ? `
                <p class="mensaje-record">${estadoRecord}</p>
            ` : ""}

            <button class="boton-victoria" id="btnVictoriaInicio">
                VOLVER AL INICIO
            </button>

        </div>
    `;

    pantalla.hidden = false;

    document.getElementById("btnVictoriaInicio")
        .addEventListener("click", volverAlInicio);
}

// =====================================
// VOLVER AL INICIO
// =====================================

function volverAlInicio() {

    clearInterval(cronometro);
    cronometro = null;

    const pantalla = document.getElementById("pantallaVictoria");

    if (pantalla) {
        pantalla.hidden = true;
    }

    document.getElementById("pantallaJuego").hidden = true;
    document.getElementById("pantallaInicio").hidden = false;
}

const botonVolver = document.getElementById("btnVolver");

if (botonVolver) {
    botonVolver.addEventListener("click", volverAlInicio);
}
