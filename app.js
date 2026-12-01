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
  syncRev: 2,
  crm: {
    spreadsheetId: "13kuhcGPjXAwZesfsipqbXj8hMryNuvw5mFzC8NhnapY",
    spreadsheetUrl: "https://docs.google.com/spreadsheets/d/13kuhcGPjXAwZesfsipqbXj8hMryNuvw5mFzC8NhnapY/edit",
    lastSync: null,
    status: "synced"
  },
  familyMembers: [
    { id: "michael", name: "Michael", role: "Hermano", color: "#0088ff" },
    { id: "sandra", name: "Sandra", role: "Hermana", color: "#00c8ff" },
    { id: "daniel", name: "Daniel", role: "Hermano", color: "#3b82f6" },
    { id: "andres", name: "Andrés", role: "Hermano", color: "#06b6d4" },
    { id: "arturo", name: "Arturo", role: "Papá", color: "#1d4ed8" }
  ],
  mama: {
    cuota_alimentaria: [],
    necesidades_medicas: [],
    pedir_citas: [],
    citas_programadas: [],
    autorizaciones_recaudos: [],
    asignaciones_hermano: []
  },
  camilo: {
    pago_fundacion: [],
    visitas_medicas: [],
    medicamentos_reclamos: [],
    medicamentos_entregar: [],
    visitas_quincenales: [],
    asignaciones_hermano: []
  },
  historial: [],
  acknowledgedAlarms: {}
};

// ============================================================================
// SINCRONIZACIÓN EN TIEMPO REAL CIFRADA (AES-256-GCM) + PWA INSTALABLE MÓVIL
// ============================================================================
const CLEAN_RESET_TOKEN = "sociallink_clean_zero_2026_12_01_v1";
const CLOUD_VAULT_URL = "https://api.restful-api.dev/objects/ff808181a2289a8e01a2332dc78745aa";
const REALTIME_SSE_TOPIC = "sl_fm_rt_8c4e29a7b1d6f305";
const PUBLIC_WEB_URL = "https://androitecni-cmd.github.io/social-link/";
const CLIENT_INSTANCE_ID = "cli-" + Math.random().toString(36).slice(2, 10);

let vaultCryptoKeyPromise = null;
let realtimeSyncInitialized = false;
let isSyncingCloud = false;
let deferredPwaPrompt = null;

function getVaultCryptoKey() {
  if (!vaultCryptoKeyPromise && window.crypto && window.crypto.subtle) {
    const enc = new TextEncoder();
    vaultCryptoKeyPromise = window.crypto.subtle.importKey(
      "raw",
      enc.encode("SL_FLOREZMUNERA_E2EE_SYNC_VAULT_2026"),
      { name: "PBKDF2" },
      false,
      ["deriveKey"]
    ).then((baseKey) =>
      window.crypto.subtle.deriveKey(
        {
          name: "PBKDF2",
          salt: enc.encode(AUTH_SALT + "_CLOUD_V1"),
          iterations: 50000,
          hash: "SHA-256"
        },
        baseKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
      )
    );
  }
  return vaultCryptoKeyPromise;
}

function bytesToBase64(bytes) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function encryptStateForCloud(stateObj) {
  const key = await getVaultCryptoKey();
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const plainBytes = new TextEncoder().encode(JSON.stringify(stateObj));
  const cipherBuf = await window.crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plainBytes);
  return {
    iv: bytesToBase64(iv),
    ct: bytesToBase64(new Uint8Array(cipherBuf))
  };
}

async function decryptStateFromCloud(ivB64, ctB64) {
  if (!ivB64 || !ctB64) return null;
  const key = await getVaultCryptoKey();
  const iv = base64ToBytes(ivB64);
  const ct = base64ToBytes(ctB64);
  const plainBuf = await window.crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
  return JSON.parse(new TextDecoder().decode(plainBuf));
}

