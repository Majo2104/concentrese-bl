
// ========================================
// RANKING CONCÉNTRESE BL
// ========================================

const selectorModoRanking = document.getElementById("rankingModo");
const selectorNivelRanking = document.getElementById("rankingNivel");
const listaRanking = document.getElementById("listaRanking");
const mensajeRanking = document.getElementById("mensajeRanking");

async function cargarRanking() {

    const modo = selectorModoRanking.value;
    const nivel = selectorNivelRanking.value;

    listaRanking.innerHTML = `
        <tr><td colspan="4">Consultando resultados...</td></tr>
    `;

    mensajeRanking.textContent = "";

    const { data, error } = await supabaseClient
        .from("partidas")
        .select(`
            tiempo_segundos,
            movimientos,
            fecha_partida,
            jugadores(nombre)
        `)
        .eq("modo", modo)
        .eq("nivel", nivel)
        .order("tiempo_segundos", { ascending: true })
        .order("movimientos", { ascending: true })
        .limit(10);

    if (error) {
        console.error("Error en el ranking:", error);

        listaRanking.innerHTML = `
            <tr>
                <td colspan="4">No se pudo cargar el ranking.</td>
            </tr>
        `;

        mensajeRanking.textContent =
            "No fue posible consultar los resultados.";

        return;
    }

    if (!data || data.length === 0) {
        listaRanking.innerHTML = `
            <tr>
                <td colspan="4">Todavía no hay resultados.</td>
            </tr>
        `;
        return;
    }

    const medallas = ["🥇", "🥈", "🥉"];

    listaRanking.innerHTML = data.map((partida, indice) => {

        const nombre = partida.jugadores?.nombre || "Jugador";
        const tiempo = Number(partida.tiempo_segundos) || 0;
        const movimientos = partida.movimientos ?? 0;

        const minutos = Math.floor(tiempo / 60);
        const segundos = tiempo % 60;

        const tiempoFormato =
            `${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;

        const posicion = medallas[indice] || `${indice + 1}°`;

        const clase =
            indice === 0 ? "puesto-oro" :
            indice === 1 ? "puesto-plata" :
            indice === 2 ? "puesto-bronce" : "";

        const nombreSeguro = String(nombre).replace(/[&<>"']/g, caracter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[caracter]);

        return `
            <tr class="${clase}">
                <td class="posicion-ranking">${posicion}</td>
                <td class="nombre-ranking">${nombreSeguro}</td>
                <td>${tiempoFormato}</td>
                <td>${movimientos}</td>
            </tr>
        `;

    }).join("");

    const campeon = data[0].jugadores?.nombre || "Jugador";

    mensajeRanking.innerHTML =
        `👑 ¡El campeón de esta clasificación es <strong>${String(campeon).replace(/[&<>"']/g, caracter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[caracter])}</strong>!`;

}

// Actualizar al cambiar modalidad o dificultad
selectorModoRanking.addEventListener("change", cargarRanking);
selectorNivelRanking.addEventListener("change", cargarRanking);

// Cargar ranking al abrir la página
cargarRanking();
