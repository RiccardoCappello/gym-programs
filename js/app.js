// GymCoach SPA — 4-Tab RunningCoach-style PWA (Allenamento · Libreria · Progressi · Impostazioni)
import { getExerciseSvg, ICONS } from "./svgs.js";
import { getLang, setLang, t } from "./i18n.js";
import { generateProgram, getSwapCandidates } from "./generator.js";
import {
  loadAllData, saveAllData, ensureProgramState, effectiveWeeks, startProgramCycle, getPhaseForWeek,
  allExercisesFlat, calcSessionTonnage, calcWeekTonnage, calcWeekAvgSteps,
  calcProgramProgress, getPrevWeekRef, computeLoadSuggestion, copyExerciseFromPrevWeek, hasPrevWeekSessionData,
  copySessionFromPrevWeek, calcExercisePRs, parseRestSeconds,
  buildCsv, loadCloudConfig, saveCloudConfig, verifyPrivateRepo,
  backupToGitHub, restoreFromGitHub, isDailyBackupDue
} from "./store.js";
import { GymTimer, haptic } from "./timer.js";

const DAYS_LABELS = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
const INSTALL_DISMISSED_KEY = "carlo_martello_install_dismissed";

let catalog = [];
let programCache = {};
let allData = loadAllData();
let currentProgram = null;
let currentView = "workout"; // "workout" | "library" | "progress" | "settings"
let libraryFilter = "all";   // "all" | "running" | "gym" | "home" | "custom"
let collapsedLibCats = new Set();
let expandedDoneExercises = new Set();
let deferredInstallPrompt = null;
let swUpdateReady = false;
let weekStripOpen = false;
let pendingCycleProgramId = null;
let genState = {
  step: "form",
  seed: 0,
  opts: { title: "", weeks: 8, days: 3, split: "full", equipment: "gym", goal: "hypertrophy", level: "intermediate", finisher: "cardio" },
  draft: null
};
let timer = null;

function isStandaloneMode() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function isIosDevice() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function formatElapsed(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function updateLiveSessionClock() {
  const el = document.getElementById("live-duration");
  if (!el || !currentProgram || currentView !== "workout") return;
  const pState = ensureProgramState(allData, currentProgram);
  const wk = pState.weeks[pState.currentWeek];
  const sObj = wk?.sessions?.[pState.activeTab];
  if (sObj && sObj.startedAt && !sObj.completed) {
    el.textContent = formatElapsed(Date.now() - sObj.startedAt);
  }
}

function renderPwaBanners() {
  const host = document.getElementById("pwa-banners");
  if (!host) return;
  const parts = [];

  if (swUpdateReady) {
    parts.push(`
      <div class="pwa-banner update">
        <span class="pwa-banner-text">${t("pwa_update_msg")}</span>
        <button type="button" class="btn btn-sm btn-primary" data-action="pwa-reload">${t("pwa_update_btn")}</button>
      </div>
    `);
  }

  let dismissed = false;
  try { dismissed = localStorage.getItem(INSTALL_DISMISSED_KEY) === "1"; } catch {}

  if (!isStandaloneMode() && !dismissed) {
    if (deferredInstallPrompt) {
      parts.push(`
        <div class="pwa-banner">
          <span class="pwa-banner-text">${t("pwa_install_android")}</span>
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0">
            <button type="button" class="btn btn-sm btn-primary" data-action="pwa-install">${t("pwa_install_btn")}</button>
            <button type="button" class="btn btn-ghost pwa-dismiss" data-action="pwa-dismiss-install" aria-label="Chiudi">×</button>
          </div>
        </div>
      `);
    } else if (isIosDevice()) {
      parts.push(`
        <div class="pwa-banner">
          <span class="pwa-banner-text">${t("pwa_install_ios")}</span>
          <button type="button" class="btn btn-ghost pwa-dismiss" data-action="pwa-dismiss-install" aria-label="Chiudi">×</button>
        </div>
      `);
    }
  }

  host.innerHTML = parts.join("");
}

function findExerciseDef(prog, sessId, exId) {
  const sess = (prog?.sessions || []).find(s => s.id === sessId);
  if (!sess || !sess.blocks) return null;
  for (const b of sess.blocks) {
    const found = (b.exercises || []).find(e => e.id === exId);
    if (found) return found;
  }
  return null;
}

// ------------------------------------------------------------------ Helpers
function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add("hidden"), 2500);
}

function persist() {
  saveAllData(allData);
}

function renderThumb(svgKey, title, badge, cues = [], planB = "") {
  const payload = encodeURIComponent(JSON.stringify({ svgKey, title, badge, cues, planB }));
  return `
    <button type="button" class="svg-thumb" data-svg-modal="${payload}" title="Schema e cue tecnici">
      ${getExerciseSvg(svgKey)}
      <span class="svg-thumb-ico">${ICONS.expand}</span>
    </button>
  `;
}

// ------------------------------------------------------------------ Data & Routing
async function loadCatalog() {
  try {
    const res = await fetch("programs/index.json", { cache: "no-cache" });
    const json = await res.json();
    catalog = json.programs || [];
  } catch {
    catalog = [];
  }
  for (const cp of allData.customPrograms || []) {
    programCache[cp.id] = cp;
    if (!catalog.some(c => c.id === cp.id)) {
      catalog.push({
        id: cp.id,
        title: cp.title,
        subtitle: cp.subtitle || `${cp.weeks} Settimane`,
        weeks: cp.weeks,
        sessionsPerWeek: (cp.sessions || []).length,
        custom: true
      });
    }
  }
}

async function selectProgram(id, switchToWorkout = false) {
  const lang = getLang();
  const cacheKey = `${lang}:${id}`;
  let prog = programCache[cacheKey] || programCache[id];
  if (!prog) {
    const meta = catalog.find(c => c.id === id);
    if (!meta || !meta.file) return false;
    const urls = lang === "fr"
      ? [`programs/fr/${id}.json`, meta.file]
      : [meta.file];
    for (const url of urls) {
      try {
        const res = await fetch(url, { cache: "no-cache" });
        if (res.ok) {
          prog = await res.json();
          programCache[cacheKey] = prog;
          break;
        }
      } catch {}
    }
    if (!prog) {
      showToast(lang === "fr" ? "Impossible de charger le programme." : "Impossibile caricare la scheda.");
      return false;
    }
  }
  currentProgram = prog;
  allData.activeProgramId = prog.id;
  ensureProgramState(allData, prog);
  persist();
  timer.setProgramPresets(prog.timer);
  if (switchToWorkout) currentView = "workout";
  render();
  return true;
}

function setView(view) {
  currentView = view;
  weekStripOpen = false;
  if (location.hash !== `#/${view}`) {
    history.replaceState(null, "", `#/${view}`);
  }
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
}

// ------------------------------------------------------------------ Shell Render
function render() {
  renderTopbar();
  renderBottomTabs();

  const timerDock = document.getElementById("timer-dock");
  if (timerDock) {
    const showTimer = currentView === "workout" && !!currentProgram;
    timerDock.classList.toggle("hidden", !showTimer);
  }

  const container = document.getElementById("app-content");
  if (currentView === "library") {
    container.innerHTML = renderLibraryView();
  } else if (currentView === "progress") {
    container.innerHTML = currentProgram ? renderProgressView(currentProgram, ensureProgramState(allData, currentProgram)) : renderLibraryView();
  } else if (currentView === "settings") {
    container.innerHTML = renderSettingsView();
  } else {
    container.innerHTML = currentProgram ? renderWorkoutView(currentProgram, ensureProgramState(allData, currentProgram)) : renderLibraryView();
  }
}

function applyStaticI18n() {
  document.documentElement.lang = getLang();
  const map = {
    "tab-timer-rest": t("timer_rest_tab"),
    "tab-timer-emom": t("timer_emom_tab"),
    "tab-timer-plates": t("timer_plates_tab"),
    "btn-close-timer": t("timer_close"),
    "btn-timer-reset": t("timer_reset"),
    "timer-badge": t("timer_badge_rest"),
    "timer-substatus": t("timer_tap_preset"),
    "btn-confirm-cycle": t("modal_cycle_confirm")
  };
  for (const [id, text] of Object.entries(map)) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }
  const startBtn = document.getElementById("btn-timer-start");
  if (startBtn && (!timer || !timer.running)) startBtn.textContent = t("timer_start");
  const cuesLbl = document.querySelector("#svg-modal .section-label .accent");
  if (cuesLbl) cuesLbl.textContent = t("modal_cues_title");
  const guideBadge = document.querySelector("#guide-modal .mono");
  if (guideBadge) guideBadge.textContent = t("modal_guide_badge");
  const guideTitle = document.getElementById("guide-modal-title");
  if (guideTitle) guideTitle.textContent = t("modal_guide_title");
  const cycleBadge = document.querySelector("#cycle-modal .mono");
  if (cycleBadge) cycleBadge.textContent = t("modal_cycle_badge");
  const cycleDur = document.querySelector("#cycle-modal .field-label");
  if (cycleDur) cycleDur.textContent = t("modal_cycle_dur");
  const cycleReset = document.querySelector("#cycle-reset-wrap .hint");
  if (cycleReset) cycleReset.textContent = t("modal_cycle_reset");
}

function renderTopbar() {
  let rightHtml = "";
  if (currentProgram && (currentView === "workout" || currentView === "progress")) {
    const pState = ensureProgramState(allData, currentProgram);
    const prog = calcProgramProgress(currentProgram, pState);
    rightHtml = `<span class="top-meta">S<strong>${pState.currentWeek}</strong>/${prog.weeks} · <strong>${prog.pct}%</strong></span>`;
  } else if (currentView === "library") {
    rightHtml = `<span class="top-meta"><strong>${catalog.length}</strong> ${t("meta_programs")}</span>`;
  } else {
    const cfg = loadCloudConfig();
    rightHtml = `<span class="top-meta">${cfg?.repo ? t("meta_cloud_on") : t("meta_cloud_off")}</span>`;
  }

  const lang = getLang();
  const nextLang = lang === "it" ? "fr" : "it";

  document.getElementById("topbar").innerHTML = `
    <div class="wrap topbar-inner">
      <div class="topbar-row">
        <a class="brand" href="#/workout" data-nav="workout">
          <img src="icon.svg" alt="" class="brand-icon" />
          <span class="brand-title">Carlo Martello</span>
        </a>
        <div style="display:flex;align-items:center;gap:8px">
          ${rightHtml}
          <button type="button" class="btn btn-sm mono" data-set-lang="${nextLang}" title="${t("lang_label")}" style="padding:4px 7px;font-size:11px">${lang.toUpperCase()}</button>
        </div>
      </div>
    </div>
  `;
}

function renderBottomTabs() {
  const nav = document.getElementById("bottom-tabs");
  if (!nav) return;
  const items = [
    { id: "workout", label: t("nav_workout"), icon: ICONS.dumbbell },
    { id: "library", label: t("nav_library"), icon: ICONS.library },
    { id: "progress", label: t("nav_progress"), icon: ICONS.progress },
    { id: "settings", label: t("nav_settings"), icon: ICONS.settings }
  ];
  nav.innerHTML = items.map(it => `
    <button type="button" class="bottom-tab ${currentView === it.id ? "on" : ""}" data-nav="${it.id}">
      ${it.icon}
      <span>${it.label}</span>
    </button>
  `).join("");
}