async function fetchRemoteCloudState() {
  try {
    const res = await fetch(`${CLOUD_VAULT_URL}?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return null;
    const wrapper = await res.json();
    const d = wrapper && wrapper.data;
    if (!d || !d.ct || !d.iv) return null;
    const decrypted = await decryptStateFromCloud(d.iv, d.ct);
    if (decrypted && decrypted.mama && decrypted.camilo && decrypted.familyMembers) {
      decrypted.syncRev = decrypted.syncRev || d.rev || 2;
      return decrypted;
    }
  } catch (e) {}
  return null;
}

async function pushStateToCloud(stateObj) {
  try {
    const encrypted = await encryptStateForCloud(stateObj);
    const body = {
      name: "sociallink_sync_vault_v1",
      data: {
        v: 1,
        rev: stateObj.syncRev,
        updatedBy: currentUser.name,
        iv: encrypted.iv,
        ct: encrypted.ct
      }
    };
    const putRes = await fetch(CLOUD_VAULT_URL, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (putRes.ok) {
      // Notificación instantánea SSE para todos los celulares abiertos
      fetch(`https://ntfy.sh/${REALTIME_SSE_TOPIC}`, {
        method: "POST",
        body: JSON.stringify({ rev: stateObj.syncRev, client: CLIENT_INSTANCE_ID })
      }).catch(() => {});
      return true;
    }
  } catch (e) {}
  return false;
}

async function pullLatestCloudState(silent = true) {
  if (isSyncingCloud) return false;
  isSyncingCloud = true;
  try {
    const remote = await fetchRemoteCloudState();
    if (remote && (remote.syncRev || 0) > ((appData && appData.syncRev) || 0)) {
      appData = remote;
      localStorage.setItem("sociallink_data_backup", JSON.stringify(appData));
      renderAll();
      checkScheduledAlarms();
      if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
        fetch("/api/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(appData)
        }).catch(() => {});
      }
      if (!silent) {
        updateCrmStatusUI("🟢 Sincronizado en tiempo real", "#4d8b55");
      }
      return true;
    }
  } finally {
    isSyncingCloud = false;
  }
  return false;
}

function initRealtimeSync() {
  if (realtimeSyncInitialized) return;
  realtimeSyncInitialized = true;

  // Diferir la conexión SSE 900ms para no mantener el navegador móvil en estado "cargando"
  setTimeout(() => {
    if ("EventSource" in window) {
      try {
        const es = new EventSource(`https://ntfy.sh/${REALTIME_SSE_TOPIC}/sse`);
        es.onmessage = (ev) => {
          try {
            const msg = JSON.parse(ev.data);
            const payload = msg && msg.message ? JSON.parse(msg.message) : null;
            if (payload && payload.client !== CLIENT_INSTANCE_ID) {
              pullLatestCloudState(false);
            }
          } catch (e) {
            pullLatestCloudState(true);
          }
        };
      } catch (e) {}
    }
  }, 900);

  // Respaldo periódico y al desbloquear pantalla del celular
  setInterval(() => pullLatestCloudState(true), 12000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") pullLatestCloudState(true);
  });
  window.addEventListener("focus", () => pullLatestCloudState(true));
}

function updateInstallButtonsVisibility() {
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const btnTop = document.getElementById("btn-install-app");
  const btnLogin = document.getElementById("btn-install-login");
  if (btnTop) btnTop.classList.toggle("hidden", isStandalone);
  if (btnLogin) btnLogin.classList.toggle("hidden", isStandalone);
}

function initPwaSupport() {
  updateInstallButtonsVisibility();

  if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
    window.addEventListener("load", async () => {
      try {
        if ("caches" in window) {
          const keys = await caches.keys();
          await Promise.all(keys.filter((k) => k !== "social-link-pwa-v2").map((k) => caches.delete(k)));
        }
        const reg = await navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
        reg.update().catch(() => {});
      } catch (e) {}
    });
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPwaPrompt = e;
    updateInstallButtonsVisibility();
  });

  window.addEventListener("appinstalled", () => {
    deferredPwaPrompt = null;
    updateInstallButtonsVisibility();
    closePwaInstallModal();
    updateCrmStatusUI("📲 Acceso directo de Social Link instalado ✓", "#4d8b55");
  });
}

