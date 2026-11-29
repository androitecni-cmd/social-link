// SOCIAL LINK - Seguridad Cifrada SHA-256, Gestión Familiar y Sincronización CRM
// Las credenciales nunca se guardan en texto plano en el código desplegado en la nube.
const AUTH_SALT = "SL_FLOREZMUNERA_2026";
const AUTHORIZED_HASHES = {
  "12894269838d99d727cc6c96a117ec7fc075b90a5fd50627924868720144769f": { id: "michael", name: "Michael", role: "Hermano" },
  "91951ea913e9140ca09663292ed602a72b8b3fbc1c9b73740bfa1216358fbb7c": { id: "sandra",  name: "Sandra",  role: "Hermana" },
  "804c9de31238748840cbefd476f218dfece4f7eec65f65bb77d507f0e51f9059": { id: "daniel",  name: "Daniel",  role: "Hermano" },
  "3e3d635055eb156a5d668f59ca9f187e14df0911675e56b24110b85376e82158": { id: "andres",  name: "Andrés",  role: "Hermano" },
  "1c681e0b5e450bbf0a01207f91696563181c96ebf9fb8d3ed033a6249b5f820b": { id: "arturo",  name: "Arturo",  role: "Papá" }
};

async function computeCredentialHash(orgName, userKey) {
  const normalizedOrg = orgName.trim().toLowerCase().replace(/\s+/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const normalizedKey = userKey.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const raw = `${normalizedOrg}|${normalizedKey}|${AUTH_SALT}`;
  if (window.crypto && window.crypto.subtle) {
    const msgBuffer = new TextEncoder().encode(raw);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  return "";
}

const MAMA_MODULES = [
  {
    key: "cuota_alimentaria",
    title: "Cuota Alimentaria",
    subtitle: "Control de aportes mensuales, montos y fechas de pago",
    icon: "💳",
    extraLabel: "Monto del Aporte ($)",
    extraField: "monto",
    extraPlaceholder: "Ej: $ 250.000"
  },
  {
    key: "necesidades_medicas",
    title: "Necesidades Médicas",
    subtitle: "Insumos, controles de salud y requerimientos especiales",
    icon: "🩺",
    extraLabel: "Prioridad / Insumo",
    extraField: "prioridad",
    extraPlaceholder: "Ej: Alta / Tensiómetro"
  },
  {
    key: "pedir_citas",
    title: "Pedir Citas",
    subtitle: "Solicitudes de citas médicas pendientes por agendar",
    icon: "📞",
    extraLabel: "Especialidad / Entidad",
    extraField: "entidad",
    extraPlaceholder: "Ej: Medicina Interna - EPS"
  },
  {
    key: "citas_programadas",
    title: "Citas Programadas",
    subtitle: "Calendario de citas confirmadas, hora, clínica y acompañante",
    icon: "📅",
    extraLabel: "Hora y Lugar",
    extraField: "lugar",
    extraPlaceholder: "Ej: 09:30 AM - Centro Médico"
  },
  {
    key: "autorizaciones_recaudos",
    title: "Autorizaciones y Recaudos",
    subtitle: "Órdenes médicas, trámites de EPS, copagos y recaudos",
    icon: "📑",
    extraLabel: "Monto / Radicado",
    extraField: "monto",
    extraPlaceholder: "Ej: $ 18.500 / Aut #9482"
  },
  {
    key: "asignaciones_hermano",
    title: "Asignaciones por Hermano",
    subtitle: "Determinar qué hermano o papá realiza cada tarea de Mamá",
    icon: "🤝",
    extraLabel: "Categoría / Apoyo",
    extraField: "categoria",
    extraPlaceholder: "Ej: Diligencias / Acompañamiento"
  }
];

const CAMILO_MODULES = [
  {
    key: "pago_fundacion",
    title: "Pago de Fundación",
    subtitle: "Mensualidades, aportes y comprobantes de la fundación",
    icon: "🏛️",
    extraLabel: "Valor Mensualidad ($)",
    extraField: "monto",
    extraPlaceholder: "Ej: $ 1.200.000"
  },
  {
    key: "visitas_quincenales",
    title: "Visitas de Asignación (Cada 15 días)",
    subtitle: "Programación rotativa de visitas quincenales a Camilo",
    icon: "🗓️",
    extraLabel: "Hora / Frecuencia",
    extraField: "hora",
    extraPlaceholder: "Ej: 02:00 PM (Cada 15 días)",
    isQuincenal: true
  },
  {
    key: "visitas_medicas",
    title: "Visitas Médicas",
    subtitle: "Consultas especializadas, controles y acompañamiento médico",
    icon: "🏥",
    extraLabel: "Clínica / Hora",
    extraField: "lugar",
    extraPlaceholder: "Ej: 10:00 AM - Clínica Especializada"
  },
  {
    key: "medicamentos_reclamos",
    title: "Medicamentos — Reclamos",
    subtitle: "Fórmulas pendientes por reclamar en farmacia o EPS",
    icon: "💊",
    extraLabel: "Farmacia / EPS",
    extraField: "entidad",
    extraPlaceholder: "Ej: Audifarma / Cruz Verde"
  },
  {
    key: "medicamentos_entregar",
    title: "Medicamentos — Entregar",
    subtitle: "Control de entrega de medicamentos e insumos en la fundación",
    icon: "📦",
    extraLabel: "Lugar / Recibido por",
    extraField: "lugar",
    extraPlaceholder: "Ej: Enfermería Sede Fundación"
  },
  {
    key: "asignaciones_hermano",
    title: "Asignaciones por Hermano",
    subtitle: "Determinar qué hermano o papá realiza cada tarea de Camilo",
    icon: "👥",
    extraLabel: "Categoría / Tarea",
    extraField: "categoria",
    extraPlaceholder: "Ej: Útiles de aseo / Ropa"
  }
];

let appData = null;
let currentUser = { id: "michael", name: "Michael", role: "Hermano" };
let currentProfile = "mama";
let selectedMemberFilter = "ALL";
let activeIndividualMember = "Michael";

// Pantalla individual activa por defecto en Mamá y Camilo (abre directamente la pantalla individual del primer punto y permite cambiar a cualquiera de los otros puntos)
let activePointScreen = {
  mama: "cuota_alimentaria",
  camilo: "pago_fundacion"
};

const DEFAULT_INITIAL_DATA = {
  crm: {
    spreadsheetId: "",
    spreadsheetUrl: "",
    lastSync: null,
    status: "local_mode"
  },
  familyMembers: [
    { id: "michael", name: "Michael", role: "Hermano", color: "#0088ff" },
    { id: "sandra", name: "Sandra", role: "Hermana", color: "#00c8ff" },
    { id: "daniel", name: "Daniel", role: "Hermano", color: "#3b82f6" },
    { id: "andres", name: "Andrés", role: "Hermano", color: "#06b6d4" },
    { id: "arturo", name: "Arturo", role: "Papá", color: "#1d4ed8" }
  ],
  mama: {
    cuota_alimentaria: [
      {
        id: "m-ca-1",
        titulo: "Aporte mensual Cuota Alimentaria",
        monto: "$ 250.000",
        fecha: "2026-12-05",
        asignadoA: "Michael",
        estado: "Pendiente",
        notas: "Consignación cuenta de ahorros Mamá",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      },
      {
        id: "m-ca-2",
        titulo: "Aporte mensual Cuota Alimentaria",
        monto: "$ 250.000",
        fecha: "2026-12-05",
        asignadoA: "Sandra",
        estado: "Pendiente",
        notas: "Aporte quincena diciembre",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      }
    ],
    necesidades_medicas: [
      {
        id: "m-nm-1",
        titulo: "Control de presión y tensiómetro",
        prioridad: "Alta",
        fecha: "2026-12-02",
        asignadoA: "Sandra",
        estado: "En proceso",
        notas: "Verificar baterías y bitácora de toma diaria",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      }
    ],
    pedir_citas: [
      {
        id: "m-pc-1",
        titulo: "Solicitar cita Medicina Interna",
        entidad: "EPS / Clínica",
        prioridad: "Alta",
        fecha: "2026-12-01",
        asignadoA: "Daniel",
        estado: "Pendiente",
        notas: "Llamar a primera hora con orden médica vigente",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      }
    ],
    citas_programadas: [
      {
        id: "m-cp-1",
        titulo: "Consulta Especialista / Control General",
        lugar: "Centro Médico Principal - Consultorio 304",
        fecha: "2026-12-10",
        hora: "09:30 AM",
        asignadoA: "Andrés",
        estado: "Programada",
        notas: "Llevar exámenes de laboratorio recientes y documento",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      }
    ],
    autorizaciones_recaudos: [
      {
        id: "m-ar-1",
        titulo: "Autorización exámenes de laboratorio y copago",
        monto: "$ 18.500",
        fecha: "2026-12-03",
        asignadoA: "Arturo",
        estado: "Pendiente",
        notas: "Radicar orden en plataforma o punto de atención",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      }
    ],
    asignaciones_hermano: [
      {
        id: "m-ah-1",
        titulo: "Acompañamiento mercado y diligencias mensuales",
        categoria: "Apoyo General",
        fecha: "2026-12-06",
        asignadoA: "Michael",
        estado: "Pendiente",
        notas: "Coordinar transporte sábado en la mañana",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      }
    ]
  },
  camilo: {
    pago_fundacion: [
      {
        id: "c-pf-1",
        titulo: "Mensualidad Fundación Diciembre",
        monto: "$ 1.200.000",
        fecha: "2026-12-05",
        asignadoA: "Arturo",
        estado: "Pendiente",
        notas: "Guardar soporte de transferencia en el CRM",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      }
    ],
    visitas_medicas: [
      {
        id: "c-vm-1",
        titulo: "Control Psiquiatría / Neurología",
        lugar: "Clínica Especializada",
        fecha: "2026-12-12",
        hora: "10:00 AM",
        asignadoA: "Sandra",
        estado: "Programada",
        notas: "Coordinar salida con la fundación 1 día antes",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      }
    ],
    medicamentos_reclamos: [
      {
        id: "c-mr-1",
        titulo: "Reclamar fórmula mensual en farmacia EPS",
        entidad: "Audifarma / Cruz Verde",
        fecha: "2026-12-04",
        asignadoA: "Daniel",
        estado: "Pendiente",
        notas: "Verificar que entreguen las cajas completas del mes",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      }
    ],
    medicamentos_entregar: [
      {
        id: "c-me-1",
        titulo: "Entregar medicamentos e insumos en la Fundación",
        lugar: "Sede Fundación",
        fecha: "2026-12-06",
        asignadoA: "Andrés",
        estado: "Pendiente",
        notas: "Hacer firmar recibido de enfermería en la fundación",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      }
    ],
    visitas_quincenales: [
      {
        id: "c-vq-1",
        titulo: "Visita Quincenal #1 - Primera Quincena Diciembre",
        frecuencia: "Cada 15 días",
        fecha: "2026-12-06",
        hora: "02:00 PM",
        asignadoA: "Michael",
        estado: "Programada",
        notas: "Llevar frutas, artículos de aseo personal y compartir tarde",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      },
      {
        id: "c-vq-2",
        titulo: "Visita Quincenal #2 - Segunda Quincena Diciembre",
        frecuencia: "Cada 15 días",
        fecha: "2026-12-20",
        hora: "02:00 PM",
        asignadoA: "Sandra",
        estado: "Programada",
        notas: "Rotación quincenal familiar (15 días después de Michael)",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      },
      {
        id: "c-vq-3",
        titulo: "Visita Quincenal #3 - Primera Quincena Enero",
        frecuencia: "Cada 15 días",
        fecha: "2027-01-03",
        hora: "02:00 PM",
        asignadoA: "Daniel",
        estado: "Programada",
        notas: "Rotación quincenal familiar (15 días después de Sandra)",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      }
    ],
    asignaciones_hermano: [
      {
        id: "c-ah-1",
        titulo: "Compra de ropa cómoda y útiles de aseo",
        categoria: "Bienestar Camilo",
        fecha: "2026-12-08",
        asignadoA: "Andrés",
        estado: "Pendiente",
        notas: "Entregar en la próxima visita quincenal",
        creadoPor: "Sistema",
        actualizadoEn: "2026-11-29 14:00"
      }
    ]
  },
  historial: [
    {
      id: "h-1",
      fecha: "2026-11-29 14:00",
      usuario: "Sistema",
      perfil: "General",
      modulo: "Inicialización",
      accion: "Creación de estructura base Social Link (Mamá y Camilo)"
    }
  ]
};

document.addEventListener("DOMContentLoaded", async () => {
  setupLoginEvents();
  setupModalEvents();
  await loadData();

  // Verificación estricta: nadie accede sin haber validado un hash autorizado.
  // Una vez validado en el dispositivo del hermano/papá, queda guardado para no volver a pedirlo cada vez.
  const savedAuth = localStorage.getItem("sociallink_verified_auth_v1");
  let isAuthorized = false;

  if (savedAuth) {
    try {
      const parsed = JSON.parse(savedAuth);
      if (parsed && parsed.hash && AUTHORIZED_HASHES[parsed.hash]) {
        currentUser = AUTHORIZED_HASHES[parsed.hash];
        activeIndividualMember = currentUser.name;
        isAuthorized = true;
      }
    } catch (e) {}
  }

  if (isAuthorized) {
    unlockProtectedApp();
  } else {
    lockProtectedApp();
  }
});

function unlockProtectedApp() {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("app-container").classList.remove("hidden");
  updateUserBadge();
  renderAll();
  initAlarmSystem();
}

function lockProtectedApp() {
  document.getElementById("app-container").classList.add("hidden");
  document.getElementById("login-screen").classList.remove("hidden");
}

async function loadData() {
  // 1. Si corre sobre servidor HTTP (local o en la web), intentar cargar de /api/data
  if (window.location.protocol.startsWith("http")) {
    try {
      const res = await fetch("/api/data");
      if (res.ok) {
        appData = await res.json();
        localStorage.setItem("sociallink_data_backup", JSON.stringify(appData));
        return;
      }
    } catch (e) {
      console.warn("Usando almacenamiento local:", e);
    }
  }

  // 2. Si se abre haciendo doble clic en index.html (file://) o en hosting estático web, usar localStorage o datos semilla completos
  const cached = localStorage.getItem("sociallink_data_backup");
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.mama && parsed.camilo && parsed.familyMembers) {
        appData = parsed;
        return;
      }
    } catch (e) {}
  }

  appData = JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA));
  localStorage.setItem("sociallink_data_backup", JSON.stringify(appData));
}

