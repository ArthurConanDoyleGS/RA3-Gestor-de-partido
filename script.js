/**
 * GESTOR DE PARTIT AMISTÓS - VERSIÓ SIMPLIFICADA
 * Flux: Afegir jugador → Registrar gol (equip, jugador, minut)
 * 
 * @author Adria Gibert
 * @version 2.0
 * @date 2026-02-10
 */

// ==================================================
// VARIABLES GLOBALS
// ==================================================
let golesLocal = 0;
let golesVisitante = 0;
let partidoIniciado = false;
let jugadores = [];
let registroGoles = [];

// Elements del DOM
const elementos = {
    // Marcador
    golesLocal: document.getElementById('golesLocal'),
    golesVisitante: document.getElementById('golesVisitante'),
    mensaje: document.getElementById('mensaje'),
    btnReset: document.getElementById('btnReset'),
    
    // Jugadors
    formJugador: document.getElementById('formJugador'),
    nombreJugador: document.getElementById('nombreJugador'),
    listaJugadores: document.getElementById('listaJugadores'),
    mensajeVacio: document.getElementById('mensajeVacio'),
    
    // Gols
    formGol: document.getElementById('formGol'),
    equipoGol: document.getElementById('equipoGol'),
    jugadorGol: document.getElementById('jugadorGol'),
    minutoGol: document.getElementById('minutoGol'),
    listaGoles: document.getElementById('listaGoles'),
    mensajeSinGoles: document.getElementById('mensajeSinGoles'),
    
    // Feedback
    feedback: document.getElementById('feedback')
};

// ==================================================
// INICIALITZACIÓ
// ==================================================
document.addEventListener('DOMContentLoaded', () => {
    // Esdeveniments
    elementos.btnReset.addEventListener('click', reiniciarMarcador);
    elementos.formJugador.addEventListener('submit', (e) => {
        e.preventDefault();
        afegirJugador();
    });
    elementos.formGol.addEventListener('submit', (e) => {
        e.preventDefault();
        registrarGol();
    });
    elementos.equipoGol.addEventListener('change', actualitzarSelectJugadors);
    
    // Carregar estat inicial
    actualitzarMarcador();
    mostrarLlistaJugadors();
    mostrarHistorialGols();
    
    // Focus inicial
    elementos.nombreJugador.focus();
});

// ==================================================
// MARCADOR
// ==================================================
/**
 * Reinicia el marcador i totes les dades
 */
function reiniciarMarcador() {
    if (partidoIniciado && !confirm('Estàs segur que vols reiniciar el marcador?')) {
        return;
    }
    
    golesLocal = 0;
    golesVisitante = 0;
    partidoIniciado = false;
    registroGoles = [];
    
    actualitzarMarcador();
    mostrarHistorialGols();
    mostrarFeedback('🔄 Marcador reiniciat', 'exito');
}

/**
 * Actualitza el marcador visual i l'estat del partit
 */
function actualitzarMarcador() {
    elementos.golesLocal.textContent = golesLocal;
    elementos.golesVisitante.textContent = golesVisitante;
    
    elementos.mensaje.className = 'mensaje-estado';
    
    if (!partidoIniciado) {
        elementos.mensaje.textContent = '🏆 El partit encara no ha començat';
        elementos.mensaje.style.backgroundColor = 'rgba(236, 239, 241, 0.5)';
        elementos.mensaje.style.color = '#7f8c8d';
    } else if (golesLocal === golesVisitante) {
        elementos.mensaje.textContent = `🤝 Empat ${golesLocal}-${golesVisitante}`;
        elementos.mensaje.classList.add('empate');
    } else if (golesLocal > golesVisitante) {
        elementos.mensaje.textContent = `🟢 Guanya Local ${golesLocal}-${golesVisitante}`;
        elementos.mensaje.classList.add('local');
    } else {
        elementos.mensaje.textContent = `🔴 Guanya Visitant ${golesLocal}-${golesVisitante}`;
        elementos.mensaje.classList.add('visitante');
    }
}

// ==================================================
// GESTIÓ DE JUGADORS
// ==================================================
/**
 * Afegeix un nou jugador a la llista
 */
function afegirJugador() {
    const nom = elementos.nombreJugador.value.trim();
    
    // Validar nom buit
    if (!nom) {
        mostrarFeedback('❌ El nom no pot estar buit', 'error');
        return;
    }
    
    // Validar longitud mínima
    if (nom.length < 2) {
        mostrarFeedback('⚠️ Mínim 2 caràcters', 'warning');
        return;
    }
    
    // Validar duplicats (case-insensitive)
    const nomNormalitzat = nom.toLowerCase();
    const existeix = jugadores.some(j => j.nom.toLowerCase() === nomNormalitzat);
    
    if (existeix) {
        mostrarFeedback(`⚠️ "${nom}" ja existeix`, 'warning');
        return;
    }
    
    // Afegir jugador
    jugadores.push({
        id: Date.now(),
        nom: nom,
        data: new Date().toLocaleDateString('ca-ES')
    });
    
    // Netejar i actualitzar
    elementos.nombreJugador.value = '';
    mostrarLlistaJugadors();
    actualitzarSelectJugadors();
    mostrarFeedback(`✅ "${nom}" afegit`, 'exito');
    elementos.nombreJugador.focus();
}

