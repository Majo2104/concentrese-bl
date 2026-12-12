
console.log("REGISTRO.JS CARGADO CORRECTAMENTE");

// =====================================
// SELECCIÓN DEL MODO DE JUEGO
// =====================================

const botonesModo = document.querySelectorAll(".modo");

let modoSeleccionado = "actores";

botonesModo.forEach((boton) => {
    boton.addEventListener("click", () => {

        botonesModo.forEach((item) => {
            item.classList.remove("seleccionado");
        });

        boton.classList.add("seleccionado");

        modoSeleccionado = boton.dataset.modo;

        console.log("Modo seleccionado:", modoSeleccionado);
    });
});

// =====================================
// SELECCIÓN DE DIFICULTAD
// =====================================

const botonesNivel = document.querySelectorAll(".nivel");

let nivelSeleccionado = "facil";

botonesNivel.forEach((boton) => {
    boton.addEventListener("click", () => {

        botonesNivel.forEach((item) => {
            item.classList.remove("seleccionado");
        });

        boton.classList.add("seleccionado");

        nivelSeleccionado = boton.dataset.nivel;

        console.log("Dificultad seleccionada:", nivelSeleccionado);
    });
});

// =====================================
// REGISTRO DEL JUGADOR
// =====================================

const botonComenzar = document.getElementById("btnComenzar");
const campoNombre = document.getElementById("nombreJugador");

if (botonComenzar && campoNombre) {

    botonComenzar.addEventListener("click", async () => {

        const nombre = campoNombre.value.trim();

        if (nombre.length < 2) {
            alert("Escribe un nombre de al menos 2 caracteres.");
            campoNombre.focus();
            return;
        }

        if (typeof supabaseClient === "undefined") {
            alert("No se pudo conectar con Supabase. Revisa la configuración.");
            return;
        }

        botonComenzar.disabled = true;
        botonComenzar.textContent = "REGISTRANDO...";

        try {

            const { data, error } = await supabaseClient
                .from("jugadores")
                .insert([{ nombre: nombre }])
                .select("id, nombre")
                .single();

            if (error) throw error;

            // Guardar información del jugador
            sessionStorage.setItem("jugadorId", data.id);
            sessionStorage.setItem("nombreJugador", data.nombre);

            // Guardar modo y dificultad
            sessionStorage.setItem("nivelSeleccionado", nivelSeleccionado);
            sessionStorage.setItem("modoSeleccionado", modoSeleccionado);

            console.log("Jugador registrado:", data);
            console.log("Modo:", modoSeleccionado);
            console.log("Nivel:", nivelSeleccionado);

            // Iniciar el tablero
            await iniciarJuego();

        } catch (error) {

            console.error("Error:", error);
            alert("Error al registrar: " + error.message);

        } finally {

            botonComenzar.disabled = false;
            botonComenzar.innerHTML = 'COMENZAR PARTIDA <span>→</span>';
        }
    });
}