async function saveData(accionLog, perfilLog, moduloLog) {
  const now = new Date();
  const timestamp = now.toISOString().slice(0, 16).replace("T", " ");

  if (accionLog) {
    appData.historial = appData.historial || [];
    appData.historial.unshift({
      id: "h-" + Date.now(),
      fecha: timestamp,
      usuario: currentUser.name,
      perfil: perfilLog || currentProfile.toUpperCase(),
      modulo: moduloLog || "General",
      accion: accionLog
    });
  }

  localStorage.setItem("sociallink_data_backup", JSON.stringify(appData));
  renderAll();
  updateCrmStatusUI("Sincronizando CRM...", "#f59e0b");

  try {
    const res = await fetch("/api/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(appData)
    });
    if (res.ok) {
      const result = await res.json();
      if (result.crm) appData.crm = result.crm;
      if (result.sync && result.sync.synced) {
        updateCrmStatusUI("CRM Drive Actualizado", "#10b981");
      } else {
        updateCrmStatusUI("CRM Local Activo (Drive pendiente)", "#38bdf8");
      }
      renderCrmView();
    }
  } catch (err) {
    updateCrmStatusUI("Guardado en Local", "#38bdf8");
  }
}

function updateCrmStatusUI(text, color) {
  const dot = document.getElementById("crm-dot");
  const label = document.getElementById("crm-status-text");
  if (dot) {
    dot.style.background = color;
    dot.style.boxShadow = `0 0 8px ${color}`;
  }
  if (label) label.textContent = text;
}