async function handleInstallAppClick() {
  if (deferredPwaPrompt) {
    deferredPwaPrompt.prompt();
    try {
      const choice = await deferredPwaPrompt.userChoice;
      if (choice && choice.outcome === "accepted") {
        deferredPwaPrompt = null;
        updateInstallButtonsVisibility();
      }
    } catch (e) {}
    return;
  }

  const ua = navigator.userAgent || "";
  const isIOS = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isChromeIOS = /CriOS/i.test(ua);
  const isInAppWebView = /WhatsApp|FBAN|FBAV|Instagram|Line/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

  const stepsBox = document.getElementById("pwa-device-steps");
  if (stepsBox) {
    if (isStandalone) {
      stepsBox.innerHTML = `
        <div class="pwa-step-card">
          <strong>✅ Ya estás usando la aplicación instalada</strong><br/>
          Social Link ya está abierto desde el icono de tu pantalla de inicio.
        </div>
      `;
    } else if (isIOS && isInAppWebView) {
      stepsBox.innerHTML = `
        <div class="pwa-step-card">
          <strong>⚠️ Paso previo obligatorio (WhatsApp en iPhone):</strong><br/>
          Dentro del visor interno de WhatsApp, Apple oculta la opción de crear acceso directo. Toca el icono de la <strong>brújula (🧭)</strong> en la esquina inferior derecha para saltar a <strong>Safari real</strong> (o pulsa <em>Copiar enlace</em> abajo y pégalo directo en la app Safari o Chrome).
        </div>
        <div class="pwa-step-card">
          <strong>Ya en Safari o Chrome:</strong> Toca el botón <strong>Compartir (⬆️)</strong>, baja la lista y elige <strong>"Agregar a pantalla de inicio"</strong> (si no se ve a primera vista, toca <strong>"Ver más"</strong> o <strong>"Editar acciones"</strong> al final).
        </div>
      `;
    } else if (isIOS && isChromeIOS) {
      stepsBox.innerHTML = `
        <div class="pwa-step-card">
          <strong>Paso 1 (Chrome en iPhone):</strong> No busques en los 3 puntos <strong>(•••)</strong> de abajo. Mira arriba del todo en la <strong>barra de dirección</strong> (a la derecha del enlace) y toca el icono <strong>Compartir (⬆️)</strong>.
        </div>
        <div class="pwa-step-card">
          <strong>Paso 2:</strong> Desliza la lista blanca hacia abajo y toca <strong>"Agregar a la pantalla de inicio"</strong> (si no aparece, toca <strong>"Editar acciones..."</strong> abajo del todo para activarlo) y confirma en <strong>Agregar</strong>.
        </div>
      `;
    } else if (isIOS) {
      stepsBox.innerHTML = `
        <div class="pwa-step-card">
          <strong>⚠️ Si viniste desde WhatsApp:</strong> Aunque parezca Safari, si arriba a la izquierda dice <em>"Cerrar" / "Listo"</em> y abajo a la derecha ves una <strong>brújula (🧭)</strong>, toca primero esa <strong>brújula (🧭)</strong> para pasar a la app real de Safari.
        </div>
        <div class="pwa-step-card">
          <strong>En la app Safari del iPhone:</strong> Toca <strong>Compartir (⬆️)</strong> en la barra (o <strong>••• → Compartir</strong>), desliza hacia abajo y toca <strong>"Agregar a pantalla de inicio"</strong> (si está oculto, toca <strong>"Ver más"</strong> o <strong>"Editar acciones"</strong> al final de la lista).
        </div>
      `;
    } else if (isAndroid) {
      stepsBox.innerHTML = `
        <div class="pwa-step-card">
          <strong>Paso 1 (Android):</strong> Si abriste desde WhatsApp, toca <strong>⋮ → Abrir en Chrome</strong>.
        </div>
        <div class="pwa-step-card">
          <strong>Paso 2:</strong> En Chrome toca el menú <strong>(⋮)</strong> arriba a la derecha y elige <strong>"Instalar aplicación"</strong> o <strong>"Agregar a la pantalla principal"</strong>.
        </div>
      `;
    } else {
      stepsBox.innerHTML = `
        <div class="pwa-step-card">
          <strong>📱 En Android (Chrome):</strong> Abre el enlace directamente en Chrome y pulsa este botón amarillo <strong>📲 Instalar App</strong> o <strong>⋮ → Instalar aplicación</strong>.
        </div>
        <div class="pwa-step-card">
          <strong>🍏 En iPhone (Safari o Chrome):</strong> Abre el enlace directamente en la app Safari o Chrome (fuera de WhatsApp), toca <strong>Compartir (⬆️)</strong> y elige <strong>"Agregar a pantalla de inicio"</strong>.
        </div>
      `;
    }
  }

  const modal = document.getElementById("pwa-install-modal");
  if (modal) modal.classList.remove("hidden");
}

