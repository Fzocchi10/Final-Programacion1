// State variables
let allMembers = [];
let currentFilter = 'all';
let selectedWeapons = [];

// Load data when page mounts
document.addEventListener("DOMContentLoaded", () => {
    realizarSolicitud();

    // Event listener for real-time search
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.addEventListener("input", renderMembers);
    }
});

// Switch tabs in Operations Panel
function switchTab(tabId) {
    document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(content => content.classList.remove("active"));

    const selectedBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
    const selectedContent = document.getElementById(`tab-${tabId}`);
    
    if (selectedBtn && selectedContent) {
        selectedBtn.classList.add("active");
        selectedContent.classList.add("active");
    }
}

// Select/Deselect weapons in Agregar Criminal form
function toggleWeaponSelect(pill) {
    const weapon = pill.getAttribute("data-weapon");
    pill.classList.toggle("selected");
    
    if (pill.classList.contains("selected")) {
        if (!selectedWeapons.includes(weapon)) {
            selectedWeapons.push(weapon);
        }
    } else {
        selectedWeapons = selectedWeapons.filter(w => w !== weapon);
    }
}

// Parse comma-separated titles into TitleDto format
function parseTitulos(inputString) {
    if (!inputString || inputString.trim() === "") return [];
    return inputString.split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0)
        .map(t => ({ "descripcion": t }));
}

// Identify weapon name and return with emoji
function getWeaponName(arma) {
    if (arma.potenciaDestructiva === 1) return "🔪 Cuchillo";
    if (arma.potenciaDestructiva === 100) return "🔫 Ametralladora";
    if (arma.potenciaDestructiva === 1000) return "💣 Bomba";
    return "⚔️ Arma";
}

// Switch placeholders in Modify tab
function toggleModifyFields() {
    const type = document.getElementById("typeM").value;
    const nameInput = document.getElementById("nombreM");
    if (type === "criminal") {
        nameInput.placeholder = "Ej: Tony 'El Jefe'";
    } else {
        nameInput.placeholder = "Ej: Don Salvatore";
    }
}