function setupLoginEvents() {
  const form = document.getElementById("login-form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const userInp = document.getElementById("login-user").value;
    const passInp = document.getElementById("login-pass").value;
    const errBox = document.getElementById("login-error");

    const digest = await computeCredentialHash(userInp, passInp);
    const matchedUser = AUTHORIZED_HASHES[digest];

    if (!matchedUser) {
      errBox.textContent = "Acceso denegado. Verifica el nombre familiar y tu clave personal autorizada.";
      errBox.classList.remove("hidden");
      return;
    }

    errBox.classList.add("hidden");
    currentUser = matchedUser;
    activeIndividualMember = currentUser.name;
    // Guardar token verificado para preguntar una sola vez en este dispositivo
    localStorage.setItem("sociallink_verified_auth_v1", JSON.stringify({
      hash: digest,
      verifiedAt: new Date().toISOString()
    }));
    unlockProtectedApp();
  });
}

function logoutSession() {
  localStorage.removeItem("sociallink_verified_auth_v1");
  stopContinuousAlarmSound();
  document.getElementById("login-pass").value = "";
  document.getElementById("login-error").classList.add("hidden");
  lockProtectedApp();
}

function updateUserBadge() {
  document.getElementById("active-user-avatar").textContent = currentUser.name.charAt(0).toUpperCase();
  document.getElementById("active-user-name").textContent = `${currentUser.name} (${currentUser.role})`;
}

function switchProfile(profileName) {
  currentProfile = profileName;
  if (profileName === "mama" && !activePointScreen.mama) {
    activePointScreen.mama = MAMA_MODULES[0].key;
  }
  if (profileName === "camilo" && !activePointScreen.camilo) {
    activePointScreen.camilo = CAMILO_MODULES[0].key;
  }
  ["mama", "camilo", "asignaciones", "crm"].forEach((p) => {
    const tab = document.getElementById(`tab-${p}`);
    const view = document.getElementById(`view-${p}`);
    if (tab) tab.classList.toggle("active", p === profileName);
    if (view) view.classList.toggle("hidden", p !== profileName);
  });
  renderAll();
}

function openPointScreen(profileKey, moduleKey) {
  currentProfile = profileKey;
  activePointScreen[profileKey] = moduleKey;
  ["mama", "camilo", "asignaciones", "crm"].forEach((p) => {
    const tab = document.getElementById(`tab-${p}`);
    const view = document.getElementById(`view-${p}`);
    if (tab) tab.classList.toggle("active", p === profileKey);
    if (view) view.classList.toggle("hidden", p !== profileKey);
  });
  renderAll();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function closePointScreen(profileKey) {
  activePointScreen[profileKey] = null;
  renderAll();
}

function setMemberFilter(memberName) {
  selectedMemberFilter = memberName;
  renderAll();
}

function renderAll() {
  if (!appData) return;
  renderMemberFilterChips();
  renderProfileCounters();
  renderModulesGrid("mama", MAMA_MODULES, "grid-mama", "stats-mama");
  renderModulesGrid("camilo", CAMILO_MODULES, "grid-camilo", "stats-camilo");
  renderSiblingsBoard();
  renderCrmView();
}

function renderMemberFilterChips() {
  const container = document.getElementById("member-filter-chips");
  const members = appData.familyMembers || [];
  let html = `<button type="button" class="filter-chip ${selectedMemberFilter === 'ALL' ? 'active' : ''}" onclick="setMemberFilter('ALL')">Todos (${members.length})</button>`;
  members.forEach((m) => {
    const active = selectedMemberFilter === m.name ? "active" : "";
    html += `<button type="button" class="filter-chip ${active}" onclick="setMemberFilter('${m.name}')">${m.name} (${m.role})</button>`;
  });
  container.innerHTML = html;
}

function renderProfileCounters() {
  const mamaTotal = countTasksInProfile("mama");
  const camiloTotal = countTasksInProfile("camilo");
  document.getElementById("count-mama").textContent = `${mamaTotal} registros activos`;
  document.getElementById("count-camilo").textContent = `${camiloTotal} registros activos`;
}

function countTasksInProfile(profileKey) {
  const prof = appData[profileKey] || {};
  return Object.values(prof).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);
}

function renderModulesGrid(profileKey, modulesDef, gridId, statsId) {
  const hubContainer = document.getElementById(`${profileKey}-hub-container`);
  const singleScreen = document.getElementById(`${profileKey}-single-point-screen`);
  const grid = document.getElementById(gridId);
  const statsBox = document.getElementById(statsId);
  const profileObj = appData[profileKey] || {};
  const profileTitle = profileKey === "mama" ? "Mamá" : "Camilo";

  let total = 0;
  let pending = 0;
  let completed = 0;

  modulesDef.forEach((mod) => {
    const rawItems = profileObj[mod.key] || [];
    rawItems.forEach((it) => {
      total++;
      if (it.estado === "Completado") completed++;
      else pending++;
    });
  });

  if (statsBox) {
    statsBox.innerHTML = `
      <div class="stat-box">
        <span class="stat-num">${total}</span>
        <span class="stat-label">Total</span>
      </div>
      <div class="stat-box">
        <span class="stat-num">${pending}</span>
        <span class="stat-label">Activas</span>
      </div>
      <div class="stat-box">
        <span class="stat-num">${completed}</span>
        <span class="stat-label">Completadas</span>
      </div>
    `;
  }

  const selectedModuleKey = activePointScreen[profileKey];

  // MODO 1: PANTALLA INDIVIDUAL DEDICADA DEL PUNTO SELECCIONADO
  if (selectedModuleKey) {
    if (hubContainer) hubContainer.classList.add("hidden");
    if (singleScreen) singleScreen.classList.remove("hidden");

    const activeMod = modulesDef.find((m) => m.key === selectedModuleKey) || modulesDef[0];
    const rawItems = profileObj[activeMod.key] || [];
    const filteredItems = selectedMemberFilter === "ALL"
      ? rawItems
      : rawItems.filter((it) => it.asignadoA === selectedMemberFilter);

    const modPending = rawItems.filter((it) => it.estado !== "Completado").length;
    const modCompleted = rawItems.filter((it) => it.estado === "Completado").length;

    const navSubtabsHtml = modulesDef.map((m) => {
      const mCount = (profileObj[m.key] || []).length;
      const isAct = m.key === activeMod.key ? "active" : "";
      return `
        <button type="button" class="point-subtab ${isAct}" onclick="openPointScreen('${profileKey}', '${m.key}')">
          <span>${m.icon}</span>
          <span>${m.title}</span>
          <span style="opacity:0.8;">(${mCount})</span>
        </button>
      `;
    }).join("");

    let listHtml = "";
    if (filteredItems.length === 0) {
      listHtml = `
        <div class="empty-point-screen">
          <div style="font-size:2.4rem;">${activeMod.icon}</div>
          <h3 style="font-size:1.15rem;color:#fff;">No hay asignaciones registradas en ${activeMod.title}</h3>
          <p style="color:var(--text-muted);font-size:0.88rem;max-width:460px;">
            Usa el botón <strong>+ Nueva Asignación</strong> para ingresar un registro en este punto de ${profileTitle}.
          </p>
          <button type="button" class="btn-plus-big" onclick="openItemModal('${profileKey}', '${activeMod.key}')">
            <span style="font-size:1.3rem;line-height:1;">+</span> Ingresar Asignación en ${activeMod.title}
          </button>
        </div>
      `;
    } else {
      listHtml = filteredItems.map((item) => renderTaskCardHtml(profileKey, activeMod, item)).join("");
    }

    singleScreen.innerHTML = `
      <div class="point-nav-tabs">
        <button type="button" class="btn-back-hub" onclick="closePointScreen('${profileKey}')">
          ← Todos los puntos de ${profileTitle}
        </button>
        ${navSubtabsHtml}
      </div>

      <div class="point-screen-header">
        <div class="point-screen-title-box">
          <div class="point-icon-lg" style="width:62px;height:62px;font-size:1.9rem;">${activeMod.icon}</div>
          <div>
            <div style="font-size:0.76rem;color:var(--primary-bright);font-weight:700;text-transform:uppercase;letter-spacing:0.6px;">
              Perfil ${profileTitle} • Pantalla Individual de Asignaciones
            </div>
            <h2 style="font-size:1.5rem;font-weight:800;color:#fff;margin-top:2px;">${activeMod.title}</h2>
            <p style="font-size:0.88rem;color:#b7d7f8;margin-top:3px;">${activeMod.subtitle}</p>
          </div>
        </div>

        <div class="point-screen-actions">
          <div class="stat-box">
            <span class="stat-num">${rawItems.length}</span>
            <span class="stat-label">Ingresadas</span>
          </div>
          <div class="stat-box">
            <span class="stat-num">${modPending}</span>
            <span class="stat-label">Activas</span>
          </div>
          <div class="stat-box">
            <span class="stat-num">${modCompleted}</span>
            <span class="stat-label">Completadas</span>
          </div>
          <button type="button" class="btn-plus-big" onclick="openItemModal('${profileKey}', '${activeMod.key}')" title="Ingresar nueva asignación en ${activeMod.title}">
            <span style="font-size:1.35rem;line-height:1;">+</span> Nueva Asignación
          </button>
        </div>
      </div>

      <div class="point-screen-list">
        ${listHtml}
      </div>
    `;
    return;
  }

  // MODO 2: TARJETAS INDIVIDUALES DE CADA PUNTO (AL HACER CLIC ENTRA A SU PANTALLA PROPIA)
  if (hubContainer) hubContainer.classList.remove("hidden");
  if (singleScreen) singleScreen.classList.add("hidden");

  let cardsHtml = "";
  modulesDef.forEach((mod) => {
    const rawItems = profileObj[mod.key] || [];
    const filteredItems = selectedMemberFilter === "ALL"
      ? rawItems
      : rawItems.filter((it) => it.asignadoA === selectedMemberFilter);
    const activeCount = filteredItems.filter((it) => it.estado !== "Completado").length;

    let previewHtml = "";
    if (filteredItems.length === 0) {
      previewHtml = `<div class="preview-row" style="color:var(--text-muted);">Sin asignaciones ingresadas aún</div>`;
    } else {
      previewHtml = filteredItems.slice(0, 2).map((it) => `
        <div class="preview-row">
          <span class="truncate">• ${escapeHtml(it.titulo)}</span>
          <strong style="color:var(--primary-bright);flex-shrink:0;">${escapeHtml(it.asignadoA)}</strong>
        </div>
      `).join("");
      if (filteredItems.length > 2) {
        previewHtml += `<div class="preview-row" style="color:var(--primary-bright);font-weight:600;">+ ${filteredItems.length - 2} más en la pantalla...</div>`;
      }
    }

    cardsHtml += `
      <article class="point-selector-card" onclick="openPointScreen('${profileKey}', '${mod.key}')">
        <div class="point-card-top">
          <div style="display:flex;align-items:flex-start;gap:13px;flex:1;">
            <div class="point-icon-lg">${mod.icon}</div>
            <div class="point-card-info">
              <h3 class="point-card-title">${mod.title}</h3>
              <p class="point-card-desc">${mod.subtitle}</p>
            </div>
          </div>
          <button type="button" class="btn-add-point" onclick="event.stopPropagation(); openPointScreen('${profileKey}', '${mod.key}'); openItemModal('${profileKey}', '${mod.key}');" title="Abrir e ingresar nueva asignación en ${mod.title}">+</button>
        </div>

        <div class="point-card-preview">
          ${previewHtml}
        </div>

        <div class="point-card-footer">
          <div class="point-pills">
            <span class="pill-stat">${filteredItems.length} ingresadas</span>
            <span class="pill-stat">${activeCount} activas</span>
          </div>
          <div class="point-card-actions">
            <span class="btn-secondary btn-sm">Abrir pantalla →</span>
          </div>
        </div>
      </article>
    `;
  });

  grid.innerHTML = cardsHtml;
}