/**
 * Mostra la llista de jugadors
 */
function mostrarLlistaJugadors() {
    elementos.listaJugadores.innerHTML = '';
    
    if (jugadores.length === 0) {
        elementos.mensajeVacio.style.display = 'block';
    } else {
        elementos.mensajeVacio.style.display = 'none';
        
        jugadores.forEach(jugador => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span class="nom-jugador">${jugador.nom}</span>
                <span class="data-jugador">(${jugador.data})</span>
                <button class="btn-eliminar" data-id="${jugador.id}" aria-label="Eliminar ${jugador.nom}">
                    🗑️
                </button>
            `;
            elementos.listaJugadores.appendChild(li);
        });
        
        // Afegir esdeveniments d'eliminació
        document.querySelectorAll('.btn-eliminar').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                eliminarJugador(id);
            });
        });
    }
}

/**
 * Elimina un jugador
 */
function eliminarJugador(id) {
    const jugador = jugadores.find(j => j.id === id);
    
    if (!jugador) return;
    
    if (!confirm(`Eliminar "${jugador.nom}"?`)) return;
    
    jugadores = jugadores.filter(j => j.id !== id);
    mostrarLlistaJugadors();
    actualitzarSelectJugadors();
    mostrarFeedback(`🗑️ "${jugador.nom}" eliminat`, 'exito');
}

// ==================================================
// REGISTRE DE GOLS
// ==================================================
/**
 * Actualitza el select de jugadors segons l'equip seleccionat
 */
function actualitzarSelectJugadors() {
    const equip = elementos.equipoGol.value;
    
    if (!equip) {
        elementos.jugadorGol.disabled = true;
        elementos.jugadorGol.innerHTML = '<option value="">Selecciona un jugador</option>';
        return;
    }
    
    elementos.jugadorGol.disabled = false;
    elementos.jugadorGol.innerHTML = '<option value="">Selecciona un jugador</option>';
    
    jugadores.forEach(jugador => {
        const option = document.createElement('option');
        option.value = jugador.id;
        option.textContent = jugador.nom;
        elementos.jugadorGol.appendChild(option);
    });
}

/**
 * Registra un gol
 */
function registrarGol() {
    const equip = elementos.equipoGol.value;
    const jugadorId = elementos.jugadorGol.value;
    const minut = parseInt(elementos.minutoGol.value);
    
    // Validar equip
    if (!equip) {
        mostrarFeedback('⚠️ Selecciona equip', 'warning');
        return;
    }
    
    // Validar jugador
    if (!jugadorId) {
        mostrarFeedback('⚠️ Selecciona jugador', 'warning');
        return;
    }
    
    // Validar minut
    if (isNaN(minut) || minut < 1 || minut > 120) {
        mostrarFeedback('⚠️ Minut (1-120)', 'warning');
        return;
    }
    
    // Trobar jugador
    const jugador = jugadores.find(j => j.id == jugadorId);
    if (!jugador) {
        mostrarFeedback('❌ Jugador no trobat', 'error');
        return;
    }
    
    // Incrementar marcador
    if (equip === 'local') {
        golesLocal++;
    } else {
        golesVisitante++;
    }
    
    partidoIniciado = true;
    
    // Registrar gol
    registroGoles.push({
        id: Date.now(),
        equip: equip,
        jugador: jugador.nom,
        minut: minut,
        hora: new Date().toLocaleTimeString('ca-ES')
    });
    
    // Actualitzar interfície
    actualitzarMarcador();
    mostrarHistorialGols();
    
    // Reiniciar formulari
    elementos.formGol.reset();
    elementos.jugadorGol.disabled = true;
    
    mostrarFeedback(`✅ Gol! ${jugador.nom} (${minut}')`, 'exito');
}

/**
 * Mostra l'historial de gols
 */
function mostrarHistorialGols() {
    elementos.listaGoles.innerHTML = '';
    
    if (registroGoles.length === 0) {
        elementos.mensajeSinGoles.style.display = 'block';
    } else {
        elementos.mensajeSinGoles.style.display = 'none';
        
        // Mostrar en ordre invers (més recent primer)
        registroGoles.slice().reverse().forEach(gol => {
            const div = document.createElement('div');
            div.className = `tarjeta-gol ${gol.equip}`;
            
            const nomEquip = gol.equip === 'local' ? 'Equip Local' : 'Equip Visitant';
            const icona = gol.equip === 'local' ? '🟢' : '🔴';
            
            div.innerHTML = `
                <span class="minut">${gol.minut}'</span>
                <span class="jugador">⚽ ${gol.jugador}</span>
                <span class="equip">${icona} ${nomEquip}</span>
            `;
            
            elementos.listaGoles.appendChild(div);
        });
    }
}

// ==================================================
// FEEDBACK
// ==================================================
/**
 * Mostra missatge de feedback a l'usuari
 */
function mostrarFeedback(missatge, tipus) {
    elementos.feedback.textContent = missatge;
    elementos.feedback.className = `feedback ${tipus} mostrar`;
    
    setTimeout(() => {
        elementos.feedback.classList.remove('mostrar');
    }, 2500);
}