function closePwaInstallModal() {
  const modal = document.getElementById("pwa-install-modal");
  if (modal) modal.classList.add("hidden");
}

async function copyWebAppLink() {
  const targetUrl = window.location.hostname.includes("github.io") ? window.location.href : PUBLIC_WEB_URL;
  try {
    await navigator.clipboard.writeText(targetUrl);
    updateCrmStatusUI("📋 Enlace web copiado para compartir con la familia ✓", "#4d8b55");
  } catch (e) {}
  closePwaInstallModal();
}

document.addEventListener("DOMContentLoaded", async () => {
  // Limpieza única de registros de prueba antiguos en navegadores previos
  if (!localStorage.getItem(CLEAN_RESET_TOKEN)) {
    localStorage.removeItem("sociallink_data_backup");
    localStorage.removeItem("sociallink_ack_alarms");
    localStorage.setItem(CLEAN_RESET_TOKEN, "1");
  }

  initPwaSupport();
  setupLoginEvents();
  setupModalEvents();
  await loadData();

  // Verificación estricta: nadie accede sin haber validado un hash autorizado.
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
  selectedMemberFilter = activeIndividualMember === "ALL_COLUMNS"
    ? "ALL"
    : (activeIndividualMember || currentUser.name);
  updateUserBadge();
  renderAll();
  initAlarmSystem();
  initRealtimeSync();
  updateCrmStatusUI("🟢 En línea • Sincronización familiar en tiempo real activa", "#4d8b55");
}

function lockProtectedApp() {
  document.getElementById("app-container").classList.add("hidden");
  document.getElementById("login-screen").classList.remove("hidden");
}

async function loadData() {
  let candidates = [];

  // 1. Consultar bóveda en la nube en tiempo real (compartida entre todos los celulares de los hermanos)
  const remoteCloud = await fetchRemoteCloudState();
  if (remoteCloud) candidates.push(remoteCloud);

  // 2. Si corre en servidor local (localhost), consultar también /api/data
  if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
    try {
      const res = await fetch("/api/data");
      if (res.ok) {
        const localApiData = await res.json();
        if (localApiData && localApiData.mama && localApiData.camilo) {
          candidates.push(localApiData);
        }
      }
    } catch (e) {}
  }

  // 3. Consultar respaldo local del dispositivo
  const cached = localStorage.getItem("sociallink_data_backup");
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.mama && parsed.camilo && parsed.familyMembers) {
        candidates.push(parsed);
      }
    } catch (e) {}
  }

  if (candidates.length > 0) {
    candidates.sort((a, b) => (b.syncRev || 0) - (a.syncRev || 0));
    appData = candidates[0];
  } else {
    appData = JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA));
  }

  if (!appData.crm || !appData.crm.spreadsheetUrl) {
    appData.crm = JSON.parse(JSON.stringify(DEFAULT_INITIAL_DATA.crm));
  }
  appData.syncRev = appData.syncRev || 2;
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

  appData.syncRev = Date.now();
  appData.lastUpdatedBy = currentUser.name;
  localStorage.setItem("sociallink_data_backup", JSON.stringify(appData));
  renderAll();
  updateCrmStatusUI("🔄 Sincronizando en tiempo real...", "#c88a2b");

  const cloudOk = await pushStateToCloud(appData);

  let localDriveOk = false;
  if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
    try {
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(appData)
      });
      if (res.ok) {
        const result = await res.json();
        if (result.crm) appData.crm = result.crm;
        localDriveOk = !!(result.sync && result.sync.synced);
        renderCrmView();
      }
    } catch (err) {}
  }

  if (cloudOk || localDriveOk) {
    updateCrmStatusUI("🟢 Sincronizado en tiempo real con toda la familia ✓", "#4d8b55");
  } else {
    updateCrmStatusUI("⚠️ Guardado en este dispositivo (sin red temporal)", "#c88a2b");
  }
}