function renderTaskCardHtml(profileKey, mod, item) {
  const statusClass = "status-" + (item.estado || "Pendiente").replace(/\s+/g, "-");
  const extraVal = item[mod.extraField] || item.monto || item.lugar || item.entidad || item.hora || item.prioridad || item.categoria || "";

  const memberOptions = (appData.familyMembers || []).map((m) => {
    const sel = m.name === item.asignadoA ? "selected" : "";
    return `<option value="${m.name}" ${sel}>${m.name} (${m.role})</option>`;
  }).join("");

  const nextQuincenaBtn = mod.isQuincenal
    ? `<button type="button" class="btn-icon" onclick="scheduleNext15Days('${profileKey}', '${mod.key}', '${item.id}')" title="Agendar siguiente visita en +15 días con el siguiente hermano">⏭ +15 días</button>`
    : "";

  return `
    <div class="task-item">
      <div class="task-top">
        <span class="task-title">${escapeHtml(item.titulo)}</span>
        <div class="task-badges">
          <span class="status-badge ${statusClass}">${escapeHtml(item.estado || "Pendiente")}</span>
        </div>
      </div>

      <div class="task-meta">
        <span class="meta-pill">📅 Día asignado: ${escapeHtml(item.fecha || "Sin fecha")}</span>
        <span class="meta-pill" title="Doble alerta automática a las 8:00 AM">🔔 Alertas: -24h y Día (8:00 AM)</span>
        ${extraVal ? `<span class="meta-pill">📌 ${escapeHtml(extraVal)}</span>` : ""}
        ${item.frecuencia ? `<span class="meta-pill">🔁 ${escapeHtml(item.frecuencia)}</span>` : ""}
      </div>

      ${item.notas ? `<div class="task-notes">${escapeHtml(item.notas)}</div>` : ""}

      <div class="task-footer">
        <div class="assign-select-wrap">
          <span>Responsable:</span>
          <select class="inline-select" onchange="changeAssignee('${profileKey}', '${mod.key}', '${item.id}', this.value)">
            ${memberOptions}
          </select>
        </div>

        <div class="task-actions">
          ${nextQuincenaBtn}
          <button type="button" class="btn-icon" onclick="toggleComplete('${profileKey}', '${mod.key}', '${item.id}')" title="Marcar completado / pendiente">✓</button>
          <button type="button" class="btn-icon" onclick="openItemModal('${profileKey}', '${mod.key}', '${item.id}')" title="Editar">✎</button>
          <button type="button" class="btn-icon danger" onclick="deleteItem('${profileKey}', '${mod.key}', '${item.id}')" title="Eliminar">🗑</button>
        </div>
      </div>
    </div>
  `;
}

function selectIndividualMember(memberName) {
  activeIndividualMember = memberName;
  renderSiblingsBoard();
}