// ------------------------------------------------------------------ Workout View
function renderWorkoutView(prog, pState) {
  const nWeeks = effectiveWeeks(prog, pState);
  const w = pState.currentWeek;
  const wk = pState.weeks[w];
  const phase = getPhaseForWeek(prog, w, nWeeks);
  const allSessions = prog.sessions || [];
  const sessions = (phase.sessionIds && phase.sessionIds.length)
    ? allSessions.filter(s => phase.sessionIds.includes(s.id))
    : allSessions;

  // Ensure activeTab is a valid workout session for this week
  const validTabs = sessions.map(s => s.id);
  if (!validTabs.includes(pState.activeTab)) {
    pState.activeTab = validTabs[0] || "";
  }

  const subTabs = sessions.map(s => ({
    id: s.id,
    label: s.tabLabel || s.id,
    done: !!wk.sessions[s.id]?.completed
  }));

  const schedText = phase.schedule || prog.schedule || (sessions.length === 1 ? t("sessions_per_week_1") : t("sessions_per_week_n", { n: sessions.length }));

  const weekStripHtml = weekStripOpen ? `
    <div class="week-strip no-scrollbar" style="margin-top:4px">
      ${Array.from({ length: nWeeks }, (_, i) => {
        const wn = i + 1;
        const wObj = pState.weeks[wn];
        const wPhase = getPhaseForWeek(prog, wn, nWeeks);
        const wSess = (wPhase.sessionIds && wPhase.sessionIds.length)
          ? allSessions.filter(s => wPhase.sessionIds.includes(s.id))
          : allSessions;
        const doneCount = wSess.filter(s => wObj?.sessions?.[s.id]?.completed).length;
        return `
          <button type="button" class="week-btn ${wn === w ? "active" : ""}" data-week="${wn}">
            <span>S${wn}</span>
            <span class="week-dots">
              ${wSess.map((_, idx) => `<span class="${idx < doneCount ? "done" : ""}"></span>`).join("")}
            </span>
          </button>
        `;
      }).join("")}
    </div>
  ` : "";

  const headerHtml = `
    <section class="wk-head">
      <div class="wk-pager">
        <button type="button" class="wk-nav-btn" data-week-step="-1" ${w <= 1 ? "disabled" : ""} aria-label="Settimana precedente">${ICONS.chevLeft}</button>
        <div class="wk-pager-center">
          <span class="wk-prog-label">${esc(prog.title)}</span>
          <button type="button" class="wk-week-btn" data-action="toggle-week-strip" title="${t("week")}">
            <span class="mono">${t("week")} ${w}/${nWeeks}</span>
            <span style="font-size:11px;color:var(--accent-fg);font-weight:500">${esc(phase.name.split("·")[0].trim())}</span>
          </button>
        </div>
        <button type="button" class="wk-nav-btn" data-week-step="1" ${w >= nWeeks ? "disabled" : ""} aria-label="Settimana successiva">${ICONS.chevronRight}</button>
      </div>

      ${weekStripHtml}

      <div class="phase-line" style="margin-top:0">
        <span class="phase-name">${esc(phase.name)}</span>
        <div class="phase-meta">
          ${phase.rir ? `<span>RIR <strong>${esc(phase.rir)}</strong></span>` : ""}
          ${phase.rest ? `<span>Rec <strong>${esc(phase.rest)}</strong></span>` : ""}
        </div>
      </div>

      <div class="phase-line" style="margin-top:0;color:var(--text-secondary)">
        <span style="font-size:12px"><strong style="color:var(--text-primary)">${t("calendar")}:</strong> ${esc(schedText)}</span>
      </div>

      <div style="display:flex;align-items:center;gap:6px">
        <div class="subpills no-scrollbar" style="flex:1">
          ${subTabs.map(t => `
            <button type="button" class="subpill ${pState.activeTab === t.id ? "active" : ""}" data-tab="${esc(t.id)}">
              <span>${esc(t.label)}</span>
              ${t.done ? `<span class="tab-done"></span>` : ""}
            </button>
          `).join("")}
        </div>
        <button type="button" class="btn btn-sm" data-action="open-guide" title="${t("modal_guide_title")}" aria-label="${t("modal_guide_title")}">${ICONS.info}</button>
        <button type="button" class="btn btn-sm" data-action="share-whatsapp" title="WhatsApp" aria-label="WhatsApp">${ICONS.share}</button>
      </div>

      ${(sessions.length && sessions.every(s => wk.sessions[s.id]?.completed) && w < nWeeks) ? `
        <div class="phase-line" style="margin-top:0;border-color:var(--status-done)">
          <span style="color:var(--status-done);font-weight:600;font-size:12px">${t("week_done", { w })}</span>
          <button type="button" class="btn btn-sm btn-primary" data-week="${w + 1}">${t("go_next_week", { w: w + 1 })} ${ICONS.chevronRight}</button>
        </div>
      ` : ""}
    </section>
  `;

  const tab = pState.activeTab;
  const sess = sessions.find(s => s.id === tab);
  let bodyHtml = "";
  if (sess) {
    bodyHtml = sess.type === "strength"
      ? renderStrengthSession(prog, pState, sess)
      : renderCardioSession(prog, pState, sess);
  }

  return headerHtml + bodyHtml;
}

function getBlockFormatInfo(block) {
  const n = (block.exercises || []).length;
  if (n <= 1) return null;
  const raw = (block.format || "").toLowerCase();
  const text = `${block.name || ""} ${block.location || ""}`.toLowerCase();
  if (raw === "triset" || raw === "circuit" || /triset|circuit/.test(text)) {
    return { grouped: true, tag: t("fmt_triset_tag"), hint: t("fmt_triset_hint") };
  }
  if (raw === "superset" || /superset|super-set|\bpair\b/.test(text)) {
    return { grouped: true, tag: t("fmt_superset_tag"), hint: t("fmt_superset_hint") };
  }
  return { grouped: false, tag: t("fmt_seq_tag"), hint: t("fmt_seq_hint") };
}