// Fetch all members from the server and render them
async function realizarSolicitud() {
    try {
        const response = await axios.get("/familia/integrantes/listar");
        allMembers = response.data || [];
        console.log("Integrantes cargados:", allMembers);
        renderMembers();
    } catch (error) {
        console.error("No se pudo obtener la lista:", error);
        showToast("Error al conectar con la base de datos de la familia.", "error");
        
        // Hide loading state
        const listContainer = document.getElementById("membersList");
        if (listContainer) {
            listContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">⚠️</div>
                    <p>Error de conexión. Intente iniciar el servidor Spring Boot.</p>
                </div>
            `;
        }
    }
}

// Render dynamic card items with filters and search query applied
function renderMembers() {
    const listContainer = document.getElementById("membersList");
    if (!listContainer) return;

    const query = document.getElementById("searchInput").value.toLowerCase().trim();
    let filtered = allMembers;

    // Apply Search Query
    if (query) {
        filtered = filtered.filter(m => 
            (m.nombre && m.nombre.toLowerCase().includes(query)) || 
            String(m.id).includes(query)
        );
    }

    // Apply Tab Filter
    if (currentFilter === 'criminal') {
        filtered = filtered.filter(m => Array.isArray(m.armas));
    } else if (currentFilter === 'respetable') {
        filtered = filtered.filter(m => Array.isArray(m.titulos));
    }

    // Update count display
    const countSpan = document.getElementById("memberCount");
    if (countSpan) {
        countSpan.textContent = `${filtered.length} integrante(s)`;
    }

    if (filtered.length === 0) {
        listContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📁</div>
                <p>${allMembers.length === 0 ? 'No hay integrantes en la familia todavía.' : 'Ningún integrante coincide con los filtros aplicados.'}</p>
            </div>
        `;
        return;
    }

    listContainer.innerHTML = filtered.map(member => {
        const isCriminal = Array.isArray(member.armas);
        const typeClass = isCriminal ? 'type-criminal' : 'type-respetable';
        const typeBadge = isCriminal 
            ? '<span class="badge badge-criminal">Criminal</span>' 
            : '<span class="badge badge-respetable">Respetable</span>';
        
        // Backend esCapo() getter mapping (can be serialized as esCapo or capo)
        const esCapo = member.capo || member.esCapo || false;
        const capoBadge = esCapo ? '<span class="badge badge-capo">👑 Capo</span>' : '';
        
        let detailsHtml = '';
        if (isCriminal) {
            const weaponsList = member.armas && member.armas.length > 0
                ? member.armas.map(a => `<span class="tag">${getWeaponName(a)}</span>`).join('')
                : '<span class="tag" style="color: var(--text-muted);">Sin armas</span>';
            
            detailsHtml = `
                <div class="details-box">
                    <div class="details-title">Arsenal de Armas</div>
                    <div class="tag-list">${weaponsList}</div>
                </div>
            `;
        } else {
            const titlesList = member.titulos && member.titulos.length > 0
                ? member.titulos.map(t => `<span class="tag">🎓 ${t.descripcion || t}</span>`).join('')
                : '<span class="tag" style="color: var(--text-muted);">Sin títulos</span>';
            
            // Backend tieneCargoPolitico getter mapping (can be serialized as tieneCargoPolitico or cargoPolitico)
            const cargoPolitico = member.tieneCargoPolitico !== undefined 
                ? member.tieneCargoPolitico 
                : (member.cargoPolitico || false);
            
            detailsHtml = `
                <div class="details-box">
                    <div class="details-title">Títulos e Influencia</div>
                    <div class="tag-list">${titlesList}</div>
                    <div style="margin-top: 8px; font-size: 0.78rem; color: var(--text-secondary);">
                        Cargo Político: <strong>${cargoPolitico ? 'Sí' : 'No'}</strong>
                    </div>
                </div>
            `;
        }

        return `
            <div class="member-card ${typeClass}">
                <div class="card-header">
                    <div class="card-title-group">
                        <span class="member-id">ID: ${member.id}</span>
                        <h3 class="member-name">${member.nombre || 'Sin Nombre'}</h3>
                    </div>
                    <div class="badges-group">
                        ${typeBadge}
                        ${capoBadge}
                    </div>
                </div>
                
                <div class="card-body">
                    <div class="stat-row">
                        <span class="stat-label">Puntos Base:</span>
                        <span class="stat-value">${member.puntosDeHonor || 0}</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label">Honor Total:</span>
                        <span class="stat-value highlight-honor">${member.honor || 0}</span>
                    </div>
                    ${detailsHtml}
                </div>
                
                <div class="card-actions">
                    <button class="btn-card btn-card-edit" onclick="cargarDatosEnFormulario(${member.id})">
                        ✏️ Editar
                    </button>
                    <button class="btn-card btn-card-delete" onclick="eliminarIntegrante(${member.id})">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Filter lists by button click
function filterMembers(type) {
    currentFilter = type;
    
    document.getElementById("filterAll").classList.remove("active");
    document.getElementById("filterCriminals").classList.remove("active");
    document.getElementById("filterRespectables").classList.remove("active");

    if (type === "all") {
        document.getElementById("filterAll").classList.add("active");
    } else if (type === "criminal") {
        document.getElementById("filterCriminals").classList.add("active");
    } else if (type === "respetable") {
        document.getElementById("filterRespectables").classList.add("active");
    }

    renderMembers();
}

// POST - Agregar Criminal
async function agregarCriminal() {
    const idInput = document.getElementById("idAC");
    const nombreInput = document.getElementById("nombreAC");
    const puntosInput = document.getElementById("puntosAC");

    const id = idInput.value;
    const nombre = nombreInput.value.trim();
    const puntos = puntosInput.value;

    if (!id || !nombre || !puntos) {
        showToast("Por favor, complete todos los campos obligatorios.", "error");
        return;
    }

    const armas = selectedWeapons.map(w => ({ "tipo": w }));

    const criminalData = {
        "id": parseInt(id),
        "nombre": nombre,
        "puntosDeHonor": parseInt(puntos),
        "armas": armas
    };

    try {
        const response = await axios.post("/familia/integrantes/agregarCriminal", criminalData, {
            headers: { 'Content-Type': 'application/json' }
        });
        
        // Spring Boot returns null if ID already exists, resulting in an empty response body
        if (!response.data || response.data === "") {
            showToast(`El ID ${id} ya está registrado en la familia.`, "error");
        } else {
            showToast(`Criminal "${nombre}" ingresado con éxito.`, "success");
            
            // Reset fields & state
            idInput.value = "";
            nombreInput.value = "";
            puntosInput.value = "";
            selectedWeapons = [];
            document.querySelectorAll(".weapons-selector .weapon-pill").forEach(p => p.classList.remove("selected"));
            
            realizarSolicitud();
        }
    } catch (error) {
        console.error("Error al agregar criminal:", error);
        showToast("Error al agregar el criminal. Inténtalo de nuevo.", "error");
    }
}

// POST - Agregar Respetable
async function agregarRespetable() {
    const idInput = document.getElementById("idR"); // wait, let's check id mapping in html
    const idAR = document.getElementById("idAR") || idInput; // fallback
    const nombreAR = document.getElementById("nombreAR");
    const puntosAR = document.getElementById("puntosAR");
    const titulosAR = document.getElementById("titulosAR");
    const cargosAR = document.getElementById("cargosAR");

    const id = idAR.value;
    const nombre = nombreAR.value.trim();
    const puntos = puntosAR.value;
    const titulosInput = titulosAR.value;
    const cargoPolitico = cargosAR.checked;

    if (!id || !nombre || !puntos) {
        showToast("Por favor, complete todos los campos obligatorios.", "error");
        return;
    }

    const titulos = parseTitulos(titulosInput);

    const respetableData = {
        "id": parseInt(id),
        "nombre": nombre,
        "puntosDeHonor": parseInt(puntos),
        "titulos": titulos,
        "cargoPolitico": cargoPolitico
    };

    try {
        const response = await axios.post("/familia/integrantes/agregarRespetable", respetableData, {
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.data || response.data === "") {
            showToast(`El ID ${id} ya está registrado en la familia.`, "error");
        } else {
            showToast(`Respetable "${nombre}" ingresado con éxito.`, "success");
            
            idAR.value = "";
            nombreAR.value = "";
            puntosAR.value = "";
            titulosAR.value = "";
            cargosAR.checked = false;
            
            realizarSolicitud();
        }
    } catch (error) {
        console.error("Error al agregar respetable:", error);
        showToast("Error al agregar el respetable. Inténtalo de nuevo.", "error");
    }
}

// Pre-fill the Modify form from card click
function cargarDatosEnFormulario(id) {
    const member = allMembers.find(m => m.id === id);
    if (!member) return;

    switchTab('modify');

    const isCriminal = Array.isArray(member.armas);
    const typeSelect = document.getElementById('typeM');
    typeSelect.value = isCriminal ? 'criminal' : 'respetable';

    document.getElementById('idM').value = member.id;
    document.getElementById('nombreM').value = member.nombre || "";

    toggleModifyFields();
    showToast(`Datos del integrante ${member.nombre} cargados.`, "info");
}

// PUT - Execute modification based on type selection
async function ejecutarModificacion() {
    const type = document.getElementById("typeM").value;
    const id = document.getElementById("idM").value;
    const nombre = document.getElementById("nombreM").value.trim();

    if (!id || !nombre) {
        showToast("Por favor, complete el ID y el nuevo Nombre.", "error");
        return;
    }

    const payload = {
        "id": parseInt(id),
        "nombre": nombre
    };

    try {
        let endpoint = type === "criminal" 
            ? "/familia/integrantes/modificarCriminal" 
            : "/familia/integrantes/modificarRespetable";

        await axios.put(endpoint, payload, {
            headers: { 'Content-Type': 'application/json' }
        });

        showToast(`Integrante ID ${id} modificado con éxito.`, "success");
        
        document.getElementById("idM").value = "";
        document.getElementById("nombreM").value = "";
        
        realizarSolicitud();
    } catch (error) {
        console.error("Error al modificar integrante:", error);
        showToast("Error al modificar. Asegúrese de que el ID exista.", "error");
    }
}

// DELETE - Remove member
async function eliminarIntegrante(id) {
    const member = allMembers.find(m => m.id === id);
    const nombreStr = member ? ` "${member.nombre}"` : "";
    
    if (!confirm(`¿Está seguro de que desea eliminar a${nombreStr} (ID: ${id}) de la familia?`)) {
        return;
    }

    try {
        await axios.delete(`/familia/integrantes/eliminarIntegrante/${id}`);
        showToast(`Integrante ID ${id} eliminado.`, "success");
        realizarSolicitud();
    } catch (error) {
        console.error("Error al eliminar integrante:", error);
        showToast("Error al eliminar el integrante. Inténtalo de nuevo.", "error");
    }
}

// Helper to spawn floating toast notifications
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '⚠️';

    toast.innerHTML = `
        <span class="toast-message">${icon} &nbsp;${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;

    container.appendChild(toast);

    // Fade out and slide right before removing
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 4500);
}