function renderSiblingsBoard() {
  const tabsContainer = document.getElementById("individual-member-tabs");
  const indPanel = document.getElementById("individual-member-panel");
  const board = document.getElementById("siblings-board");
  if (!board || !tabsContainer || !indPanel) return;

  const allTasks = getAllTasksFlat();
  const members = appData.familyMembers || [];

  // Asegurar que activeIndividualMember exista
  if (activeIndividualMember !== "ALL_COLUMNS" && !members.some((m) => m.name === activeIndividualMember)) {
    activeIndividualMember = currentUser.name || (members[0] && members[0].name) || "Michael";
  }

  // 1. Renderizar barra de pestañas individuales por hermano/papá + opción vista en columnas
  let tabsHtml = members.map((member) => {
    const mTasks = allTasks.filter((t) => t.item.asignadoA === member.name);
    const pendingCount = mTasks.filter((t) => t.item.estado !== "Completado").length;
    const isActive = activeIndividualMember === member.name ? "active" : "";
    return `
      <button type="button" class="member-view-tab ${isActive}" onclick="selectIndividualMember('${member.name}')">
        <div class="member-tab-avatar">${member.name.charAt(0)}</div>
        <div class="member-tab-meta">
          <span class="member-tab-name">${member.name} (${member.role})</span>
          <span class="member-tab-sub">${mTasks.length} asignadas • ${pendingCount} activas</span>
        </div>
      </button>
    `;
  }).join("");

  tabsHtml += `
    <button type="button" class="member-view-tab ${activeIndividualMember === 'ALL_COLUMNS' ? 'active' : ''}" onclick="selectIndividualMember('ALL_COLUMNS')">
      <div class="member-tab-avatar">👥</div>
      <div class="member-tab-meta">
        <span class="member-tab-name">Comparar Todos</span>
        <span class="member-tab-sub">Vista en 5 columnas</span>
      </div>
    </button>
  `;
  tabsContainer.innerHTML = tabsHtml;

  // 2. Si está seleccionada la vista individual de un hermano/papá, mostrar su control individual desglosado por cada necesidad
  if (activeIndividualMember !== "ALL_COLUMNS") {
    indPanel.classList.remove("hidden");
    board.classList.add("hidden");

    const memberObj = members.find((m) => m.name === activeIndividualMember) || members[0];
    const memberTasks = allTasks.filter((t) => t.item.asignadoA === memberObj.name);
    const totalMama = memberTasks.filter((t) => t.profileKey === "mama").length;
    const totalCamilo = memberTasks.filter((t) => t.profileKey === "camilo").length;
    const totalPending = memberTasks.filter((t) => t.item.estado !== "Completado").length;
    const totalCompleted = memberTasks.filter((t) => t.item.estado === "Completado").length;

    const renderNeedsForProfile = (profileKey, profileTitle, modulesDef) => {
      return modulesDef.map((mod) => {
        const rawList = (appData[profileKey] && appData[profileKey][mod.key]) || [];
        const assignedToMember = rawList.filter((it) => it.asignadoA === memberObj.name);

        const bodyHtml = assignedToMember.length === 0
          ? `<div class="ind-empty-need">
               <span>Sin asignaciones en <strong>${mod.title}</strong> para ${memberObj.name}.</span>
               <button type="button" class="btn-secondary btn-sm" onclick="openItemModal('${profileKey}', '${mod.key}', '', '${memberObj.name}')">+ Asignar manualmente</button>
             </div>`
          : assignedToMember.map((it) => renderTaskCardHtml(profileKey, mod, it)).join("");

        return `
          <div class="ind-need-block">
            <div class="ind-need-header">
              <div class="ind-need-title">
                <span>${mod.icon}</span>
                <span>${mod.title}</span>
                <span class="ind-need-count">${assignedToMember.length}</span>
              </div>
              <button type="button" class="btn-add-point" style="width:32px;height:32px;font-size:1.2rem;" onclick="openItemModal('${profileKey}', '${mod.key}', '', '${memberObj.name}')" title="Agregar manualmente en ${mod.title} para ${memberObj.name}">+</button>
            </div>
            <div class="ind-need-body">
              ${bodyHtml}
            </div>
          </div>
        `;
      }).join("");
    };

    indPanel.innerHTML = `
      <div class="individual-header-card">
        <div class="ind-user-info">
          <div class="ind-avatar-lg">${memberObj.name.charAt(0)}</div>
          <div>
            <h3 style="font-size:1.3rem;font-weight:800;">Panel Individual: ${memberObj.name} (${memberObj.role})</h3>
            <p style="font-size:0.86rem;color:#b7d7f8;">Control individual de todas las necesidades de <strong>Mamá</strong> y <strong>Camilo</strong> asignadas a ${memberObj.name}. Pulsa <strong>+</strong> en cualquier necesidad para agregar una tarea manualmente.</p>
          </div>
        </div>
        <div class="banner-stats">
          <div class="stat-box">
            <span class="stat-num">${memberTasks.length}</span>
            <span class="stat-label">Total Asignadas</span>
          </div>
          <div class="stat-box">
            <span class="stat-num">${totalPending}</span>
            <span class="stat-label">Pendientes</span>
          </div>
          <div class="stat-box">
            <span class="stat-num">${totalCompleted}</span>
            <span class="stat-label">Completadas</span>
          </div>
          <button type="button" class="btn-primary" onclick="openManualAssignModal('${memberObj.name}')">+ Agregar Asignación Manual a ${memberObj.name}</button>
        </div>
      </div>

      <div class="ind-profiles-split">
        <div class="ind-profile-column">
          <div class="ind-profile-header">
            <h3>👩🏼‍⚕️ Necesidades de MAMÁ — Asignadas a ${memberObj.name} (${totalMama})</h3>
            <button type="button" class="btn-secondary btn-sm" onclick="openManualAssignModal('${memberObj.name}', 'mama')">+ Manual Mamá</button>
          </div>
          ${renderNeedsForProfile("mama", "Mamá", MAMA_MODULES)}
        </div>

        <div class="ind-profile-column">
          <div class="ind-profile-header">
            <h3>🧑🏻‍🤝‍🧑🏼 Necesidades de CAMILO — Asignadas a ${memberObj.name} (${totalCamilo})</h3>
            <button type="button" class="btn-secondary btn-sm" onclick="openManualAssignModal('${memberObj.name}', 'camilo')">+ Manual Camilo</button>
          </div>
          ${renderNeedsForProfile("camilo", "Camilo", CAMILO_MODULES)}
        </div>
      </div>
    `;
    return;
  }

  // 3. Vista Comparativa de 5 Columnas
  indPanel.classList.add("hidden");
  board.classList.remove("hidden");

  board.innerHTML = members.map((member) => {
    const memberTasks = allTasks.filter((t) => t.item.asignadoA === member.name);
    const itemsHtml = memberTasks.length === 0
      ? `<div class="empty-module">Sin tareas asignadas actualmente.</div>`
      : memberTasks.map((t) => {
          const badgeColor = t.profileKey === "mama" ? "#38bdf8" : "#a78bfa";
          const statusClass = "status-" + (t.item.estado || "Pendiente").replace(/\s+/g, "-");
          return `
            <div class="task-item">
              <div class="task-top">
                <span class="task-title">${escapeHtml(t.item.titulo)}</span>
                <span class="status-badge ${statusClass}">${escapeHtml(t.item.estado)}</span>
              </div>
              <div class="task-meta">
                <span class="meta-pill" style="color:${badgeColor};font-weight:700;">${t.profileLabel} • ${t.moduleTitle}</span>
                <span class="meta-pill">📅 ${escapeHtml(t.item.fecha || "-")}</span>
              </div>
              <div class="task-footer">
                <button type="button" class="btn-icon" onclick="toggleComplete('${t.profileKey}', '${t.moduleKey}', '${t.item.id}')">✓ Estado</button>
                <button type="button" class="btn-icon" onclick="openItemModal('${t.profileKey}', '${t.moduleKey}', '${t.item.id}')">✎ Editar</button>
              </div>
            </div>
          `;
        }).join("");

    return `
      <div class="sibling-column">
        <div class="sibling-header">
          <div class="sibling-info" style="cursor:pointer;" onclick="selectIndividualMember('${member.name}')" title="Ver control individual de ${member.name}">
            <div class="sibling-avatar">${member.name.charAt(0)}</div>
            <div>
              <strong>${member.name}</strong>
              <div style="font-size:0.74rem;color:var(--text-muted);">${member.role} • ${memberTasks.length} asignadas</div>
            </div>
          </div>
          <button type="button" class="btn-add-point" style="width:30px;height:30px;font-size:1.1rem;" onclick="openManualAssignModal('${member.name}')" title="Asignar nueva tarea manual a ${member.name}">+</button>
        </div>
        <div class="sibling-body">
          ${itemsHtml}
        </div>
      </div>
    `;
  }).join("");
}

function getAllTasksFlat() {
  const list = [];
  MAMA_MODULES.forEach((m) => {
    const arr = (appData.mama && appData.mama[m.key]) || [];
    arr.forEach((item) => list.push({ profileKey: "mama", profileLabel: "Mamá", moduleKey: m.key, moduleTitle: m.title, modDef: m, item }));
  });
  CAMILO_MODULES.forEach((m) => {
    const arr = (appData.camilo && appData.camilo[m.key]) || [];
    arr.forEach((item) => list.push({ profileKey: "camilo", profileLabel: "Camilo", moduleKey: m.key, moduleTitle: m.title, modDef: m, item }));
  });
  return list;
}

