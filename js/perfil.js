
// ========================================
// PERFIL DEL JUGADOR - CONCÉNTRESE BL
// ========================================

const botonPerfil = document.getElementById("btnConsultarPerfil");

function tiempoPerfil(segundos) {
    const minutos = Math.floor(segundos / 60);
    const resto = segundos % 60;

    return `${String(minutos).padStart(2, "0")}:${String(resto).padStart(2, "0")}`;
}

function obtenerMejorResultado(partidas, modo) {

    const resultados = partidas.filter(partida => partida.modo === modo);

    if (resultados.length === 0) return null;

    return resultados.sort((a, b) => {
        const diferenciaTiempo =
            Number(a.tiempo_segundos) - Number(b.tiempo_segundos);

        if (diferenciaTiempo !== 0) return diferenciaTiempo;

        return Number(a.movimientos) - Number(b.movimientos);
    })[0];
}

async function cargarPerfil() {

    const jugadorId = sessionStorage.getItem("jugadorId");
    const nombre = sessionStorage.getItem("nombreJugador");

    const nombrePerfil = document.getElementById("nombrePerfil");
    const datosPerfil = document.getElementById("datosPerfil");
    const mensajePerfil = document.getElementById("mensajePerfil");

    datosPerfil.hidden = true;

    if (!jugadorId) {
        nombrePerfil.textContent =
            "Primero debes identificarte y jugar para consultar tu perfil.";

        mensajePerfil.textContent = "";
        return;
    }

    nombrePerfil.textContent = `Perfil de ${nombre || "Jugador"}`;

    mensajePerfil.textContent = "Consultando tus resultados...";

    const { data: partidas, error } = await supabaseClient
        .from("partidas")
        .select("modo, nivel, tiempo_segundos, movimientos")
        .eq("jugador_id", Number(jugadorId));

    if (error) {
        console.error("Error al consultar el perfil:", error);
        mensajePerfil.textContent =
            "No se pudieron consultar tus estadísticas. Verifica los permisos de Supabase.";
        return;
    }

    if (!partidas || partidas.length === 0) {
        mensajePerfil.textContent =
            "Todavía no tienes partidas guardadas.";
        return;
    }

    // Total de partidas
    document.getElementById("totalPartidas").textContent =
        partidas.length;

    // Mejores resultados por modalidad
    const mejorActor = obtenerMejorResultado(partidas, "actores");
    const mejorSerie = obtenerMejorResultado(partidas, "series");

    document.getElementById("mejorActores").textContent =
        mejorActor
            ? tiempoPerfil(Number(mejorActor.tiempo_segundos))
            : "--:--";

    document.getElementById("nivelActores").textContent =
        mejorActor ? `Nivel ${mejorActor.nivel}` : "Sin partidas";

    document.getElementById("mejorSeries").textContent =
        mejorSerie
            ? tiempoPerfil(Number(mejorSerie.tiempo_segundos))
            : "--:--";

    document.getElementById("nivelSeries").textContent =
        mejorSerie ? `Nivel ${mejorSerie.nivel}` : "Sin partidas";

    // Contar modalidades y niveles con resultados
    const marcas = new Set(
        partidas.map(partida => `${partida.modo}-${partida.nivel}`)
    );

    document.getElementById("totalMarcas").textContent =
        marcas.size;

    datosPerfil.hidden = false;

    mensajePerfil.textContent =
        "¡Sigue jugando y mejora tus marcas personales! 💜";
}

if (botonPerfil) {
    botonPerfil.addEventListener("click", cargarPerfil);
}