function renderStrengthSession(prog, pState, sess) {
  const wk = pState.weeks[pState.currentWeek];
  const data = wk.sessions[sess.id];
  const tonnage = calcSessionTonnage(wk, sess.id);
  const canCopySess = hasPrevWeekSessionData(pState, pState.currentWeek, sess.id);
  let stepNum = 1;

  const liveDur = (data.startedAt && !data.completed)
    ? `<span id="live-duration" class="session-clock">${formatElapsed(Date.now() - data.startedAt)}</span>`
    : (data.durationMin ? `<span class="session-clock done">${data.durationMin} min</span>` : "");

  let html = `
    <section class="surface session-head">
      <div>
        <h2 class="page-title">${esc(sess.title)}</h2>
        <p class="page-sub">${esc(sess.subtitle || "")}</p>
      </div>
      <div class="session-kpis" style="flex-wrap:wrap">
        <div style="text-align:right">
          <div class="kpi-mini-label">${t("tonnage")}${liveDur ? ` · ${liveDur}` : ""}</div>
          <div class="kpi-mini-val" id="live-tonnage">${tonnage.toLocaleString("it-IT")} kg</div>
        </div>
        ${canCopySess ? `
          <button type="button" class="btn btn-sm" data-copy-session="${esc(sess.id)}" title="${t("copy_prev", { w: pState.currentWeek - 1 })}">
            ${ICONS.copy}<span>${t("copy_prev", { w: pState.currentWeek - 1 })}</span>
          </button>
        ` : ""}
        <button type="button" class="btn ${data.completed ? "btn-done" : "btn-primary"}" data-action="toggle-session-done" data-sess="${esc(sess.id)}">
          ${data.completed ? `${ICONS.check}<span>${t("done")}</span>` : t("mark_done")}
        </button>
      </div>
    </section>
  `;

  if (sess.reset && sess.reset.length) {
    const doneR = data.reset.filter(Boolean).length;
    html += `
      <section class="surface">
        <div class="section-label">
          <span class="accent">${stepNum++}. ${esc(sess.resetTitle || "Riscaldamento & Attivazione")}</span>
          <span class="mono">${doneR}/${sess.reset.length}</span>
        </div>
        <div class="check-list">
          ${sess.reset.map((item, idx) => `
            <div class="check-row">
              ${renderThumb(item.svg, item.text, "RESET", item.cues)}
              <label class="check-label">
                <input type="checkbox" data-check="reset" data-sess="${esc(sess.id)}" data-idx="${idx}" ${data.reset[idx] ? "checked" : ""} />
                <span class="check-text ${data.reset[idx] ? "done" : ""}">${esc(item.text)}</span>
              </label>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  if (sess.blocks && sess.blocks.length) {
    html += `<div class="section-label" style="margin:0 4px -10px"><span class="accent">${stepNum++}. ${t("strength_blocks")}</span></div>`;
    let exCounter = 1;
    for (const block of sess.blocks) {
      const fmt = getBlockFormatInfo(block);
      html += `
        <section class="surface ${fmt?.grouped ? "is-grouped" : ""}">
          <div class="block-head">
            <div>
              <h3 class="block-title">${esc(block.name)}</h3>
              ${fmt ? `<div class="block-format ${fmt.grouped ? "grouped" : ""}"><strong>${fmt.tag}</strong><span>${fmt.hint}</span></div>` : ""}
            </div>
            ${block.location ? `<span class="block-loc">${esc(block.location)}</span>` : ""}
          </div>
          <div>
            ${block.exercises.map(ex => {
              const exNum = exCounter++;
              const exState = data.exercises[ex.id];
              const hasUpgrade = !!ex.upgrade;
              const isUpg = hasUpgrade && exState.mode === "upgrade";
              const info = isUpg ? ex.upgrade : ex.base;
              const prevRef = getPrevWeekRef(pState, pState.currentWeek, sess.id, ex.id, info.target);
              const sug = computeLoadSuggestion(exState, info.target);
              const feel = exState.feel || "";
              const sugHtml = sug ? (
                sug.dir === "up"
                  ? `<div class="load-suggest up">↑ ${t("suggest_up", { kg: sug.nextKg })}</div>`
                  : sug.dir === "down"
                    ? `<div class="load-suggest down">↓ ${t("suggest_down", { top: sug.topKg, kg: sug.nextKg })}</div>`
                    : `<div class="load-suggest">= ${t("suggest_keep", { kg: sug.nextKg })}</div>`
              ) : "";

              const allDone = exState.sets.length > 0 && exState.sets.every(s => s.done);
              const exKey = `${prog.id}:${pState.currentWeek}:${sess.id}:${ex.id}`;
              const autoCollapse = allData.settings?.autoCollapse !== false;
              const isCollapsed = allDone && autoCollapse && !expandedDoneExercises.has(exKey);

              if (isCollapsed) {
                const maxKg = Math.max(0, ...exState.sets.map(s => parseFloat(s.kg) || 0));
                const summary = maxKg > 0
                  ? `${t("ex_done_sets", { n: exState.sets.length })} · ${maxKg} kg`
                  : t("ex_done_sets", { n: exState.sets.length });
                return `
                  <div class="ex-item is-collapsed">
                    <button type="button" class="ex-collapsed-row" data-toggle-ex-collapse="${esc(exKey)}">
                      <span class="ex-done-ico">${ICONS.check}</span>
                      <span class="ex-code">${String(exNum).padStart(2, "0")}</span>
                      <span class="ex-collapsed-name">${esc(info.name)}</span>
                      <span class="ex-collapsed-meta">${esc(summary)}</span>
                      <span class="ex-collapsed-act">${t("ex_expand")} ▾</span>
                    </button>
                  </div>
                `;
              }

              return `
                <div class="ex-item">
                  <div class="ex-top">
                    <div class="ex-info">
                      ${renderThumb(info.svg, info.name, isUpg ? "UPGRADE" : "BASE", info.cues, ex.planB || "")}
                      <div style="min-width:0">
                        <div>
                          <span class="ex-code">${String(exNum).padStart(2, "0")}</span>
                          <span class="ex-name">${esc(info.name)}</span>
                        </div>
                        <div class="ex-meta">
                          <span>${esc(info.target)}</span>
                          ${info.tempo ? `<span class="tempo">Tempo ${esc(info.tempo)}</span>` : ""}
                        </div>
                        ${ex.planB ? `<div class="ex-planb">Piano B: ${esc(ex.planB)}</div>` : ""}
                        ${prevRef ? `
                          <button type="button" class="copy-prev-btn" data-copy-prev="1" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" title="Copia pesi e ripetizioni dalla settimana scorsa">
                            ${ICONS.copy}<span>${esc(prevRef)}</span>
                          </button>
                        ` : ""}
                      </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;flex-shrink:0">
                      ${allDone && autoCollapse ? `
                        <button type="button" class="btn btn-sm" data-toggle-ex-collapse="${esc(exKey)}">${t("ex_collapse")} ▴</button>
                      ` : ""}
                      ${hasUpgrade ? `
                        <div class="seg-toggle">
                          <button type="button" class="seg-btn ${!isUpg ? "active" : ""}" data-ex-mode="base" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}">Base</button>
                          <button type="button" class="seg-btn ${isUpg ? "active upgrade" : ""}" data-ex-mode="upgrade" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}">Upgrade</button>
                        </div>
                      ` : ""}
                    </div>
                  </div>

                  <div class="set-table">
                    <div class="set-head">
                      <div>${t("col_set")}</div>
                      <div>${t("col_load")}</div>
                      <div>${t("col_reps")}</div>
                      <div style="text-align:center">${t("col_ok")}</div>
                    </div>
                    ${exState.sets.map((s, sIdx) => `
                      <div class="set-row ${s.done ? "done" : ""}">
                        <div class="set-num">#${sIdx + 1}</div>
                        <div class="num-stepper">
                          <button type="button" class="step-btn" data-step-field="kg" data-step-dir="-1" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" data-sidx="${sIdx}" aria-label="- kg">−</button>
                          <input type="number" step="0.5" inputmode="decimal" placeholder="kg" value="${esc(s.kg)}" class="field-input" data-set-input="kg" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" data-sidx="${sIdx}" />
                          <button type="button" class="step-btn" data-step-field="kg" data-step-dir="1" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" data-sidx="${sIdx}" aria-label="+ kg">+</button>
                        </div>
                        <div class="num-stepper">
                          <button type="button" class="step-btn" data-step-field="reps" data-step-dir="-1" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" data-sidx="${sIdx}" aria-label="- rep">−</button>
                          <input type="number" inputmode="numeric" placeholder="${t("col_reps").toLowerCase()}" value="${esc(s.reps)}" class="field-input" data-set-input="reps" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" data-sidx="${sIdx}" />
                          <button type="button" class="step-btn" data-step-field="reps" data-step-dir="1" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" data-sidx="${sIdx}" aria-label="+ rep">+</button>
                        </div>
                        <button type="button" class="set-check ${s.done ? "done" : ""}" data-set-done="1" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" data-sidx="${sIdx}" aria-label="OK">${ICONS.check}</button>
                      </div>
                    `).join("")}
                  </div>
                  <div class="feel-row">
                    <div class="feel-group" role="group">
                      <button type="button" class="feel-btn easy ${feel === "easy" ? "active" : ""}" data-ex-feel="easy" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}">${t("feel_easy")}</button>
                      <button type="button" class="feel-btn ok ${feel === "ok" ? "active" : ""}" data-ex-feel="ok" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}">${t("feel_ok")}</button>
                      <button type="button" class="feel-btn hard ${feel === "hard" ? "active" : ""}" data-ex-feel="hard" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}">${t("feel_hard")}</button>
                    </div>
                    ${sugHtml}
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;margin-top:8px">
                    <input type="text" class="field-input text-mode" style="flex:1;font-size:12px;padding:6px 10px" placeholder="${t("note_placeholder")}" value="${esc(exState.note || "")}" data-ex-note="1" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" />
                    <button type="button" class="btn btn-sm" data-add-set="1" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" title="${t("add_set")}">${t("add_set")}</button>
                    ${exState.sets.length > 1 ? `<button type="button" class="btn btn-sm" data-rem-set="1" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" title="Rimuovi ultima serie">−</button>` : ""}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </section>
      `;
    }
  }

  if (sess.metabolic) {
    const m = sess.metabolic;
    const mState = data.metabolic || { mode: "base" };
    const isUpg = mState.mode === "upgrade";
    html += `
      <section class="surface">
        <div class="ex-top">
          <div>
            <div class="section-label" style="margin-bottom:4px"><span class="accent">${stepNum++}. ${esc(m.title)}</span></div>
            <div class="mono" style="font-size:12px;color:var(--text-secondary)">${esc(isUpg ? (m.upgradeTitle || m.baseTitle) : m.baseTitle)}</div>
          </div>
          ${m.upgradeTitle ? `
            <div class="seg-toggle">
              <button type="button" class="seg-btn ${!isUpg ? "active" : ""}" data-meta-mode="base" data-sess="${esc(sess.id)}">Base</button>
              <button type="button" class="seg-btn ${isUpg ? "active upgrade" : ""}" data-meta-mode="upgrade" data-sess="${esc(sess.id)}">Upgrade</button>
            </div>
          ` : ""}
        </div>

        <div class="station-grid">
          ${(m.stations || []).map(st => {
            const stText = isUpg ? (st.upgrade || st.base) : st.base;
            const stSvg = isUpg ? (st.upgradeSvg || st.baseSvg) : st.baseSvg;
            const stCues = isUpg ? (st.upgradeCues || st.baseCues) : st.baseCues;
            return `
              <div class="station-row">
                ${renderThumb(stSvg, `${st.label} · ${stText}`, isUpg ? "UPGRADE" : "BASE", stCues)}
                <div style="min-width:0">
                  <span class="ex-code">${esc(st.label)}</span>
                  <span>${esc(stText)}</span>
                </div>
              </div>
            `;
          }).join("")}
        </div>

        ${m.fields && m.fields.length ? `
          <div class="fields-grid cols-${Math.min(4, m.fields.length)}">
            ${m.fields.map(f => `
              <div>
                <label class="field-label">${esc(f.label)}</label>
                <input type="text" class="field-input" value="${esc(mState[f.key] || "")}" placeholder="${esc(f.placeholder || "")}" data-meta-input="${esc(f.key)}" data-sess="${esc(sess.id)}" />
              </div>
            `).join("")}
          </div>
        ` : ""}
      </section>
    `;
  }

  if (sess.finisher) {
    const fin = sess.finisher;
    const fState = data.finisher || { mode: "base" };
    const isUpg = fState.mode === "upgrade";
    html += `
      <section class="surface">
        <div class="ex-top">
          <div class="ex-info">
            ${renderThumb(isUpg ? (fin.upgradeSvg || fin.baseSvg) : fin.baseSvg, fin.title, isUpg ? "UPGRADE" : "BASE", isUpg ? fin.upgradeCues : fin.baseCues)}
            <div style="min-width:0">
              <div class="section-label" style="margin-bottom:4px"><span class="accent">${stepNum++}. ${esc(fin.title)}</span></div>
              <div style="font-size:13px;color:var(--text-primary)">${esc(isUpg ? (fin.upgradeDesc || fin.baseDesc) : fin.baseDesc)}</div>
            </div>
          </div>
          ${fin.upgradeDesc ? `
            <div class="seg-toggle">
              <button type="button" class="seg-btn ${!isUpg ? "active" : ""}" data-fin-mode="base" data-sess="${esc(sess.id)}">Base</button>
              <button type="button" class="seg-btn ${isUpg ? "active upgrade" : ""}" data-fin-mode="upgrade" data-sess="${esc(sess.id)}">Upgrade</button>
            </div>
          ` : ""}
        </div>

        ${fin.fields && fin.fields.length ? `
          <div class="fields-grid cols-${Math.min(5, fin.fields.length)}">
            ${fin.fields.map(f => `
              <div>
                <label class="field-label">${esc(f.label)}</label>
                <input type="text" class="field-input" value="${esc(fState[f.key] || "")}" placeholder="${esc(f.placeholder || "")}" data-fin-input="${esc(f.key)}" data-sess="${esc(sess.id)}" />
              </div>
            `).join("")}
          </div>
        ` : ""}
      </section>
    `;
  }

  if (sess.cooldown && sess.cooldown.length) {
    const doneC = data.cooldown.filter(Boolean).length;
    html += `
      <section class="surface">
        <div class="section-label">
          <span class="accent">${stepNum++}. ${esc(sess.cooldownTitle || "Defaticamento")}</span>
          <span class="mono">${doneC}/${sess.cooldown.length}</span>
        </div>
        <div class="check-list">
          ${sess.cooldown.map((item, idx) => `
            <div class="check-row">
              ${renderThumb(item.svg, item.text, "DEFATICAMENTO", item.cues)}
              <label class="check-label">
                <input type="checkbox" data-check="cooldown" data-sess="${esc(sess.id)}" data-idx="${idx}" ${data.cooldown[idx] ? "checked" : ""} />
                <span class="check-text ${data.cooldown[idx] ? "done" : ""}">${esc(item.text)}</span>
              </label>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  return html;
}

function renderCardioSession(prog, pState, sess) {
  const wk = pState.weeks[pState.currentWeek];
  const data = wk.sessions[sess.id];
  const isUpg = data.mode === "upgrade";

  return `
    <section class="surface session-head">
      <div class="ex-info">
        ${renderThumb(isUpg ? (sess.upgradeSvg || sess.baseSvg) : sess.baseSvg, sess.title, isUpg ? "UPGRADE" : "BASE", isUpg ? sess.upgradeCues : sess.baseCues)}
        <div>
          <h2 class="page-title">${esc(sess.title)}</h2>
          <p class="page-sub">${esc(sess.subtitle || "")}</p>
        </div>
      </div>
      <button type="button" class="btn ${data.completed ? "btn-done" : "btn-primary"}" data-action="toggle-session-done" data-sess="${esc(sess.id)}">
        ${data.completed ? `${ICONS.check}<span>Completato</span>` : "Segna Completato"}
      </button>
    </section>

    <section class="surface">
      <div class="ex-top" style="padding-bottom:14px;border-bottom:1px solid var(--border-subtle)">
        <div>
          <div class="section-label" style="margin-bottom:4px"><span class="accent">Protocollo Settimana ${pState.currentWeek}</span></div>
          <div style="font-size:13px;color:var(--text-primary)">${esc(isUpg ? (sess.upgradeDesc || sess.baseDesc) : sess.baseDesc)}</div>
        </div>
        ${sess.upgradeDesc ? `
          <div class="seg-toggle">
            <button type="button" class="seg-btn ${!isUpg ? "active" : ""}" data-cardio-mode="base" data-sess="${esc(sess.id)}">Base</button>
            <button type="button" class="seg-btn ${isUpg ? "active upgrade" : ""}" data-cardio-mode="upgrade" data-sess="${esc(sess.id)}">Upgrade</button>
          </div>
        ` : ""}
      </div>

      <div class="fields-grid cols-${Math.min(3, (sess.fields || []).length)}">
        ${(sess.fields || []).map(f => `
          <div>
            <label class="field-label">${esc(f.label)}</label>
            <input type="${f.type === "number" ? "number" : "text"}" ${f.type === "number" ? 'inputmode="decimal" step="0.5"' : ""} class="field-input ${f.type === "text" ? "text-mode" : ""}" value="${esc(data[f.key] || "")}" placeholder="${esc(f.placeholder || "")}" data-cardio-input="${esc(f.key)}" data-sess="${esc(sess.id)}" />
          </div>
        `).join("")}
      </div>

      <div style="margin-top:14px">
        <label class="field-label">Note seduta</label>
        <textarea rows="2" class="field-textarea" placeholder="Sensazioni, split, cadenza..." data-cardio-input="notes" data-sess="${esc(sess.id)}">${esc(data.notes || "")}</textarea>
      </div>
    </section>
  `;
}

function renderStepsView(prog, pState) {
  const wk = pState.weeks[pState.currentWeek];
  const phase = getPhaseForWeek(prog, pState.currentWeek);
  const target = phase.steps || 8000;
  const avg = calcWeekAvgSteps(wk);
  const daysLogged = (wk.steps || []).filter(v => parseInt(v, 10) > 0).length;
  const hitTarget = avg >= target && avg > 0;

  return `
    <section class="surface session-head">
      <div>
        <h2 class="page-title">Passi Giornalieri · S${pState.currentWeek}</h2>
        <p class="page-sub">Target fase: <span class="mono">${target.toLocaleString("it-IT")}</span> passi / giorno</p>
      </div>
      <div style="text-align:right">
        <div class="kpi-mini-label">Media (${daysLogged}/7 gg)</div>
        <div class="kpi-mini-val" id="live-steps-avg" style="color:${hitTarget ? "var(--status-done)" : "var(--text-primary)"}">${avg ? avg.toLocaleString("it-IT") : "–"}</div>
      </div>
    </section>

    <section class="surface">
      <div class="steps-list">
        ${DAYS_LABELS.map((dayLbl, idx) => {
          const val = parseInt(wk.steps[idx], 10) || 0;
          const pct = Math.min(100, Math.round((val / target) * 100));
          const hit = val >= target;
          return `
            <div class="step-row">
              <span class="mono" style="font-weight:600;color:var(--text-secondary)">${dayLbl}</span>
              <input type="number" inputmode="numeric" class="field-input" placeholder="${target}" value="${esc(wk.steps[idx] || "")}" data-step-idx="${idx}" />
              <div class="step-bar-track"><div class="step-bar-fill ${hit ? "hit" : ""}" style="width:${pct}%"></div></div>
              <span class="mono" style="font-size:11px;text-align:right;color:${hit ? "var(--status-done)" : "var(--text-muted)"}">${val ? `${pct}%` : "–"}</span>
            </div>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

function renderGuideView(prog) {
  return `
    ${prog.phases && prog.phases.length ? `
      <div>
        <div class="section-label"><span class="accent">Progressione Fasi</span></div>
        <div style="overflow-x:auto">
          <table class="data-table">
            <thead>
              <tr><th>Fase</th><th>Sett.</th><th>RIR</th><th>Rec</th></tr>
            </thead>
            <tbody>
              ${prog.phases.map(p => `
                <tr>
                  <td style="font-weight:500">${esc(p.name)}</td>
                  <td class="num">S${p.weeks[0]}–S${p.weeks[p.weeks.length - 1]}</td>
                  <td class="num">${esc(p.rir || "–")}</td>
                  <td class="num">${esc(p.rest || "–")}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : ""}

    <div style="padding-top:4px;border-top:1px solid var(--border-subtle)">
      <div class="section-label" style="margin-top:12px"><span class="accent">Regole del Programma</span></div>
      <div>
        ${(prog.rules || []).map(r => `
          <div class="rule-row">
            <div class="rule-title">${esc(r.title)}</div>
            <p class="rule-body">${esc(r.body)}</p>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

// ------------------------------------------------------------------ Library View
const LIB_CATEGORIES = [
  { id: "running", key: "cat_running" },
  { id: "gym", key: "cat_gym" },
  { id: "home", key: "cat_home" },
  { id: "custom", key: "cat_custom" }
];

function metaTitle(meta) {
  return (getLang() === "fr" && meta.title_fr) ? meta.title_fr : meta.title;
}

function metaSub(meta) {
  return (getLang() === "fr" && meta.subtitle_fr) ? meta.subtitle_fr : (meta.subtitle || "");
}

function renderProgCard(meta) {
  const pState = allData.programs[meta.id];
  const isActive = currentProgram && currentProgram.id === meta.id;
  const nWeeks = pState?.cycleWeeks || meta.weeks || 12;
  let completed = 0;
  const total = nWeeks * (meta.sessionsPerWeek || 4);
  if (pState && pState.weeks) {
    for (let w = 1; w <= nWeeks; w++) {
      const wk = pState.weeks[w];
      if (!wk) continue;
      for (const sObj of Object.values(wk.sessions || {})) {
        if (sObj.completed) completed++;
      }
    }
  }
  const pct = total ? Math.round((completed / total) * 100) : 0;
  const curW = pState?.currentWeek || 1;

  return `
    <article class="prog-card">
      <div class="prog-card-head">
        <div>
          <h2 class="prog-card-title">${esc(metaTitle(meta))}</h2>
          <p class="prog-card-sub">${esc(metaSub(meta))}</p>
        </div>
        <span class="mono" style="font-size:11px;color:${isActive ? "var(--accent-fg)" : "var(--text-secondary)"}">${isActive ? t("active_badge") : `${nWeeks} ${t("weeks_short")}`}</span>
      </div>
      <div class="prog-bar"><div class="prog-bar-fill" style="width:${pct}%"></div></div>
      <div class="prog-card-foot">
        <div class="prog-stats">
          <span><strong>${meta.sessionsPerWeek || 3}</strong> ${t("sessions_wk_short")}</span>
          <span>${t("done_short")} <strong>${completed}/${total}</strong></span>
          <span>S<strong>${curW}</strong>/${nWeeks}</span>
        </div>
        <div style="display:flex;gap:6px">
          ${meta.custom ? `<button type="button" class="btn btn-sm" data-del-custom="${esc(meta.id)}">${t("delete_prog")}</button>` : ""}
          <button type="button" class="btn ${isActive ? "" : "btn-primary"}" data-setup-cycle="${esc(meta.id)}">
            <span>${isActive ? t("edit_cycle") : t("choose_start")}</span>
            ${ICONS.chevronRight}
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderLibraryView() {
  if (!catalog.length) {
    return `<div class="surface"><p class="hint">${t("lib_empty")}</p></div>`;
  }

  let activeCardHtml = "";
  if (currentProgram) {
    const pState = ensureProgramState(allData, currentProgram);
    const pr = calcProgramProgress(currentProgram, pState);
    activeCardHtml = `
      <section style="margin-bottom:6px">
        <div class="section-label"><span class="accent">${t("active_cycle")}</span><span class="mono">S${pState.currentWeek} / ${pr.weeks}</span></div>
        <article class="prog-card" style="border-color:var(--accent-fg)">
          <div class="prog-card-head">
            <div>
              <h2 class="prog-card-title">${esc(currentProgram.title)}</h2>
              <p class="prog-card-sub"><strong style="color:var(--text-primary)">${t("cycle_of_weeks", { n: pr.weeks })}</strong>${pState.startedAt ? ` · ${t("started_on", { d: pState.startedAt })}` : ""}</p>
            </div>
          </div>
          <div class="prog-bar"><div class="prog-bar-fill" style="width:${pr.pct}%"></div></div>
          <div class="prog-card-foot" style="flex-wrap:wrap">
            <div class="prog-stats">
              <span>${t("sessions_lbl")} <strong>${pr.completed}/${pr.total}</strong></span>
              <span>${t("progress_lbl")} <strong>${pr.pct}%</strong></span>
            </div>
            <div style="display:flex;gap:8px">
              <button type="button" class="btn btn-sm" data-setup-cycle="${esc(currentProgram.id)}">${t("duration_reset")}</button>
              <button type="button" class="btn btn-sm btn-primary" data-nav="workout">${t("train_now")} ${ICONS.chevronRight}</button>
            </div>
          </div>
        </article>
      </section>
    `;
  }

  const catOf = (m) => m.category || (m.custom ? "custom" : "gym");
  const availableCats = LIB_CATEGORIES.filter(c => catalog.some(m => catOf(m) === c.id));

  const filterPills = `
    <div class="lib-filters" role="group" aria-label="${t("lib_title")}">
      <button type="button" class="lib-filter-btn ${libraryFilter === "all" ? "active" : ""}" data-lib-cat="all">
        <span>${t("cat_all")}</span><span class="cnt">${catalog.length}</span>
      </button>
      ${availableCats.map(c => {
        const cnt = catalog.filter(m => catOf(m) === c.id).length;
        return `
          <button type="button" class="lib-filter-btn ${libraryFilter === c.id ? "active" : ""}" data-lib-cat="${c.id}">
            <span>${esc(t(c.key))}</span><span class="cnt">${cnt}</span>
          </button>
        `;
      }).join("")}
    </div>
  `;

  const groupsToShow = libraryFilter === "all"
    ? availableCats
    : availableCats.filter(c => c.id === libraryFilter);

  const sectionsHtml = groupsToShow.map(c => {
    const items = catalog.filter(m => catOf(m) === c.id);
    if (!items.length) return "";
    const isCollapsed = libraryFilter === "all" && collapsedLibCats.has(c.id);
    const unit = items.length === 1 ? t("unit_prog_1") : t("unit_prog_n");
    return `
      <section>
        <button type="button" class="lib-cat-head ${isCollapsed ? "collapsed" : ""}" data-lib-toggle="${c.id}" aria-expanded="${!isCollapsed}">
          <span>${esc(t(c.key))}</span>
          <span class="lib-cat-right">
            <span>${items.length} ${unit}</span>
            <span class="lib-cat-chev">${ICONS.chevronRight}</span>
          </span>
        </button>
        ${isCollapsed ? "" : `<div class="lib-grid">${items.map(renderProgCard).join("")}</div>`}
      </section>
    `;
  }).join("");

  return `
    <section class="session-head" style="gap:12px">
      <div>
        <h1 class="page-title">${t("lib_title")}</h1>
        <p class="page-sub">${t("lib_sub")}</p>
      </div>
      <button type="button" class="btn btn-primary" data-open-generator="1">${t("gen_btn")}</button>
    </section>
    ${activeCardHtml}
    ${filterPills}
    ${sectionsHtml}
  `;
}

// ------------------------------------------------------------------ Progress View
function renderProgressView(prog, pState) {
  const nWeeks = effectiveWeeks(prog, pState);
  const progress = calcProgramProgress(prog, pState);
  const curWk = pState.weeks[pState.currentWeek];
  const curTonnage = calcWeekTonnage(prog, curWk);
  const exercises = allExercisesFlat(prog);
  if (!exercises.some(e => e.id === pState.selectedChartEx) && exercises.length) {
    pState.selectedChartEx = exercises[0].id;
  }
  const selEx = exercises.find(e => e.id === pState.selectedChartEx);
  const prs = calcExercisePRs(prog, pState);

  const exPoints = Array.from({ length: nWeeks }, (_, i) => {
    const wObj = pState.weeks[i + 1];
    if (!selEx || !wObj) return 0;
    const sets = wObj.sessions?.[selEx.sessionId]?.exercises?.[selEx.id]?.sets || [];
    const kgs = sets.map(s => parseFloat(s.kg)).filter(v => !isNaN(v) && v > 0);
    return kgs.length ? Math.max(...kgs) : 0;
  });
  const maxExKg = Math.max(...exPoints, 1);

  const tonPoints = Array.from({ length: nWeeks }, (_, i) => calcWeekTonnage(prog, pState.weeks[i + 1]));
  const maxTon = Math.max(...tonPoints, 1);

  return `
    <section class="session-head">
      <div>
        <div class="mono" style="font-size:11px;color:var(--accent-fg);text-transform:uppercase;letter-spacing:0.05em">${t("active_cycle")} · ${t("cycle_of_weeks", { n: nWeeks })}</div>
        <h1 class="page-title" style="margin-top:2px">${esc(prog.title)}</h1>
      </div>
      <button type="button" class="btn btn-sm" data-setup-cycle="${esc(prog.id)}">${t("duration_reset")}</button>
    </section>

    <section class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">${t("kpi_sessions")}</div>
        <div class="kpi-value">${progress.completed}<span class="kpi-unit">/ ${progress.total}</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${t("kpi_adherence")}</div>
        <div class="kpi-value" style="color:var(--status-done)">${progress.pct}<span class="kpi-unit">%</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${t("kpi_tonnage")} S${pState.currentWeek}</div>
        <div class="kpi-value">${curTonnage.toLocaleString("it-IT")}<span class="kpi-unit">kg</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${t("kpi_prs")}</div>
        <div class="kpi-value">${prs.length}</div>
      </div>
    </section>

    ${exercises.length ? `
      <section class="surface">
        <div class="session-head" style="gap:10px">
          <div class="section-label" style="margin:0"><span class="accent">${t("chart_max_load")} (S1–S${nWeeks})</span></div>
          <select id="select-chart-ex" class="field-select" style="width:auto;max-width:250px">
            ${exercises.map(e => `<option value="${esc(e.id)}" ${e.id === pState.selectedChartEx ? "selected" : ""}>${esc(e.base.name)}</option>`).join("")}
          </select>
        </div>
        <div class="chart-wrap">
          ${exPoints.map((val, idx) => {
            const h = val > 0 ? Math.max(8, Math.round((val / maxExKg) * 100)) : 3;
            const isCur = (idx + 1) === pState.currentWeek;
            return `
              <div class="chart-col">
                <span class="chart-val">${val > 0 ? val : ""}</span>
                <div class="chart-bar ${val > 0 ? (isCur ? "accent" : "") : "empty"}" style="height:${h}%"></div>
                <span class="chart-lbl">S${idx + 1}</span>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    ` : ""}

    <section class="surface">
      <div class="section-label" style="margin:0">
        <span>${t("chart_weekly_ton")} (kg)</span>
        <span class="mono">S1–S${nWeeks}</span>
      </div>
      <div class="chart-wrap">
        ${tonPoints.map((val, idx) => {
          const h = val > 0 ? Math.max(8, Math.round((val / maxTon) * 100)) : 3;
          const isCur = (idx + 1) === pState.currentWeek;
          return `
            <div class="chart-col">
              <span class="chart-val">${val > 0 ? (val >= 1000 ? (val / 1000).toFixed(1) + "t" : val) : ""}</span>
              <div class="chart-bar ${val > 0 ? (isCur ? "accent" : "") : "empty"}" style="height:${h}%"></div>
              <span class="chart-lbl">S${idx + 1}</span>
            </div>
          `;
        }).join("")}
      </div>
    </section>

    <section class="surface">
      <div class="section-label"><span class="accent">${t("pr_title")}</span><span class="mono">${prs.length}</span></div>
      ${prs.length ? `
        <div style="overflow-x:auto">
          <table class="data-table">
            <thead>
              <tr><th>${t("pr_col_ex")}</th><th>Max kg</th><th>${t("col_reps")}</th><th>${t("pr_col_e1rm")}</th><th>S</th></tr>
            </thead>
            <tbody>
              ${prs.map(r => `
                <tr>
                  <td>${esc(r.name)}</td>
                  <td class="num" style="font-weight:600;color:var(--text-primary)">${r.kg} kg</td>
                  <td class="num">${esc(r.reps || "–")}</td>
                  <td class="num" style="color:var(--accent-fg)">${r.e1rm} kg</td>
                  <td class="num">S${r.week}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : `<p class="hint">${t("pr_empty")}</p>`}
    </section>

    ${(allData.history && allData.history.length) ? `
      <section class="surface">
        <div class="section-label"><span>${t("history_title")}</span><span class="mono">${allData.history.length}</span></div>
        <div>
          ${allData.history.map(h => `
            <div class="rule-row">
              <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px">
                <div class="rule-title">${esc(h.programTitle)}</div>
                <span class="mono" style="font-size:11px;color:var(--text-muted)">${esc(h.startedAt)} → ${esc(h.finishedAt)}</span>
              </div>
              <div class="prog-stats" style="margin-top:6px;flex-wrap:wrap">
                <span>Ciclo <strong>${h.weeks}s</strong></span>
                <span>Sedute <strong>${h.completedSessions}/${h.totalSessions}</strong> (${h.adherencePct}%)</span>
                ${h.totalTonnage ? `<span>Tonn. <strong>${(h.totalTonnage / 1000).toFixed(1)}t</strong></span>` : ""}
              </div>
              ${h.prs && h.prs.length ? `
                <div class="mono" style="margin-top:6px;font-size:11px;color:var(--text-secondary)">
                  PR: ${h.prs.slice(0, 4).map(p => `${esc(p.id)} ${p.kg}kg`).join(" · ")}
                </div>
              ` : ""}
            </div>
          `).join("")}
        </div>
      </section>
    ` : ""}
  `;
}

// ------------------------------------------------------------------ Settings View
function renderSettingsView() {
  const cfg = loadCloudConfig();
  const autoTimer = allData.settings?.autoTimer !== false;
  const autoCollapse = allData.settings?.autoCollapse !== false;
  const lang = getLang();
  const standalone = isStandaloneMode();
  const ghStatus = cfg?.repo
    ? (cfg.lastBackup ? `${cfg.repo} · ${cfg.lastBackup.slice(0, 16).replace("T", " ")}` : `${cfg.repo}`)
    : t("meta_cloud_off");

  return `
    <section>
      <h1 class="page-title">${t("set_title")}</h1>
      <p class="page-sub">${t("set_sub")}</p>
    </section>

    <section class="surface">
      <div class="section-label"><span class="accent">${t("set_install_title")}</span></div>
      <div class="setting-row">
        <div>
          <div style="font-weight:500">${standalone ? t("set_install_done") : (deferredInstallPrompt ? t("set_install_ready") : (isIosDevice() ? t("pwa_install_ios") : t("set_install_ready")))}</div>
        </div>
        ${!standalone && deferredInstallPrompt ? `
          <button type="button" class="btn btn-primary btn-sm" data-action="pwa-install">${t("pwa_install_btn")}</button>
        ` : (standalone ? `<span class="badge-active" style="color:var(--status-done);border-color:var(--status-done)">APP</span>` : "")}
      </div>
    </section>

    <section class="surface">
      <div class="section-label"><span class="accent">${t("lang_label")}</span></div>
      <div class="setting-row">
        <div>
          <div style="font-weight:500">${lang === "fr" ? "Français" : "Italiano"}</div>
          <p class="hint">${t("lang_hint")}</p>
        </div>
        <div class="seg-toggle">
          <button type="button" class="seg-btn ${lang === "it" ? "active" : ""}" data-set-lang="it">Italiano</button>
          <button type="button" class="seg-btn ${lang === "fr" ? "active" : ""}" data-set-lang="fr">Français</button>
        </div>
      </div>
    </section>

    <section class="surface">
      <div class="section-label"><span class="accent">${t("timer_prefs")}</span></div>
      <div class="setting-row">
        <div>
          <div style="font-weight:500">${t("auto_timer_lbl")}</div>
        </div>
        <button type="button" class="toggle-switch ${autoTimer ? "on" : ""}" data-action="toggle-auto-timer" aria-pressed="${autoTimer}"></button>
      </div>
      <div class="setting-row" style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border-subtle)">
        <div>
          <div style="font-weight:500">${t("auto_collapse_lbl")}</div>
        </div>
        <button type="button" class="toggle-switch ${autoCollapse ? "on" : ""}" data-action="toggle-auto-collapse" aria-pressed="${autoCollapse}"></button>
      </div>
    </section>

    <section class="surface" style="display:flex;flex-direction:column;gap:12px">
      <div class="section-label" style="margin:0"><span class="accent">${t("backup_title")}</span></div>
      <p class="hint">
        Fine-grained Token → <code>Contents: Read and write</code>
      </p>
      <div>
        <label class="field-label" for="input-gh-repo">Repository (owner/repo)</label>
        <input id="input-gh-repo" type="text" class="field-input text-mode" value="${esc(cfg?.repo || "")}" placeholder="RiccardoCappello/gym-backup" autocomplete="off" />
      </div>
      <div>
        <label class="field-label" for="input-gh-token">GitHub Personal Access Token</label>
        <input id="input-gh-token" type="password" class="field-input text-mode" value="${esc(cfg?.token || "")}" placeholder="github_pat_..." autocomplete="off" />
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <button type="button" class="btn btn-primary" data-action="gh-backup" style="flex:1">Backup GitHub</button>
        <button type="button" class="btn" data-action="gh-restore">Restore</button>
        ${cfg?.repo ? `<button type="button" class="btn" data-action="gh-disconnect">Disconnect</button>` : ""}
      </div>
      <div id="gh-status-msg" class="hint mono" style="font-size:11px">${esc(ghStatus)}</div>
    </section>

    <section class="surface" style="display:flex;flex-direction:column;gap:10px">
      <div class="section-label" style="margin:0"><span>${t("data_title")}</span></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button type="button" class="btn" data-action="export-json">${ICONS.download}<span>${t("export_json")}</span></button>
        <button type="button" class="btn" data-action="export-csv" ${!currentProgram ? "disabled" : ""}>${ICONS.download}<span>${t("export_csv")}</span></button>
      </div>
      <label class="btn" style="border-style:dashed;cursor:pointer">
        ${ICONS.upload}<span>${t("import_json")}</span>
        <input id="input-import-json" type="file" accept=".json" class="hidden" />
      </label>
      <label class="btn" style="border-style:dashed;cursor:pointer">
        ${ICONS.upload}<span>${t("import_prog")}</span>
        <input id="input-import-program" type="file" accept=".json" class="hidden" />
      </label>
    </section>
  `;
}

// ------------------------------------------------------------------ WhatsApp & Modals
function buildWhatsAppSummary() {
  const prog = currentProgram;
  const pState = ensureProgramState(allData, prog);
  const nWeeks = effectiveWeeks(prog, pState);
  const w = pState.currentWeek;
  const wk = pState.weeks[w];
  const phase = getPhaseForWeek(prog, w, nWeeks);
  const lines = [
    `*${prog.title} · Settimana ${w}/${nWeeks}*`,
    `${phase.name}${phase.rir ? ` (RIR ${phase.rir})` : ""}`,
    ""
  ];
  for (const s of prog.sessions || []) {
    const sObj = wk.sessions[s.id];
    const done = sObj?.completed ? "Completata" : "In corso";
    if (s.type === "strength") {
      const ton = calcSessionTonnage(wk, s.id);
      const dur = sObj?.durationMin ? ` · ${sObj.durationMin} min` : "";
      lines.push(`- ${s.tabLabel}: ${done}${ton ? ` (${ton.toLocaleString("it-IT")} kg${dur})` : (dur ? ` (${sObj.durationMin} min)` : "")}`);
    } else {
      lines.push(`- ${s.tabLabel}: ${done}${sObj?.duration ? ` (${sObj.duration} min)` : ""}`);
    }
  }
  return lines.join("\n");
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast("Riepilogo copiato negli appunti.");
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    showToast("Riepilogo copiato negli appunti.");
  }
}

function openSvgModal(info) {
  document.getElementById("svg-modal-title").textContent = info.title;
  document.getElementById("svg-modal-badge").textContent = info.badge || "BASE";
  document.getElementById("svg-modal-canvas").innerHTML = getExerciseSvg(info.svgKey);
  document.getElementById("svg-modal-cues").innerHTML = (info.cues || []).map(c => `<li>${esc(c)}</li>`).join("");
  const planBWrap = document.getElementById("svg-modal-planb-wrap");
  if (info.planB) {
    document.getElementById("svg-modal-planb").textContent = info.planB;
    planBWrap.classList.remove("hidden");
  } else {
    planBWrap.classList.add("hidden");
  }
  document.getElementById("svg-modal").classList.remove("hidden");
}

function openGuideModal() {
  if (!currentProgram) return;
  document.getElementById("guide-modal-title").textContent = currentProgram.title;
  document.getElementById("guide-modal-body").innerHTML = renderGuideView(currentProgram);
  document.getElementById("guide-modal").classList.remove("hidden");
}

function openCycleModal(programId) {
  const meta = catalog.find(c => c.id === programId);
  if (!meta) return;
  pendingCycleProgramId = programId;
  const pState = allData.programs[programId];
  const curWeeks = pState?.cycleWeeks || meta.weeks || 8;
  document.getElementById("cycle-modal-title").textContent = meta.title;
  document.getElementById("input-cycle-weeks").value = curWeeks;
  const resetCb = document.getElementById("input-cycle-reset");
  const resetWrap = document.getElementById("cycle-reset-wrap");
  resetCb.checked = false;
  const hasLogs = pState && Object.values(pState.weeks || {}).some(wk =>
    Object.values(wk.sessions || {}).some(s => s.completed)
  );
  resetWrap.classList.toggle("hidden", !hasLogs);
  document.getElementById("cycle-modal").classList.remove("hidden");
}

function openGeneratorModal() {
  genState.step = "form";
  genState.draft = null;
  document.getElementById("gen-modal-badge").textContent = t("gen_badge");
  document.getElementById("gen-modal-title").textContent = t("gen_title");
  renderGeneratorModal();
  document.getElementById("generator-modal").classList.remove("hidden");
}

function readGenFormIntoState() {
  const g = (id) => document.getElementById(id)?.value;
  if (document.getElementById("gen-title")) genState.opts.title = g("gen-title") || "";
  if (document.getElementById("gen-days")) genState.opts.days = parseInt(g("gen-days"), 10) || 3;
  if (document.getElementById("gen-weeks")) genState.opts.weeks = parseInt(g("gen-weeks"), 10) || 8;
  if (document.getElementById("gen-split")) genState.opts.split = g("gen-split") || "full";
  if (document.getElementById("gen-equip")) genState.opts.equipment = g("gen-equip") || "gym";
  if (document.getElementById("gen-goal")) genState.opts.goal = g("gen-goal") || "hypertrophy";
  if (document.getElementById("gen-level")) genState.opts.level = g("gen-level") || "intermediate";
  if (document.getElementById("gen-fin")) genState.opts.finisher = g("gen-fin") || "cardio";
}

function renderGeneratorModal() {
  const body = document.getElementById("gen-modal-body");
  if (!body) return;
  const o = genState.opts;

  if (genState.step === "preview" && genState.draft) {
    const p = genState.draft;
    const sessHtml = p.sessions.map((s, sIdx) => `
      <div style="padding:10px 12px;border:1px solid var(--border-subtle);border-radius:var(--radius-md);background:var(--bg-canvas)">
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px">
          <strong style="font-size:13px;color:var(--text-primary)">${esc(s.title)}</strong>
          <span class="mono" style="font-size:10px;color:var(--text-muted)">${esc(s.subtitle)}</span>
        </div>
        ${s.blocks.map((b, bIdx) => `
          <div style="margin-top:6px;padding-left:${b.format === "superset" ? "8px" : "0"};border-left:${b.format === "superset" ? "2px solid var(--accent-fg)" : "none"}">
            <div class="mono" style="font-size:10px;color:${b.format === "superset" ? "var(--accent-fg)" : "var(--text-muted)"};text-transform:uppercase">${b.format === "superset" ? t("fmt_superset_tag") : t("fmt_seq_tag")}</div>
            ${b.exercises.map((ex, eIdx) => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid var(--border-subtle)">
                <div style="min-width:0">
                  <div style="font-size:12px;font-weight:500;color:var(--text-primary)">${esc(ex.base.name)}</div>
                  <div class="mono" style="font-size:10px;color:var(--text-secondary)">${esc(ex.base.target)}</div>
                </div>
                <button type="button" class="btn btn-sm" data-gen-swap="1" data-sidx="${sIdx}" data-bidx="${bIdx}" data-eidx="${eIdx}" title="Swap">↻</button>
              </div>
            `).join("")}
          </div>
        `).join("")}
        ${s.metabolic ? `<div class="mono" style="margin-top:6px;font-size:10px;color:var(--text-secondary)">+ ${esc(s.metabolic.title)}</div>` : ""}
      </div>
    `).join("");

    body.innerHTML = `
      <div>
        <div style="font-weight:600;font-size:15px;color:var(--text-primary)">${esc(p.title)}</div>
        <div class="hint" style="margin-top:2px">${esc(p.subtitle)}</div>
        <div class="hint" style="margin-top:4px;color:var(--accent-fg)">${t("gen_swap_hint")}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;max-height:52vh;overflow-y:auto;padding-right:2px">
        ${sessHtml}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn" data-gen-back="1">${t("gen_back_opts")}</button>
        <button type="button" class="btn" data-gen-reroll="1">↻ ${t("gen_reroll")}</button>
        <button type="button" class="btn btn-primary" data-gen-save="1" style="flex:1">${t("gen_save_start")}</button>
      </div>
    `;
    return;
  }

  body.innerHTML = `
    <div>
      <label class="field-label" for="gen-title">${t("gen_name_lbl")}</label>
      <input id="gen-title" type="text" class="field-input text-mode" value="${esc(o.title)}" placeholder="${t("gen_name_ph")}" />
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
      <div>
        <label class="field-label" for="gen-days">${t("gen_days")}</label>
        <select id="gen-days" class="field-select">
          ${[2, 3, 4, 5].map(n => `<option value="${n}" ${o.days === n ? "selected" : ""}>${n}</option>`).join("")}
        </select>
      </div>
      <div>
        <label class="field-label" for="gen-weeks">${t("gen_weeks")}</label>
        <select id="gen-weeks" class="field-select">
          ${[4, 6, 8, 12].map(n => `<option value="${n}" ${o.weeks === n ? "selected" : ""}>${n} ${t("weeks_short")}</option>`).join("")}
        </select>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
      <div>
        <label class="field-label" for="gen-split">${t("gen_split")}</label>
        <select id="gen-split" class="field-select">
          <option value="full" ${o.split === "full" ? "selected" : ""}>${t("gen_split_full")}</option>
          <option value="upper_lower" ${o.split === "upper_lower" ? "selected" : ""}>${t("gen_split_ul")}</option>
          <option value="ppl" ${o.split === "ppl" ? "selected" : ""}>${t("gen_split_ppl")}</option>
          <option value="runner" ${o.split === "runner" ? "selected" : ""}>${t("gen_split_runner")}</option>
        </select>
      </div>
      <div>
        <label class="field-label" for="gen-equip">${t("gen_equip")}</label>
        <select id="gen-equip" class="field-select">
          <option value="gym" ${o.equipment === "gym" ? "selected" : ""}>${t("gen_eq_gym")}</option>
          <option value="home" ${o.equipment === "home" ? "selected" : ""}>${t("gen_eq_home")}</option>
          <option value="kb" ${o.equipment === "kb" ? "selected" : ""}>${t("gen_eq_kb")}</option>
          <option value="bw" ${o.equipment === "bw" ? "selected" : ""}>${t("gen_eq_bw")}</option>
        </select>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
      <div>
        <label class="field-label" for="gen-goal">${t("gen_goal")}</label>
        <select id="gen-goal" class="field-select">
          <option value="strength" ${o.goal === "strength" ? "selected" : ""}>${t("gen_goal_str")}</option>
          <option value="hypertrophy" ${o.goal === "hypertrophy" ? "selected" : ""}>${t("gen_goal_hyp")}</option>
          <option value="density" ${o.goal === "density" ? "selected" : ""}>${t("gen_goal_den")}</option>
          <option value="runner" ${o.goal === "runner" ? "selected" : ""}>${t("gen_goal_run")}</option>
        </select>
      </div>
      <div>
        <label class="field-label" for="gen-level">${t("gen_level")}</label>
        <select id="gen-level" class="field-select">
          <option value="beginner" ${o.level === "beginner" ? "selected" : ""}>${t("gen_lvl_beg")}</option>
          <option value="intermediate" ${o.level === "intermediate" ? "selected" : ""}>${t("gen_lvl_int")}</option>
          <option value="advanced" ${o.level === "advanced" ? "selected" : ""}>${t("gen_lvl_adv")}</option>
        </select>
      </div>
    </div>
    <div>
      <label class="field-label" for="gen-fin">${t("gen_fin")}</label>
      <select id="gen-fin" class="field-select">
        <option value="cardio" ${o.finisher === "cardio" ? "selected" : ""}>${t("gen_fin_cardio")}</option>
        <option value="metabolic" ${o.finisher === "metabolic" ? "selected" : ""}>${t("gen_fin_met")}</option>
        <option value="core" ${o.finisher === "core" ? "selected" : ""}>${t("gen_fin_core")}</option>
        <option value="none" ${o.finisher === "none" ? "selected" : ""}>${t("gen_fin_none")}</option>
      </select>
    </div>
    <button type="button" class="btn btn-primary" data-gen-preview="1" style="width:100%;padding:10px">${t("gen_preview_btn")}</button>
  `;
}

// ------------------------------------------------------------------ Events
function bindEvents() {
  document.getElementById("btn-close-gen").innerHTML = ICONS.close;
  document.getElementById("btn-close-gen").addEventListener("click", () => {
    document.getElementById("generator-modal").classList.add("hidden");
  });
  document.getElementById("generator-modal").addEventListener("click", (e) => {
    if (e.target.id === "generator-modal") document.getElementById("generator-modal").classList.add("hidden");
  });
  document.getElementById("btn-close-svg").innerHTML = ICONS.close;
  document.getElementById("btn-close-svg").addEventListener("click", () => {
    document.getElementById("svg-modal").classList.add("hidden");
  });
  document.getElementById("svg-modal").addEventListener("click", (e) => {
    if (e.target.id === "svg-modal") document.getElementById("svg-modal").classList.add("hidden");
  });
  document.getElementById("btn-close-guide").innerHTML = ICONS.close;
  document.getElementById("btn-close-guide").addEventListener("click", () => {
    document.getElementById("guide-modal").classList.add("hidden");
  });
  document.getElementById("guide-modal").addEventListener("click", (e) => {
    if (e.target.id === "guide-modal") document.getElementById("guide-modal").classList.add("hidden");
  });
  document.getElementById("btn-close-cycle").innerHTML = ICONS.close;
  document.getElementById("btn-close-cycle").addEventListener("click", () => {
    document.getElementById("cycle-modal").classList.add("hidden");
  });
  document.getElementById("cycle-modal").addEventListener("click", (e) => {
    if (e.target.id === "cycle-modal") document.getElementById("cycle-modal").classList.add("hidden");
    const presetBtn = e.target.closest("[data-cycle-preset]");
    if (presetBtn) {
      document.getElementById("input-cycle-weeks").value = presetBtn.dataset.cyclePreset;
    }
  });
  document.getElementById("btn-confirm-cycle").addEventListener("click", async () => {
    if (!pendingCycleProgramId) return;
    const weeks = parseInt(document.getElementById("input-cycle-weeks").value, 10) || 8;
    const resetLogs = document.getElementById("input-cycle-reset").checked;
    const ok = await selectProgram(pendingCycleProgramId, false);
    if (!ok || !currentProgram) return;
    startProgramCycle(allData, currentProgram, weeks, resetLogs);
    persist();
    document.getElementById("cycle-modal").classList.add("hidden");
    setView("workout");
    showToast(`Ciclo attivo: ${currentProgram.title} (${weeks} settimane).`);
  });

  document.addEventListener("click", async (e) => {
    const navBtn = e.target.closest("[data-nav]");
    if (navBtn) {
      e.preventDefault();
      setView(navBtn.dataset.nav);
      return;
    }

    const setupCycleBtn = e.target.closest("[data-setup-cycle]");
    if (setupCycleBtn) {
      openCycleModal(setupCycleBtn.dataset.setupCycle);
      return;
    }

    const openProgBtn = e.target.closest("[data-open-program]");
    if (openProgBtn) {
      await selectProgram(openProgBtn.dataset.openProgram, true);
      return;
    }

    if (e.target.closest("[data-open-generator]")) {
      openGeneratorModal();
      return;
    }

    if (e.target.closest("[data-gen-preview]")) {
      readGenFormIntoState();
      genState.seed = 0;
      genState.draft = generateProgram(genState.opts, getLang(), genState.seed);
      genState.step = "preview";
      renderGeneratorModal();
      return;
    }

    if (e.target.closest("[data-gen-reroll]")) {
      genState.seed += 1;
      genState.draft = generateProgram(genState.opts, getLang(), genState.seed);
      renderGeneratorModal();
      return;
    }

    if (e.target.closest("[data-gen-back]")) {
      genState.step = "form";
      renderGeneratorModal();
      return;
    }

    const swapBtn = e.target.closest("[data-gen-swap]");
    if (swapBtn && genState.draft) {
      const sIdx = parseInt(swapBtn.dataset.sidx, 10);
      const bIdx = parseInt(swapBtn.dataset.bidx, 10);
      const eIdx = parseInt(swapBtn.dataset.eidx, 10);
      const ex = genState.draft.sessions[sIdx]?.blocks[bIdx]?.exercises[eIdx];
      if (ex && ex.pattern) {
        const cands = getSwapCandidates(ex.pattern, genState.opts.equipment, ex.libId);
        if (cands.length) {
          const next = cands[Math.floor(Math.random() * cands.length)];
          const lang = getLang();
          const loc = next[lang] || next.it;
          const cues = [...loc.cues];
          let advNote = "";
          if (genState.opts.level === "advanced" && next.adv) {
            advNote = next.adv[lang] || next.adv.it;
            cues.push((lang === "fr" ? "Technique avancée : " : "Tecnica avanzata: ") + advNote);
          }
          ex.libId = next.id;
          ex.base.name = loc.name + (advNote && genState.opts.goal !== "strength" ? ` · ${advNote}` : "");
          ex.base.svg = next.svg;
          ex.base.cues = cues;
          renderGeneratorModal();
        }
      }
      return;
    }

    if (e.target.closest("[data-gen-save]") && genState.draft) {
      const prog = genState.draft;
      allData.customPrograms = (allData.customPrograms || []).filter(p => p.id !== prog.id);
      allData.customPrograms.push(prog);
      programCache[`${getLang()}:${prog.id}`] = prog;
      programCache[prog.id] = prog;
      catalog.push({
        id: prog.id,
        category: "custom",
        title: prog.title,
        subtitle: prog.subtitle,
        weeks: prog.weeks,
        sessionsPerWeek: prog.sessionsPerWeek,
        custom: true
      });
      startProgramCycle(allData, prog, prog.weeks, false);
      currentProgram = prog;
      persist();
      timer.setProgramPresets(prog.timer);
      document.getElementById("generator-modal").classList.add("hidden");
      setView("workout");
      showToast(t("gen_created"));
      return;
    }

    const delCustomBtn = e.target.closest("[data-del-custom]");
    if (delCustomBtn) {
      const id = delCustomBtn.dataset.delCustom;
      allData.customPrograms = (allData.customPrograms || []).filter(p => p.id !== id);
      catalog = catalog.filter(c => c.id !== id);
      delete programCache[id];
      delete programCache[`it:${id}`];
      delete programCache[`fr:${id}`];
      if (currentProgram && currentProgram.id === id) {
        currentProgram = null;
        allData.activeProgramId = catalog[0]?.id || null;
        if (allData.activeProgramId) selectProgram(allData.activeProgramId, false);
      }
      persist();
      render();
      return;
    }

    const langBtn = e.target.closest("[data-set-lang]");
    if (langBtn) {
      setLang(langBtn.dataset.setLang);
      applyStaticI18n();
      renderPwaBanners();
      if (currentProgram) {
        selectProgram(currentProgram.id, false);
      } else {
        render();
      }
      showToast(t("lang_switched"));
      return;
    }

    const libCatBtn = e.target.closest("[data-lib-cat]");
    if (libCatBtn) {
      libraryFilter = libCatBtn.dataset.libCat || "all";
      if (libraryFilter !== "all") collapsedLibCats.delete(libraryFilter);
      render();
      return;
    }

    const libToggleBtn = e.target.closest("[data-lib-toggle]");
    if (libToggleBtn) {
      const cid = libToggleBtn.dataset.libToggle;
      if (collapsedLibCats.has(cid)) collapsedLibCats.delete(cid);
      else collapsedLibCats.add(cid);
      render();
      return;
    }

    const weekStepBtn = e.target.closest("[data-week-step]");
    if (weekStepBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      const maxW = effectiveWeeks(currentProgram, pState);
      const next = pState.currentWeek + parseInt(weekStepBtn.dataset.weekStep, 10);
      if (next >= 1 && next <= maxW) {
        pState.currentWeek = next;
        persist();
        render();
      }
      return;
    }

    const weekBtn = e.target.closest("[data-week]");
    if (weekBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      pState.currentWeek = parseInt(weekBtn.dataset.week, 10);
      weekStripOpen = false;
      persist();
      render();
      return;
    }

    const tabBtn = e.target.closest("[data-tab]");
    if (tabBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      pState.activeTab = tabBtn.dataset.tab;
      persist();
      render();
      return;
    }

    const copySessBtn = e.target.closest("[data-copy-session]");
    if (copySessBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      const ok = copySessionFromPrevWeek(pState, pState.currentWeek, copySessBtn.dataset.copySession);
      if (ok) {
        persist();
        render();
        showToast(`Copiati tutti i pesi da S${pState.currentWeek - 1}.`);
      }
      return;
    }

    const copyBtn = e.target.closest("[data-copy-prev]");
    if (copyBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      const ok = copyExerciseFromPrevWeek(pState, pState.currentWeek, copyBtn.dataset.sess, copyBtn.dataset.ex);
      if (ok) {
        persist();
        render();
        showToast(`Copiati pesi da S${pState.currentWeek - 1}.`);
      }
      return;
    }

    const exFeelBtn = e.target.closest("[data-ex-feel]");
    if (exFeelBtn && currentProgram) {
      haptic(10);
      const pState = ensureProgramState(allData, currentProgram);
      const { sess, ex, exFeel } = exFeelBtn.dataset;
      const exObj = pState.weeks[pState.currentWeek].sessions[sess].exercises[ex];
      exObj.feel = exObj.feel === exFeel ? "" : exFeel;
      persist();
      render();
      return;
    }

    const collapseExBtn = e.target.closest("[data-toggle-ex-collapse]");
    if (collapseExBtn) {
      haptic(10);
      const key = collapseExBtn.dataset.toggleExCollapse;
      if (expandedDoneExercises.has(key)) expandedDoneExercises.delete(key);
      else expandedDoneExercises.add(key);
      render();
      return;
    }

    const stepBtn = e.target.closest("[data-step-field]");
    if (stepBtn && currentProgram) {
      haptic(10);
      const pState = ensureProgramState(allData, currentProgram);
      const wk = pState.weeks[pState.currentWeek];
      const { sess, ex, sidx, stepField, stepDir } = stepBtn.dataset;
      const idx = parseInt(sidx, 10);
      const dir = parseInt(stepDir, 10);
      const sets = wk.sessions[sess].exercises[ex].sets;
      const curSet = sets[idx];
      let val = parseFloat(curSet[stepField]);
      if (isNaN(val)) {
        const prevVal = idx > 0 ? parseFloat(sets[idx - 1][stepField]) : NaN;
        if (!isNaN(prevVal)) {
          val = prevVal;
        } else {
          val = dir > 0 ? (stepField === "kg" ? 2.5 : 1) : 0;
        }
      } else {
        let delta = 1;
        if (stepField === "kg") {
          delta = (dir > 0 ? (val < 20 ? 1 : 2.5) : (val <= 20 ? 1 : 2.5));
        }
        val = Math.max(0, Math.round((val + dir * delta) * 100) / 100);
      }
      curSet[stepField] = String(val);
      const inputEl = stepBtn.parentElement?.querySelector("input");
      if (inputEl) inputEl.value = curSet[stepField];
      persist();
      const tonEl = document.getElementById("live-tonnage");
      if (tonEl) tonEl.textContent = `${calcSessionTonnage(wk, sess).toLocaleString("it-IT")} kg`;
      return;
    }

    const exModeBtn = e.target.closest("[data-ex-mode]");
    if (exModeBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      const { sess, ex, exMode } = exModeBtn.dataset;
      pState.weeks[pState.currentWeek].sessions[sess].exercises[ex].mode = exMode;
      persist();
      render();
      return;
    }

    const addSetBtn = e.target.closest("[data-add-set]");
    if (addSetBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      const sets = pState.weeks[pState.currentWeek].sessions[addSetBtn.dataset.sess].exercises[addSetBtn.dataset.ex].sets;
      const last = sets[sets.length - 1] || { kg: "", reps: "", rir: "" };
      sets.push({ kg: last.kg, reps: last.reps, rir: last.rir, done: false });
      persist();
      render();
      return;
    }

    const remSetBtn = e.target.closest("[data-rem-set]");
    if (remSetBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      const sets = pState.weeks[pState.currentWeek].sessions[remSetBtn.dataset.sess].exercises[remSetBtn.dataset.ex].sets;
      if (sets.length > 1) {
        sets.pop();
        persist();
        render();
      }
      return;
    }

    const setDoneBtn = e.target.closest("[data-set-done]");
    if (setDoneBtn && currentProgram) {
      haptic(15);
      const pState = ensureProgramState(allData, currentProgram);
      const { sess, ex, sidx } = setDoneBtn.dataset;
      const idx = parseInt(sidx, 10);
      const sObj = pState.weeks[pState.currentWeek].sessions[sess];
      const exObj = sObj.exercises[ex];
      const sets = exObj.sets;
      const s = sets[idx];
      s.done = !s.done;
      if (s.done) {
        if (!sObj.startedAt) sObj.startedAt = Date.now();
        // Auto-fill next set if empty
        const nextSet = sets[idx + 1];
        if (nextSet && !nextSet.done) {
          if (!nextSet.kg && s.kg) nextSet.kg = s.kg;
          if (!nextSet.reps && s.reps) nextSet.reps = s.reps;
        }
        // If all sets of this exercise are now complete, allow auto-collapse
        if (sets.every(st => st.done)) {
          const exKey = `${currentProgram.id}:${pState.currentWeek}:${sess}:${ex}`;
          expandedDoneExercises.delete(exKey);
        }
      }
      persist();
      render();
      if (s.done && allData.settings?.autoTimer !== false) {
        const exDef = findExerciseDef(currentProgram, sess, ex);
        const info = (exDef?.upgrade && exObj.mode === "upgrade") ? exDef.upgrade : exDef?.base;
        const restSec = parseRestSeconds(info?.target, timer.state.initialRest || 60);
        if (restSec > 0) timer.startRest(restSec);
      }
      return;
    }

    const metaModeBtn = e.target.closest("[data-meta-mode]");
    if (metaModeBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      pState.weeks[pState.currentWeek].sessions[metaModeBtn.dataset.sess].metabolic.mode = metaModeBtn.dataset.metaMode;
      persist();
      render();
      return;
    }

    const finModeBtn = e.target.closest("[data-fin-mode]");
    if (finModeBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      pState.weeks[pState.currentWeek].sessions[finModeBtn.dataset.sess].finisher.mode = finModeBtn.dataset.finMode;
      persist();
      render();
      return;
    }

    const cardioModeBtn = e.target.closest("[data-cardio-mode]");
    if (cardioModeBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      pState.weeks[pState.currentWeek].sessions[cardioModeBtn.dataset.sess].mode = cardioModeBtn.dataset.cardioMode;
      persist();
      render();
      return;
    }

    const svgBtn = e.target.closest("[data-svg-modal]");
    if (svgBtn) {
      try { openSvgModal(JSON.parse(decodeURIComponent(svgBtn.dataset.svgModal))); } catch {}
      return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;
    const act = actionBtn.dataset.action;

    if (act === "toggle-week-strip") {
      weekStripOpen = !weekStripOpen;
      render();
    } else if (act === "open-guide") {
      openGuideModal();
    } else if (act === "share-whatsapp" && currentProgram) {
      copyText(buildWhatsAppSummary());
    } else if (act === "toggle-session-done" && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      const sObj = pState.weeks[pState.currentWeek].sessions[actionBtn.dataset.sess];
      sObj.completed = !sObj.completed;
      if (sObj.completed) {
        haptic([20, 40, 20]);
        if (sObj.startedAt && !sObj.durationMin) {
          const mins = Math.round((Date.now() - sObj.startedAt) / 60000);
          if (mins >= 1 && mins <= 180) sObj.durationMin = mins;
        }
      }
      persist();
      render();
    } else if (act === "toggle-auto-timer") {
      allData.settings = allData.settings || {};
      allData.settings.autoTimer = allData.settings.autoTimer === false;
      persist();
      render();
    } else if (act === "toggle-auto-collapse") {
      allData.settings = allData.settings || {};
      allData.settings.autoCollapse = allData.settings.autoCollapse === false;
      persist();
      render();
    } else if (act === "pwa-reload") {
      location.reload();
    } else if (act === "pwa-dismiss-install") {
      try { localStorage.setItem(INSTALL_DISMISSED_KEY, "1"); } catch {}
      renderPwaBanners();
    } else if (act === "pwa-install" && deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        const res = await deferredInstallPrompt.userChoice;
        if (res.outcome === "accepted") {
          showToast(t("pwa_installed_ok"));
        }
      } catch {}
      deferredInstallPrompt = null;
      renderPwaBanners();
      if (currentView === "settings") render();
    } else if (act === "gh-backup") {
      const repo = document.getElementById("input-gh-repo").value;
      const token = document.getElementById("input-gh-token").value;
      const msg = document.getElementById("gh-status-msg");
      actionBtn.disabled = true;
      msg.textContent = "Verifica e salvataggio su GitHub...";
      try {
        await verifyPrivateRepo(repo, token);
        const when = await backupToGitHub(repo, token, allData);
        msg.textContent = `Salvato su ${repo.trim()} (${when.slice(0, 16).replace("T", " ")})`;
        render();
        showToast("Backup GitHub completato.");
      } catch (err) {
        msg.textContent = err.message || "Errore durante il backup.";
      }
      actionBtn.disabled = false;
    } else if (act === "gh-restore") {
      const repo = document.getElementById("input-gh-repo").value;
      const token = document.getElementById("input-gh-token").value;
      const msg = document.getElementById("gh-status-msg");
      if (!confirm("Sostituire i dati locali con il backup presente su GitHub?")) return;
      actionBtn.disabled = true;
      msg.textContent = "Ripristino da GitHub...";
      try {
        await verifyPrivateRepo(repo, token);
        allData = await restoreFromGitHub(repo, token);
        await loadCatalog();
        if (allData.activeProgramId) await selectProgram(allData.activeProgramId, false);
        render();
        showToast("Dati ripristinati da GitHub.");
      } catch (err) {
        msg.textContent = err.message || "Errore durante il ripristino.";
      }
      actionBtn.disabled = false;
    } else if (act === "gh-disconnect") {
      saveCloudConfig(null);
      render();
      showToast("Backup GitHub disconnesso.");
    } else if (act === "export-json") {
      const blob = new Blob([JSON.stringify(allData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gymcoach-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Backup JSON scaricato.");
    } else if (act === "export-csv" && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      const blob = new Blob([buildCsv(currentProgram, pState)], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${currentProgram.id}-log.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("CSV esportato.");
    }
  });

  // Live inputs
  document.addEventListener("input", (e) => {
    if (!currentProgram) return;
    const t = e.target;
    const pState = ensureProgramState(allData, currentProgram);
    const wk = pState.weeks[pState.currentWeek];

    if (t.dataset.setInput) {
      const { sess, ex, sidx, setInput } = t.dataset;
      wk.sessions[sess].exercises[ex].sets[parseInt(sidx, 10)][setInput] = t.value;
      persist();
      const tonEl = document.getElementById("live-tonnage");
      if (tonEl) tonEl.textContent = `${calcSessionTonnage(wk, sess).toLocaleString("it-IT")} kg`;
    } else if (t.dataset.exNote) {
      wk.sessions[t.dataset.sess].exercises[t.dataset.ex].note = t.value;
      persist();
    } else if (t.dataset.metaInput) {
      wk.sessions[t.dataset.sess].metabolic[t.dataset.metaInput] = t.value;
      persist();
    } else if (t.dataset.finInput) {
      wk.sessions[t.dataset.sess].finisher[t.dataset.finInput] = t.value;
      persist();
    } else if (t.dataset.cardioInput) {
      wk.sessions[t.dataset.sess][t.dataset.cardioInput] = t.value;
      persist();
    } else if (t.dataset.stepIdx !== undefined) {
      wk.steps[parseInt(t.dataset.stepIdx, 10)] = t.value;
      persist();
      const avgEl = document.getElementById("live-steps-avg");
      if (avgEl) {
        const avg = calcWeekAvgSteps(wk);
        avgEl.textContent = avg ? avg.toLocaleString("it-IT") : "–";
      }
    }
  });

  // Change events (checkboxes, dropdowns, file imports)
  document.addEventListener("change", async (e) => {
    const t = e.target;

    if (t.id === "input-import-json") {
      const file = t.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          const imported = parsed.data && parsed.data.programs ? parsed.data : parsed;
          if (!imported.programs) throw new Error("invalid");
          allData = {
            activeProgramId: imported.activeProgramId || allData.activeProgramId,
            settings: { autoTimer: true, ...(imported.settings || {}) },
            programs: imported.programs,
            customPrograms: Array.isArray(imported.customPrograms) ? imported.customPrograms : [],
            history: Array.isArray(imported.history) ? imported.history : []
          };
          persist();
          await loadCatalog();
          if (allData.activeProgramId) await selectProgram(allData.activeProgramId, false);
          render();
          showToast("Backup JSON importato.");
        } catch {
          showToast("File backup JSON non valido.");
        }
      };
      reader.readAsText(file);
      t.value = "";
      return;
    }

    if (t.id === "input-import-program") {
      const file = t.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const prog = JSON.parse(ev.target.result);
          if (!prog.id || !prog.title || !Array.isArray(prog.sessions)) throw new Error("invalid");
          prog.weeks = prog.weeks || 12;
          allData.customPrograms = (allData.customPrograms || []).filter(p => p.id !== prog.id);
          allData.customPrograms.push(prog);
          persist();
          await loadCatalog();
          await selectProgram(prog.id, true);
          showToast(`Scheda "${prog.title}" aggiunta alla libreria.`);
        } catch {
          showToast("JSON scheda non valido (servono id, title, sessions).");
        }
      };
      reader.readAsText(file);
      t.value = "";
      return;
    }

    if (t.id === "select-progress-prog") {
      await selectProgram(t.value, false);
      return;
    }

    if (!currentProgram) return;
    const pState = ensureProgramState(allData, currentProgram);
    const wk = pState.weeks[pState.currentWeek];

    if (t.dataset.check) {
      wk.sessions[t.dataset.sess][t.dataset.check][parseInt(t.dataset.idx, 10)] = t.checked;
      persist();
      render();
    } else if (t.id === "select-chart-ex") {
      pState.selectedChartEx = t.value;
      persist();
      render();
    } else if (t.dataset.stepIdx !== undefined) {
      render();
    }
  });
}

// ------------------------------------------------------------------ Boot
async function boot() {
  timer = new GymTimer(showToast);
  bindEvents();
  await loadCatalog();

  const initialId = allData.activeProgramId || catalog[0]?.id;
  if (initialId) {
    await selectProgram(initialId, false);
  }

  const h = location.hash;
  if (h.startsWith("#/library")) currentView = "library";
  else if (h.startsWith("#/progress")) currentView = "progress";
  else if (h.startsWith("#/settings")) currentView = "settings";
  else currentView = "workout";

  window.addEventListener("beforeinstallprompt", (ev) => {
    ev.preventDefault();
    deferredInstallPrompt = ev;
    renderPwaBanners();
    if (currentView === "settings") render();
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    renderPwaBanners();
    if (currentView === "settings") render();
    showToast(t("pwa_installed_ok"));
  });

  if ("serviceWorker" in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (hadController) {
        swUpdateReady = true;
        renderPwaBanners();
      }
    });
    navigator.serviceWorker.register("sw.js").then((reg) => {
      if (reg.waiting && hadController) {
        swUpdateReady = true;
        renderPwaBanners();
      }
      reg.addEventListener("updatefound", () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener("statechange", () => {
          if (nw.state === "installed" && hadController) {
            swUpdateReady = true;
            renderPwaBanners();
          }
        });
      });
    }).catch(() => {});
  }

  const cfg = loadCloudConfig();
  if (isDailyBackupDue(cfg)) {
    backupToGitHub(cfg.repo, cfg.token, allData).catch(() => {});
  }

  applyStaticI18n();
  renderPwaBanners();
  render();
  setInterval(updateLiveSessionClock, 1000);
}

boot();