function renderCrmView() {
  const tbody = document.getElementById("crm-master-tbody");
  const histTbody = document.getElementById("crm-history-tbody");
  const totalBadge = document.getElementById("crm-total-records");
  const driveLink = document.getElementById("crm-drive-link");

  if (appData.crm && appData.crm.spreadsheetUrl) {
    driveLink.href = appData.crm.spreadsheetUrl;
    driveLink.classList.remove("hidden");
  }

  const all = getAllTasksFlat();
  if (totalBadge) totalBadge.textContent = `${all.length} registros sincronizados`;

  if (tbody) {
    tbody.innerHTML = all.map((row) => {
      const it = row.item;
      const detail = it.monto || it.lugar || it.entidad || it.hora || it.prioridad || it.categoria || "-";
      const statusClass = "status-" + (it.estado || "Pendiente").replace(/\s+/g, "-");
      return `
        <tr>
          <td><strong>${row.profileLabel}</strong></td>
          <td>${escapeHtml(row.moduleTitle)}</td>
          <td>${escapeHtml(it.titulo)}</td>
          <td><strong>${escapeHtml(it.asignadoA)}</strong></td>
          <td>${escapeHtml(it.fecha || "-")}</td>
          <td>${escapeHtml(detail)}</td>
          <td><span class="status-badge ${statusClass}">${escapeHtml(it.estado)}</span></td>
          <td>${escapeHtml(it.notas || "-")}</td>
          <td>${escapeHtml(it.actualizadoEn || "-")}</td>
        </tr>
      `;
    }).join("");
  }

  if (histTbody) {
    const hist = appData.historial || [];
    histTbody.innerHTML = hist.slice(0, 40).map((h) => `
      <tr>
        <td>${escapeHtml(h.fecha)}</td>
        <td><strong>${escapeHtml(h.usuario)}</strong></td>
        <td>${escapeHtml(h.perfil)}</td>
        <td>${escapeHtml(h.modulo)}</td>
        <td>${escapeHtml(h.accion)}</td>
      </tr>
    `).join("");
  }
}

// ACCIONES SOBRE TAREAS
async function changeAssignee(profileKey, moduleKey, itemId, newAssignee) {
  const list = appData[profileKey][moduleKey] || [];
  const item = list.find((x) => x.id === itemId);
  if (!item) return;
  const old = item.asignadoA;
  item.asignadoA = newAssignee;
  item.actualizadoEn = new Date().toISOString().slice(0, 16).replace("T", " ");
  await saveData(`Reasignó '${item.titulo}' de ${old} a ${newAssignee}`, profileKey === "mama" ? "Mamá" : "Camilo", moduleKey);
}

async function toggleComplete(profileKey, moduleKey, itemId) {
  const list = appData[profileKey][moduleKey] || [];
  const item = list.find((x) => x.id === itemId);
  if (!item) return;
  item.estado = item.estado === "Completado" ? "Pendiente" : "Completado";
  item.actualizadoEn = new Date().toISOString().slice(0, 16).replace("T", " ");
  await saveData(`Cambió estado de '${item.titulo}' a ${item.estado}`, profileKey === "mama" ? "Mamá" : "Camilo", moduleKey);
}

async function deleteItem(profileKey, moduleKey, itemId) {
  const list = appData[profileKey][moduleKey] || [];
  const idx = list.findIndex((x) => x.id === itemId);
  if (idx === -1) return;
  const removed = list.splice(idx, 1)[0];
  await saveData(`Eliminó registro '${removed.titulo}'`, profileKey === "mama" ? "Mamá" : "Camilo", moduleKey);
}

// GENERADOR AUTOMÁTICO DE VISITA CADA 15 DÍAS
async function scheduleNext15Days(profileKey, moduleKey, itemId) {
  const list = appData[profileKey][moduleKey] || [];
  const currentItem = list.find((x) => x.id === itemId);
  if (!currentItem) return;

  const baseDate = currentItem.fecha ? new Date(currentItem.fecha + "T12:00:00") : new Date();
  baseDate.setDate(baseDate.getDate() + 15);
  const nextDateStr = baseDate.toISOString().slice(0, 10);

  // Rotar automáticamente al siguiente hermano/papá
  const members = appData.familyMembers || [];
  const currIdx = members.findIndex((m) => m.name === currentItem.asignadoA);
  const nextMember = members[(currIdx + 1) % members.length] || members[0];

  const newVisit = {
    id: "c-vq-" + Date.now(),
    titulo: `Visita Quincenal Camilo (${nextDateStr})`,
    frecuencia: "Cada 15 días",
    fecha: nextDateStr,
    hora: currentItem.hora || "02:00 PM",
    asignadoA: nextMember.name,
    estado: "Programada",
    notas: `Programada automáticamente 15 días después de la visita de ${currentItem.asignadoA}`,
    creadoPor: currentUser.name,
    actualizadoEn: new Date().toISOString().slice(0, 16).replace("T", " ")
  };

  list.push(newVisit);
  await saveData(`Programó siguiente visita quincenal (+15 días: ${nextDateStr}) asignada a ${nextMember.name}`, "Camilo", "Visitas Quincenales");
}

// MODAL (+) PARA AGREGAR O EDITAR EN CUALQUIER PUNTO
function getModuleDef(profileKey, moduleKey) {
  const list = profileKey === "mama" ? MAMA_MODULES : CAMILO_MODULES;
  return list.find((m) => m.key === moduleKey) || list[0];
}

function openItemModal(profileKey, moduleKey, itemId = "", preselectedMember = "", allowManualTargetSelect = false) {
  const modDef = getModuleDef(profileKey, moduleKey);
  document.getElementById("item-profile").value = profileKey;
  document.getElementById("item-module").value = moduleKey;
  document.getElementById("item-id").value = itemId;

  const manualGroup = document.getElementById("group-manual-target");
  if (manualGroup) {
    if (allowManualTargetSelect && !itemId) {
      manualGroup.classList.remove("hidden");
      document.getElementById("manual-select-profile").value = profileKey;
      updateManualModuleOptions(moduleKey);
    } else {
      manualGroup.classList.add("hidden");
    }
  }

  const selectAsignado = document.getElementById("item-asignado");
  selectAsignado.innerHTML = (appData.familyMembers || []).map((m) =>
    `<option value="${m.name}">${m.name} (${m.role})</option>`
  ).join("");

  document.getElementById("label-extra1").textContent = modDef.extraLabel || "Detalle / Valor";
  document.getElementById("item-extra1").placeholder = modDef.extraPlaceholder || "";

  const quincenalGroup = document.getElementById("group-quincenal");
  if (modDef.isQuincenal) {
    quincenalGroup.classList.remove("hidden");
  } else {
    quincenalGroup.classList.add("hidden");
    document.getElementById("item-auto-quincena").checked = false;
  }

  if (itemId) {
    const list = appData[profileKey][moduleKey] || [];
    const existing = list.find((x) => x.id === itemId);
    if (existing) {
      document.getElementById("modal-title").textContent = `Editar en ${modDef.title}`;
      document.getElementById("item-titulo").value = existing.titulo || "";
      selectAsignado.value = existing.asignadoA || currentUser.name;
      document.getElementById("item-estado").value = existing.estado || "Pendiente";
      document.getElementById("item-fecha").value = existing.fecha || new Date().toISOString().slice(0, 10);
      document.getElementById("item-extra1").value = existing[modDef.extraField] || "";
      document.getElementById("item-notas").value = existing.notas || "";
    }
  } else {
    const profileTitle = profileKey === "mama" ? "Mamá" : "Camilo";
    document.getElementById("modal-title").textContent = allowManualTargetSelect
      ? `+ Agregar Asignación Manual ${preselectedMember ? "para " + preselectedMember : ""}`
      : `+ Agregar en ${modDef.title} (${profileTitle})`;
    document.getElementById("item-titulo").value = "";
    selectAsignado.value = preselectedMember || (selectedMemberFilter !== "ALL" ? selectedMemberFilter : currentUser.name);
    document.getElementById("item-estado").value = modDef.isQuincenal ? "Programada" : "Pendiente";
    document.getElementById("item-fecha").value = new Date().toISOString().slice(0, 10);
    document.getElementById("item-extra1").value = modDef.isQuincenal ? "02:00 PM" : "";
    document.getElementById("item-notas").value = "";
  }

  document.getElementById("item-modal").classList.remove("hidden");
}