function updateCrmStatusUI(text, color) {
  const bottomStatus = document.getElementById("bottom-sync-status");
  if (!bottomStatus) return;
  if (!text || text === "Guardado en Local") {
    bottomStatus.textContent = "";
    return;
  }
  bottomStatus.textContent = text;
  bottomStatus.style.color = color || "var(--text-muted)";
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
  activeIndividualMember = memberName === "ALL" ? "ALL_COLUMNS" : memberName;
  renderMemberFilterChips();
  renderSiblingsBoard();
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
    // Dentro de Mamá y Camilo siempre se muestran todos los miembros de la familia sin filtrar
    const filteredItems = rawItems;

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
          <h3 style="font-size:1.15rem;color:var(--text-main);">No hay asignaciones registradas en ${activeMod.title}</h3>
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
            <div class="point-kicker">
              PERFIL ${profileTitle.toUpperCase()} — PANTALLA INDIVIDUAL DE ASIGNACIONES
            </div>
            <h2 class="point-main-heading">${activeMod.title}</h2>
            <p class="point-main-subtitle">${activeMod.subtitle}</p>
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
    const filteredItems = rawItems;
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
  selectedMemberFilter = memberName === "ALL_COLUMNS" ? "ALL" : memberName;
  renderMemberFilterChips();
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
            <h3 style="font-size:1.3rem;font-weight:800;color:var(--text-main);">Panel Individual: ${memberObj.name} (${memberObj.role})</h3>
            <p style="font-size:0.86rem;color:var(--text-muted);">Control individual de todas las necesidades de <strong>Mamá</strong> y <strong>Camilo</strong> asignadas a ${memberObj.name}. Pulsa <strong>+</strong> en cualquier necesidad para agregar una tarea manualmente.</p>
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
          const badgeColor = t.profileKey === "mama" ? "#8c5630" : "#6b5a2b";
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
    selectAsignado.value = preselectedMember || (currentProfile === "asignaciones" && selectedMemberFilter !== "ALL" ? selectedMemberFilter : currentUser.name);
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
  updateCrmStatusUI("🔄 Sincronizando nube familiar y Google Drive...", "#c88a2b");
  const pulled = await pullLatestCloudState(true);
  let pushed = false;
  if (!pulled && appData) {
    pushed = await pushStateToCloud(appData);
  }

  if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
    try {
      const res = await fetch("/api/sync", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        if (data.crm) appData.crm = data.crm;
        renderCrmView();
      }
    } catch (e) {}
  }

  if (pulled || pushed) {
    updateCrmStatusUI("🟢 Sincronizado en tiempo real con toda la familia ✓", "#4d8b55");
  } else {
    updateCrmStatusUI("🟢 Datos al día en tiempo real ✓", "#4d8b55");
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