function updateManualModuleOptions(selectedModuleKey = "") {
  const profKey = document.getElementById("manual-select-profile").value;
  document.getElementById("item-profile").value = profKey;
  const mods = profKey === "mama" ? MAMA_MODULES : CAMILO_MODULES;
  const modSelect = document.getElementById("manual-select-module");
  modSelect.innerHTML = mods.map((m) => `<option value="${m.key}">${m.icon} ${m.title}</option>`).join("");
  if (selectedModuleKey && mods.some((m) => m.key === selectedModuleKey)) {
    modSelect.value = selectedModuleKey;
  }
  onManualModuleChange();
}

function onManualModuleChange() {
  const profKey = document.getElementById("manual-select-profile").value;
  const modKey = document.getElementById("manual-select-module").value;
  document.getElementById("item-profile").value = profKey;
  document.getElementById("item-module").value = modKey;
  const modDef = getModuleDef(profKey, modKey);
  document.getElementById("label-extra1").textContent = modDef.extraLabel || "Detalle / Valor";
  document.getElementById("item-extra1").placeholder = modDef.extraPlaceholder || "";
  const quincenalGroup = document.getElementById("group-quincenal");
  if (modDef.isQuincenal) {
    quincenalGroup.classList.remove("hidden");
  } else {
    quincenalGroup.classList.add("hidden");
    document.getElementById("item-auto-quincena").checked = false;
  }
}

function openManualAssignModal(memberName = "", defaultProfile = "mama") {
  const targetMember = memberName || (activeIndividualMember !== "ALL_COLUMNS" ? activeIndividualMember : currentUser.name);
  const firstMod = defaultProfile === "camilo" ? CAMILO_MODULES[0].key : MAMA_MODULES[0].key;
  openItemModal(defaultProfile, firstMod, "", targetMember, true);
}

function openQuickAssignFor(memberName) {
  openManualAssignModal(memberName, currentProfile === "camilo" ? "camilo" : "mama");
}

function closeItemModal() {
  document.getElementById("item-modal").classList.add("hidden");
}

function setupModalEvents() {
  const form = document.getElementById("item-form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const profileKey = document.getElementById("item-profile").value;
    const moduleKey = document.getElementById("item-module").value;
    const itemId = document.getElementById("item-id").value;
    const modDef = getModuleDef(profileKey, moduleKey);

    const titulo = document.getElementById("item-titulo").value.trim();
    const asignadoA = document.getElementById("item-asignado").value;
    const estado = document.getElementById("item-estado").value;
    const fecha = document.getElementById("item-fecha").value;
    const extraVal = document.getElementById("item-extra1").value.trim();
    const notas = document.getElementById("item-notas").value.trim();
    const autoQuincena = document.getElementById("item-auto-quincena").checked;
    const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");

    appData[profileKey][moduleKey] = appData[profileKey][moduleKey] || [];
    const list = appData[profileKey][moduleKey];

    if (itemId) {
      const existing = list.find((x) => x.id === itemId);
      if (existing) {
        existing.titulo = titulo;
        existing.asignadoA = asignadoA;
        existing.estado = estado;
        existing.fecha = fecha;
        existing[modDef.extraField] = extraVal;
        existing.notas = notas;
        existing.actualizadoEn = nowStr;
      }
      closeItemModal();
      await saveData(`Actualizó '${titulo}' (Asignado a ${asignadoA})`, profileKey === "mama" ? "Mamá" : "Camilo", modDef.title);
    } else {
      const newItem = {
        id: `${profileKey.charAt(0)}-${Date.now()}`,
        titulo,
        asignadoA,
        estado,
        fecha,
        notas,
        creadoPor: currentUser.name,
        actualizadoEn: nowStr
      };
      newItem[modDef.extraField] = extraVal;
      if (modDef.isQuincenal) {
        newItem.frecuencia = "Cada 15 días";
      }
      list.push(newItem);

      if (modDef.isQuincenal && autoQuincena) {
        const d = new Date(fecha + "T12:00:00");
        d.setDate(d.getDate() + 15);
        const nextDate = d.toISOString().slice(0, 10);
        const members = appData.familyMembers || [];
        const currIdx = members.findIndex((m) => m.name === asignadoA);
        const nextMember = members[(currIdx + 1) % members.length] || members[0];
        list.push({
          id: `c-vq-${Date.now() + 1}`,
          titulo: `${titulo} (Siguiente Quincena)`,
          frecuencia: "Cada 15 días",
          fecha: nextDate,
          hora: extraVal || "02:00 PM",
          asignadoA: nextMember.name,
          estado: "Programada",
          notas: `Generada automáticamente cada 15 días después de ${asignadoA}`,
          creadoPor: currentUser.name,
          actualizadoEn: nowStr
        });
      }

      closeItemModal();
      await saveData(`Agregó '${titulo}' asignado a ${asignadoA}`, profileKey === "mama" ? "Mamá" : "Camilo", modDef.title);
    }
  });
}

async function triggerManualSync() {
  updateCrmStatusUI("Sincronizando con Google Drive...", "#f59e0b");
  try {
    const res = await fetch("/api/sync", { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      if (data.crm) appData.crm = data.crm;
      if (data.sync && data.sync.synced) {
        updateCrmStatusUI("CRM Drive Sincronizado ✓", "#10b981");
        renderCrmView();
      } else {
        updateCrmStatusUI("Respaldo Local Activo", "#38bdf8");
      }
    }
  } catch (e) {
    updateCrmStatusUI("Respaldo Local Activo", "#38bdf8");
  }
}

function exportCrmCsv() {
  const all = getAllTasksFlat();
  const headers = ["ID", "Perfil", "Modulo", "Tarea", "Responsable", "Fecha", "Detalle_Monto", "Estado", "Notas", "Actualizado_Por", "Fecha_Actualizacion"];
  const rows = [headers.join(",")];

  all.forEach((r) => {
    const it = r.item;
    const detail = it.monto || it.lugar || it.entidad || it.hora || it.prioridad || it.categoria || "-";
    const cols = [
      it.id,
      r.profileLabel,
      r.moduleTitle,
      it.titulo,
      it.asignadoA,
      it.fecha || "",
      detail,
      it.estado || "",
      it.notas || "",
      it.creadoPor || "",
      it.actualizadoEn || ""
    ].map((c) => `"${String(c).replace(/"/g, '""')}"`);
    rows.push(cols.join(","));
  });

  const csvContent = "\uFEFF" + rows.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Social_Link_CRM_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ============================================================================
// SISTEMA DE NOTIFICACIONES Y ALARMA SONORA PERSISTENTE
// Reglas:
//  1) Alerta #1: 24 horas antes del día de la asignación (desde las 08:00 AM en punto)
//  2) Alerta #2: El mismo día de la asignación a las 08:00 AM en punto
//  3) Sigue sonando continuamente hasta que el usuario presione ACEPTAR
// ============================================================================
const ALARM_HOUR_SHARP = 8; // 8:00 AM en punto
let alarmAudioCtx = null;
let alarmLoopInterval = null;
let currentlyRingingAlarms = [];
let isTestAlarmActive = false;

let alarmSystemInitialized = false;

function initAlarmSystem() {
  if (alarmSystemInitialized) return;
  alarmSystemInitialized = true;
  // Desbloquear contexto de audio tras la primera interacción del usuario en la página
  const unlockAudio = () => {
    try {
      if (!alarmAudioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) alarmAudioCtx = new AudioContextClass();
      }
      if (alarmAudioCtx && alarmAudioCtx.state === "suspended") {
        alarmAudioCtx.resume();
      }
    } catch (e) {}
  };
  document.addEventListener("click", unlockAudio, { once: false });
  document.addEventListener("keydown", unlockAudio, { once: false });

  // Solicitar permiso de notificaciones nativas del escritorio cuando esté disponible
  if ("Notification" in window && Notification.permission === "default") {
    document.addEventListener("click", () => {
      if (Notification.permission === "default") {
        Notification.requestPermission().catch(() => {});
      }
    }, { once: true });
  }

  // Verificar inmediatamente y revisar cada 15 segundos para disparar a las 8:00 AM en punto
  checkScheduledAlarms();
  setInterval(checkScheduledAlarms, 15000);
}

function getLocalDateStr(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function checkScheduledAlarms() {
  if (!appData || isTestAlarmActive) return;

  const now = new Date();
  const currentHour = now.getHours();

  // Las notificaciones del día y de 24h antes se activan a partir de las 8:00 AM en punto
  if (currentHour < ALARM_HOUR_SHARP) return;

  const todayStr = getLocalDateStr(now);
  const tomorrowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const tomorrowStr = getLocalDateStr(tomorrowDate);

  appData.acknowledgedAlarms = appData.acknowledgedAlarms || {};
  const localAck = JSON.parse(localStorage.getItem("sociallink_ack_alarms") || "{}");

  const dueAlarms = [];
  const allTasks = getAllTasksFlat();

  allTasks.forEach((entry) => {
    const it = entry.item;
    if (!it.fecha || it.estado === "Completado") return;

    // Alerta 24 horas antes (la asignación es mañana y ya son las 8:00 AM o más)
    if (it.fecha === tomorrowStr) {
      const ackKey = `${it.id}_24h_${it.fecha}`;
      if (!appData.acknowledgedAlarms[ackKey] && !localAck[ackKey]) {
        dueAlarms.push({
          ackKey,
          type: "24H_BEFORE",
          typeLabel: "⏰ FALTAN 24 HORAS (MAÑANA) • ALERTA 8:00 AM",
          entry
        });
      }
    }

    // Alerta el mismo día de la asignación a las 8:00 AM en punto
    if (it.fecha === todayStr) {
      const ackKey = `${it.id}_day_${it.fecha}`;
      if (!appData.acknowledgedAlarms[ackKey] && !localAck[ackKey]) {
        dueAlarms.push({
          ackKey,
          type: "SAME_DAY",
          typeLabel: "🚨 HOY ES EL DÍA DE LA ASIGNACIÓN • 8:00 AM",
          entry
        });
      }
    }
  });

  if (dueAlarms.length > 0) {
    currentlyRingingAlarms = dueAlarms;
    showPersistentAlarmOverlay(dueAlarms, false);
  }
}

function showPersistentAlarmOverlay(alarmsList, isTest) {
  const modal = document.getElementById("alarm-modal");
  const listContainer = document.getElementById("alarm-items-list");
  const badge = document.getElementById("alarm-type-badge");
  if (!modal || !listContainer) return;

  badge.textContent = isTest
    ? "MODO PRUEBA • ALARMA PERSISTENTE 8:00 AM / -24 HORAS"
    : "NOTIFICACIÓN OBLIGATORIA • 8:00 AM EN PUNTO";

  listContainer.innerHTML = alarmsList.map((al) => {
    const t = al.entry.item;
    const extra = t.monto || t.lugar || t.entidad || t.hora || t.prioridad || t.categoria || "";
    const rowClass = al.type === "SAME_DAY" ? "alarm-item-row same-day" : "alarm-item-row";
    return `
      <div class="${rowClass}">
        <span class="alarm-item-tag">${escapeHtml(al.typeLabel)}</span>
        <div class="alarm-item-title">${escapeHtml(al.entry.profileLabel)} (${escapeHtml(al.entry.moduleTitle)}): ${escapeHtml(t.titulo)}</div>
        <div class="alarm-item-meta">
          👤 Responsable: <strong>${escapeHtml(t.asignadoA)}</strong> &nbsp;|&nbsp;
          📅 Fecha límite: <strong>${escapeHtml(t.fecha)}</strong>
          ${extra ? ` &nbsp;|&nbsp; 📌 ${escapeHtml(extra)}` : ""}
        </div>
      </div>
    `;
  }).join("");

  modal.classList.remove("hidden");
  startContinuousAlarmSound();
  sendDesktopNotification(alarmsList);
}

function playSingleAlarmChime() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!alarmAudioCtx) alarmAudioCtx = new AudioContextClass();
    if (alarmAudioCtx.state === "suspended") {
      alarmAudioCtx.resume();
    }

    const now = alarmAudioCtx.currentTime;
    const notes = [880, 1108.73, 880, 1318.51]; // Secuencia clara de despertador / alerta urgente
    notes.forEach((freq, idx) => {
      const osc = alarmAudioCtx.createOscillator();
      const gain = alarmAudioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.22);

      gain.gain.setValueAtTime(0.001, now + idx * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.35, now + idx * 0.22 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.22 + 0.19);

      osc.connect(gain);
      gain.connect(alarmAudioCtx.destination);
      osc.start(now + idx * 0.22);
      osc.stop(now + idx * 0.22 + 0.2);
    });
  } catch (e) {
    console.warn("Audio bloqueado temporalmente hasta interacción:", e);
  }
}

function startContinuousAlarmSound() {
  if (alarmLoopInterval) return; // Ya está sonando continuamente
  playSingleAlarmChime();
  alarmLoopInterval = setInterval(() => {
    playSingleAlarmChime();
  }, 1800);
}

function stopContinuousAlarmSound() {
  if (alarmLoopInterval) {
    clearInterval(alarmLoopInterval);
    alarmLoopInterval = null;
  }
}

function sendDesktopNotification(alarmsList) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try {
    const first = alarmsList[0];
    const countTxt = alarmsList.length > 1 ? ` (+${alarmsList.length - 1} más)` : "";
    new Notification("🔔 Social Link — Asignación Familiar (8:00 AM)", {
      body: `${first.entry.profileLabel}: ${first.entry.item.titulo} (${first.entry.item.asignadoA})${countTxt}. Abre Social Link y pulsa ACEPTAR para detener la alarma.`,
      requireInteraction: true
    });
  } catch (e) {}
}

async function acknowledgeActiveAlarms() {
  stopContinuousAlarmSound();
  const modal = document.getElementById("alarm-modal");
  if (modal) modal.classList.add("hidden");

  if (isTestAlarmActive) {
    isTestAlarmActive = false;
    currentlyRingingAlarms = [];
    return;
  }

  if (currentlyRingingAlarms.length > 0) {
    appData.acknowledgedAlarms = appData.acknowledgedAlarms || {};
    const localAck = JSON.parse(localStorage.getItem("sociallink_ack_alarms") || "{}");
    const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");

    const titles = [];
    currentlyRingingAlarms.forEach((al) => {
      appData.acknowledgedAlarms[al.ackKey] = {
        acceptedBy: currentUser.name,
        acceptedAt: stamp
      };
      localAck[al.ackKey] = true;
      titles.push(`${al.entry.profileLabel}: ${al.entry.item.titulo}`);
    });

    localStorage.setItem("sociallink_ack_alarms", JSON.stringify(localAck));
    currentlyRingingAlarms = [];

    await saveData(
      `Confirmó (ACEPTAR) alarma de notificación: ${titles.join("; ")}`,
      "Alertas 8:00 AM",
      "Notificaciones"
    );
  }
}

function triggerTestAlarm() {
  isTestAlarmActive = true;
  const all = getAllTasksFlat();
  const sampleEntry = all[0] || {
    profileLabel: "Mamá",
    moduleTitle: "Cuota Alimentaria",
    item: {
      id: "test-1",
      titulo: "Ejemplo de Asignación Programada",
      asignadoA: currentUser.name,
      fecha: getLocalDateStr(new Date()),
      monto: "$ 250.000"
    }
  };

  showPersistentAlarmOverlay([
    {
      ackKey: "test_24h",
      type: "24H_BEFORE",
      typeLabel: "⏰ PRUEBA ALERTA #1 • 24 HORAS ANTES (8:00 AM)",
      entry: sampleEntry
    },
    {
      ackKey: "test_day",
      type: "SAME_DAY",
      typeLabel: "🚨 PRUEBA ALERTA #2 • DÍA DE LA ASIGNACIÓN (8:00 AM EN PUNTO)",
      entry: sampleEntry
    }
  ], true);
}
