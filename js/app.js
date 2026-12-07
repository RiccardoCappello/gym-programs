// GymPrograms SPA — Program Library + Data-Driven Workout Tracker
import { getExerciseSvg, ICONS } from "./svgs.js";
import {
  loadAllData, saveAllData, ensureProgramState, getPhaseForWeek,
  allExercisesFlat, calcSessionTonnage, calcWeekTonnage, calcWeekAvgSteps,
  calcProgramProgress, getPrevWeekRef, buildCsv,
  loadCloudConfig, saveCloudConfig, verifyPrivateRepo,
  backupToGitHub, restoreFromGitHub, isDailyBackupDue
} from "./store.js";
import { GymTimer } from "./timer.js";

const DAYS_LABELS = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

let catalog = [];          // metadata list from programs/index.json
let programCache = {};     // id -> full program JSON
let allData = loadAllData();
let currentProgram = null; // null = Library Home
let timer = null;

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
  el._t = setTimeout(() => el.classList.add("hidden"), 2600);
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

// ------------------------------------------------------------------ Routing
async function loadCatalog() {
  try {
    const res = await fetch("programs/index.json", { cache: "no-cache" });
    const json = await res.json();
    catalog = json.programs || [];
  } catch {
    catalog = [];
  }
  // Merge custom user-imported programs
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

async function openProgram(id) {
  let prog = programCache[id];
  if (!prog) {
    const meta = catalog.find(c => c.id === id);
    if (!meta || !meta.file) {
      showToast("Programma non trovato.");
      goHome();
      return;
    }
    try {
      const res = await fetch(meta.file, { cache: "no-cache" });
      prog = await res.json();
      programCache[id] = prog;
    } catch {
      showToast("Impossibile caricare la scheda.");
      goHome();
      return;
    }
  }
  currentProgram = prog;
  ensureProgramState(allData, prog);
  persist();
  timer.setProgramPresets(prog.timer);
  document.getElementById("timer-dock").classList.remove("hidden");
  if (location.hash !== `#/program/${id}`) {
    history.replaceState(null, "", `#/program/${id}`);
  }
  render();
}

function goHome() {
  currentProgram = null;
  document.getElementById("timer-dock").classList.add("hidden");
  if (location.hash !== "#/") {
    history.replaceState(null, "", "#/");
  }
  render();
}

// ------------------------------------------------------------------ Renderers
function render() {
  if (!currentProgram) {
    renderLibraryHeader();
    renderLibraryHome();
  } else {
    renderProgramHeader();
    renderProgramContent();
  }
}

function cloudStatusDot() {
  const cfg = loadCloudConfig();
  if (!cfg || !cfg.repo) return { cls: "", label: "Locale" };
  return { cls: "ok", label: "Cloud" };
}

function renderLibraryHeader() {
  const st = cloudStatusDot();
  document.getElementById("topbar").innerHTML = `
    <div class="wrap topbar-inner">
      <div class="topbar-row">
        <div class="brand">
          <span class="brand-dot"></span>
          <div style="min-width:0">
            <h1 class="brand-title">GYM PROGRAMS</h1>
            <p class="brand-sub">Libreria schede & tracker allenamenti</p>
          </div>
        </div>
        <div class="top-actions">
          <button type="button" class="btn" data-action="open-sync">
            <span class="status-dot ${st.cls}"></span>
            <span>${st.label}</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderLibraryHome() {
  const container = document.getElementById("app-content");
  if (!catalog.length) {
    container.innerHTML = `<div class="surface"><p class="hint">Nessun programma disponibile.</p></div>`;
    return;
  }
  const cards = catalog.map(meta => {
    const pState = allData.programs[meta.id];
    const progStub = programCache[meta.id] || {
      id: meta.id,
      weeks: meta.weeks || 12,
      sessions: Array.from({ length: meta.sessionsPerWeek || 4 }, (_, i) => ({ id: i }))
    };
    let completed = 0;
    const total = (meta.weeks || 12) * (meta.sessionsPerWeek || 4);
    if (pState && pState.weeks) {
      for (const wk of Object.values(pState.weeks)) {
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
            <h2 class="prog-card-title">${esc(meta.title)}</h2>
            <p class="prog-card-sub">${esc(meta.subtitle || "")}</p>
          </div>
          <span class="mono" style="font-size:12px;color:var(--text-secondary)">S${curW}/${meta.weeks}</span>
        </div>
        <div class="prog-bar"><div class="prog-bar-fill" style="width:${pct}%"></div></div>
        <div class="prog-card-foot">
          <div class="prog-stats">
            <span>Sedute <strong>${completed}/${total}</strong></span>
            <span>Avanzamento <strong>${pct}%</strong></span>
          </div>
          <button type="button" class="btn btn-primary" data-open-program="${esc(meta.id)}">
            <span>${completed > 0 ? `Continua S${curW}` : "Apri scheda"}</span>
            ${ICONS.chevronRight}
          </button>
        </div>
      </article>
    `;
  }).join("");

  container.innerHTML = `
    <section>
      <div class="section-label">
        <span>I tuoi programmi (${catalog.length})</span>
      </div>
      <div class="lib-grid">${cards}</div>
    </section>
    <section class="surface" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">
      <div>
        <div style="font-weight:600;font-size:14px">Vuoi aggiungere una nuova scheda?</div>
        <p class="hint" style="margin-top:2px">Importa un file JSON di programma da Backup & Dati oppure aggiungi un JSON in <code>programs/</code>.</p>
      </div>
      <button type="button" class="btn" data-action="open-sync">${ICONS.upload}<span>Importa / Backup</span></button>
    </section>
  `;
}

function renderProgramHeader() {
  const prog = currentProgram;
  const pState = ensureProgramState(allData, prog);
  const st = cloudStatusDot();
  const phase = getPhaseForWeek(prog, pState.currentWeek);
  const wk = pState.weeks[pState.currentWeek];
  const sessions = prog.sessions || [];

  const weeksHtml = Array.from({ length: prog.weeks }, (_, i) => {
    const w = i + 1;
    const wObj = pState.weeks[w];
    const doneCount = sessions.filter(s => wObj?.sessions?.[s.id]?.completed).length;
    const active = w === pState.currentWeek;
    return `
      <button type="button" class="week-btn ${active ? "active" : ""}" data-week="${w}">
        <span>S${w}</span>
        <span class="week-dots">
          ${sessions.map((_, idx) => `<span class="${idx < doneCount ? "done" : ""}"></span>`).join("")}
        </span>
      </button>
    `;
  }).join("");

  const tabs = [
    ...sessions.map(s => ({ id: s.id, label: s.tabLabel || s.id, done: !!wk.sessions[s.id]?.completed })),
    ...(prog.hasSteps ? [{ id: "STEPS", label: "Passi" }] : []),
    { id: "PROGRESS", label: "Progressi" },
    { id: "GUIDE", label: "Guida" }
  ];

  document.getElementById("topbar").innerHTML = `
    <div class="wrap topbar-inner">
      <div class="topbar-row">
        <div class="brand">
          <button type="button" class="btn btn-ghost" data-action="go-home" title="Torna alla libreria" aria-label="Libreria">
            ${ICONS.back}
          </button>
          <div style="min-width:0">
            <h1 class="brand-title">${esc(prog.title)}</h1>
            <p class="brand-sub">${esc(prog.subtitle || "")}</p>
          </div>
        </div>
        <div class="top-actions">
          <button type="button" class="btn btn-sm" data-action="open-sync">
            <span class="status-dot ${st.cls}"></span>
            <span>${st.label}</span>
          </button>
          <button type="button" class="btn btn-sm" data-action="share-whatsapp" title="Copia riepilogo WhatsApp">
            ${ICONS.share}
            <span>Condividi</span>
          </button>
        </div>
      </div>

      <div class="week-strip no-scrollbar">${weeksHtml}</div>

      <div class="phase-line">
        <span class="phase-name">${esc(phase.name)}</span>
        <div class="phase-meta">
          ${phase.rir ? `<span>RIR <strong>${esc(phase.rir)}</strong></span>` : ""}
          ${phase.rest ? `<span>Rec <strong>${esc(phase.rest)}</strong></span>` : ""}
          ${prog.hasSteps && phase.steps ? `<span>Passi <strong>${phase.steps.toLocaleString("it-IT")}</strong></span>` : ""}
        </div>
      </div>

      <nav class="nav-tabs no-scrollbar" aria-label="Sezioni scheda">
        ${tabs.map(t => `
          <button type="button" class="nav-tab ${pState.activeTab === t.id ? "active" : ""}" data-tab="${esc(t.id)}">
            <span>${esc(t.label)}</span>
            ${t.done ? `<span class="tab-done"></span>` : ""}
          </button>
        `).join("")}
      </nav>
    </div>
  `;
}

function renderProgramContent() {
  const prog = currentProgram;
  const pState = ensureProgramState(allData, prog);
  const container = document.getElementById("app-content");
  const tab = pState.activeTab;

  const sess = (prog.sessions || []).find(s => s.id === tab);
  if (sess) {
    container.innerHTML = sess.type === "strength"
      ? renderStrengthSession(prog, pState, sess)
      : renderCardioSession(prog, pState, sess);
  } else if (tab === "STEPS") {
    container.innerHTML = renderStepsView(prog, pState);
  } else if (tab === "PROGRESS") {
    container.innerHTML = renderProgressView(prog, pState);
  } else {
    container.innerHTML = renderGuideView(prog);
  }
}

function renderStrengthSession(prog, pState, sess) {
  const wk = pState.weeks[pState.currentWeek];
  const data = wk.sessions[sess.id];
  const tonnage = calcSessionTonnage(wk, sess.id);
  let stepNum = 1;

  let html = `
    <section class="surface session-head">
      <div>
        <h2 class="page-title">${esc(sess.title)}</h2>
        <p class="page-sub">${esc(sess.subtitle || "")}</p>
      </div>
      <div class="session-kpis">
        <div style="text-align:right">
          <div class="kpi-mini-label">Tonnellaggio</div>
          <div class="kpi-mini-val" id="live-tonnage">${tonnage.toLocaleString("it-IT")} kg</div>
        </div>
        <button type="button" class="btn ${data.completed ? "btn-done" : "btn-primary"}" data-action="toggle-session-done" data-sess="${esc(sess.id)}">
          ${data.completed ? `${ICONS.check}<span>Completata</span>` : "Segna Completata"}
        </button>
      </div>
    </section>
  `;

  // 1. Reset / Warmup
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

  // 2. Strength Blocks
  if (sess.blocks && sess.blocks.length) {
    html += `<div class="section-label" style="margin:0 4px -10px"><span class="accent">${stepNum++}. Blocchi Forza</span></div>`;
    for (const block of sess.blocks) {
      html += `
        <section class="surface">
          <div class="block-head">
            <h3 class="block-title">${esc(block.name)}</h3>
            ${block.location ? `<span class="block-loc">${esc(block.location)}</span>` : ""}
          </div>
          <div>
            ${block.exercises.map(ex => {
              const exState = data.exercises[ex.id];
              const hasUpgrade = !!ex.upgrade;
              const isUpg = hasUpgrade && exState.mode === "upgrade";
              const info = isUpg ? ex.upgrade : ex.base;
              const prevRef = getPrevWeekRef(pState, pState.currentWeek, sess.id, ex.id);

              return `
                <div class="ex-item">
                  <div class="ex-top">
                    <div class="ex-info">
                      ${renderThumb(info.svg, `${ex.id} · ${info.name}`, isUpg ? "UPGRADE" : "BASE", info.cues, ex.planB || "")}
                      <div style="min-width:0">
                        <div>
                          <span class="ex-code">${esc(ex.id)}</span>
                          <span class="ex-name">${esc(info.name)}</span>
                        </div>
                        <div class="ex-meta">
                          <span>${esc(info.target)}</span>
                          ${info.tempo ? `<span class="tempo">Tempo ${esc(info.tempo)}</span>` : ""}
                        </div>
                        ${ex.planB ? `<div class="ex-planb">Piano B: ${esc(ex.planB)}</div>` : ""}
                        ${prevRef ? `<div class="ex-prev">↳ ${esc(prevRef)}</div>` : ""}
                      </div>
                    </div>
                    ${hasUpgrade ? `
                      <div class="seg-toggle">
                        <button type="button" class="seg-btn ${!isUpg ? "active" : ""}" data-ex-mode="base" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}">Base</button>
                        <button type="button" class="seg-btn ${isUpg ? "active upgrade" : ""}" data-ex-mode="upgrade" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}">Upgrade</button>
                      </div>
                    ` : ""}
                  </div>

                  <div class="set-table">
                    <div class="set-head">
                      <div>Serie</div>
                      <div>Carico (kg)</div>
                      <div>Rip</div>
                      <div>RIR</div>
                      <div style="text-align:center">OK</div>
                    </div>
                    ${exState.sets.map((s, sIdx) => `
                      <div class="set-row ${s.done ? "done" : ""}">
                        <div class="set-num">#${sIdx + 1}</div>
                        <input type="number" step="0.5" inputmode="decimal" placeholder="kg" value="${esc(s.kg)}" class="field-input" data-set-input="kg" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" data-sidx="${sIdx}" />
                        <input type="number" inputmode="numeric" placeholder="rip" value="${esc(s.reps)}" class="field-input" data-set-input="reps" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" data-sidx="${sIdx}" />
                        <input type="number" step="0.5" inputmode="decimal" placeholder="RIR" value="${esc(s.rir)}" class="field-input" data-set-input="rir" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" data-sidx="${sIdx}" />
                        <button type="button" class="set-check ${s.done ? "done" : ""}" data-set-done="1" data-sess="${esc(sess.id)}" data-ex="${esc(ex.id)}" data-sidx="${sIdx}" aria-label="Serie completata">${ICONS.check}</button>
                      </div>
                    `).join("")}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </section>
      `;
    }
  }

  // 3. Metabolic block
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

  // 4. Finisher Cardio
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

  // 5. Cooldown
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
        <h2 class="page-title">Passi Giornalieri · Settimana ${pState.currentWeek}</h2>
        <p class="page-sub">Target fase: <span class="mono">${target.toLocaleString("it-IT")}</span> passi / giorno</p>
      </div>
      <div style="text-align:right">
        <div class="kpi-mini-label">Media settimanale (${daysLogged}/7 gg)</div>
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

function renderProgressView(prog, pState) {
  const progress = calcProgramProgress(prog, pState);
  const curWk = pState.weeks[pState.currentWeek];
  const curTonnage = calcWeekTonnage(prog, curWk);
  const curSteps = calcWeekAvgSteps(curWk);
  const exercises = allExercisesFlat(prog);
  if (!exercises.some(e => e.id === pState.selectedChartEx) && exercises.length) {
    pState.selectedChartEx = exercises[0].id;
  }
  const selEx = exercises.find(e => e.id === pState.selectedChartEx);

  // Max load per week for selected exercise
  const exPoints = Array.from({ length: prog.weeks }, (_, i) => {
    const wObj = pState.weeks[i + 1];
    if (!selEx || !wObj) return 0;
    const sets = wObj.sessions?.[selEx.sessionId]?.exercises?.[selEx.id]?.sets || [];
    const kgs = sets.map(s => parseFloat(s.kg)).filter(v => !isNaN(v) && v > 0);
    return kgs.length ? Math.max(...kgs) : 0;
  });
  const maxExKg = Math.max(...exPoints, 1);

  // Weekly tonnage S1..Sn
  const tonPoints = Array.from({ length: prog.weeks }, (_, i) => calcWeekTonnage(prog, pState.weeks[i + 1]));
  const maxTon = Math.max(...tonPoints, 1);

  // Weekly avg steps S1..Sn
  const stepPoints = Array.from({ length: prog.weeks }, (_, i) => calcWeekAvgSteps(pState.weeks[i + 1]));
  const maxStep = Math.max(...stepPoints, ...(prog.phases || []).map(p => p.steps || 0), 10000);

  return `
    <section class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Sedute fatte</div>
        <div class="kpi-value">${progress.completed}<span class="kpi-unit">/ ${progress.total}</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Aderenza</div>
        <div class="kpi-value" style="color:var(--status-done)">${progress.pct}<span class="kpi-unit">%</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Tonnellaggio S${pState.currentWeek}</div>
        <div class="kpi-value">${curTonnage.toLocaleString("it-IT")}<span class="kpi-unit">kg</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Media Passi S${pState.currentWeek}</div>
        <div class="kpi-value">${curSteps ? curSteps.toLocaleString("it-IT") : "–"}</div>
      </div>
    </section>

    ${exercises.length ? `
      <section class="surface">
        <div class="session-head" style="gap:10px">
          <div class="section-label" style="margin:0"><span class="accent">Carico Max (kg · S1–S${prog.weeks})</span></div>
          <select id="select-chart-ex" class="field-select" style="width:auto;max-width:260px">
            ${exercises.map(e => `<option value="${esc(e.id)}" ${e.id === pState.selectedChartEx ? "selected" : ""}>${esc(e.id)} · ${esc(e.base.name)}</option>`).join("")}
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
        <span>Tonnellaggio Settimanale (kg)</span>
        <span class="mono">S1–S${prog.weeks}</span>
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

    ${prog.hasSteps ? `
      <section class="surface">
        <div class="section-label" style="margin:0">
          <span>Media Passi vs Target Fase</span>
          <span class="mono">S1–S${prog.weeks}</span>
        </div>
        <div class="chart-wrap">
          ${stepPoints.map((val, idx) => {
            const target = getPhaseForWeek(prog, idx + 1).steps || 8000;
            const hit = val >= target;
            const h = val > 0 ? Math.max(8, Math.round((val / maxStep) * 100)) : 3;
            return `
              <div class="chart-col">
                <span class="chart-val">${val > 0 ? (val / 1000).toFixed(1) + "k" : ""}</span>
                <div class="chart-bar ${val > 0 ? (hit ? "done" : "caution") : "empty"}" style="height:${h}%"></div>
                <span class="chart-lbl">S${idx + 1}</span>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    ` : ""}
  `;
}

function renderGuideView(prog) {
  return `
    ${prog.phases && prog.phases.length ? `
      <section class="surface">
        <div class="section-label"><span class="accent">Progressione Fasi</span></div>
        <div style="overflow-x:auto">
          <table class="data-table">
            <thead>
              <tr><th>Fase</th><th>Settimane</th><th>RIR</th><th>Recupero</th>${prog.hasSteps ? "<th>Passi</th>" : ""}</tr>
            </thead>
            <tbody>
              ${prog.phases.map(p => `
                <tr>
                  <td style="font-weight:500">${esc(p.name)}</td>
                  <td class="num">S${p.weeks[0]}–S${p.weeks[p.weeks.length - 1]}</td>
                  <td class="num">${esc(p.rir || "–")}</td>
                  <td class="num">${esc(p.rest || "–")}</td>
                  ${prog.hasSteps ? `<td class="num">${p.steps ? p.steps.toLocaleString("it-IT") : "–"}</td>` : ""}
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
    ` : ""}

    <section class="surface">
      <div class="section-label"><span class="accent">Regole del Programma</span></div>
      <div>
        ${(prog.rules || []).map(r => `
          <div class="rule-row">
            <div class="rule-title">${esc(r.title)}</div>
            <p class="rule-body">${esc(r.body)}</p>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}

// ------------------------------------------------------------------ WhatsApp Summary
function buildWhatsAppSummary() {
  const prog = currentProgram;
  const pState = ensureProgramState(allData, prog);
  const w = pState.currentWeek;
  const wk = pState.weeks[w];
  const phase = getPhaseForWeek(prog, w);
  const lines = [
    `*${prog.title} · Settimana ${w}/${prog.weeks}*`,
    `${phase.name}${phase.rir ? ` (RIR ${phase.rir})` : ""}`,
    ""
  ];
  for (const s of prog.sessions || []) {
    const sObj = wk.sessions[s.id];
    const done = sObj?.completed ? "Completata" : "In corso";
    if (s.type === "strength") {
      const ton = calcSessionTonnage(wk, s.id);
      lines.push(`- ${s.tabLabel}: ${done}${ton ? ` (${ton.toLocaleString("it-IT")} kg)` : ""}`);
    } else {
      lines.push(`- ${s.tabLabel}: ${done}${sObj?.duration ? ` (${sObj.duration} min)` : ""}`);
    }
  }
  if (prog.hasSteps) {
    const avg = calcWeekAvgSteps(wk);
    lines.push("", `Media Passi: ${avg ? avg.toLocaleString("it-IT") : "–"} / ${(phase.steps || 0).toLocaleString("it-IT")}`);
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

// ------------------------------------------------------------------ Modals
function openSyncModal() {
  const cfg = loadCloudConfig();
  document.getElementById("input-gh-repo").value = cfg?.repo || "";
  document.getElementById("input-gh-token").value = cfg?.token || "";
  const msg = document.getElementById("gh-status-msg");
  const disc = document.getElementById("btn-gh-disconnect");
  if (cfg?.repo) {
    msg.textContent = cfg.lastBackup
      ? `Connesso a ${cfg.repo} · ultimo backup ${cfg.lastBackup.slice(0, 16).replace("T", " ")}`
      : `Connesso a ${cfg.repo}`;
    disc.classList.remove("hidden");
  } else {
    msg.textContent = "Non connesso. I dati sono salvati solo su questo dispositivo.";
    disc.classList.add("hidden");
  }
  document.getElementById("btn-export-csv").disabled = !currentProgram;
  document.getElementById("sync-modal").classList.remove("hidden");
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

// ------------------------------------------------------------------ Events
function bindEvents() {
  document.getElementById("btn-close-sync").innerHTML = ICONS.close;
  document.getElementById("btn-close-svg").innerHTML = ICONS.close;

  document.addEventListener("click", (e) => {
    const openProgBtn = e.target.closest("[data-open-program]");
    if (openProgBtn) {
      openProgram(openProgBtn.dataset.openProgram);
      return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (actionBtn) {
      const act = actionBtn.dataset.action;
      if (act === "go-home") goHome();
      else if (act === "open-sync") openSyncModal();
      else if (act === "share-whatsapp" && currentProgram) copyText(buildWhatsAppSummary());
      else if (act === "toggle-session-done" && currentProgram) {
        const pState = ensureProgramState(allData, currentProgram);
        const sObj = pState.weeks[pState.currentWeek].sessions[actionBtn.dataset.sess];
        sObj.completed = !sObj.completed;
        persist();
        render();
      }
      return;
    }

    const weekBtn = e.target.closest("[data-week]");
    if (weekBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      pState.currentWeek = parseInt(weekBtn.dataset.week, 10);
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

    const exModeBtn = e.target.closest("[data-ex-mode]");
    if (exModeBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      const { sess, ex, exMode } = exModeBtn.dataset;
      pState.weeks[pState.currentWeek].sessions[sess].exercises[ex].mode = exMode;
      persist();
      renderProgramContent();
      return;
    }

    const setDoneBtn = e.target.closest("[data-set-done]");
    if (setDoneBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      const { sess, ex, sidx } = setDoneBtn.dataset;
      const s = pState.weeks[pState.currentWeek].sessions[sess].exercises[ex].sets[parseInt(sidx, 10)];
      s.done = !s.done;
      persist();
      renderProgramContent();
      return;
    }

    const metaModeBtn = e.target.closest("[data-meta-mode]");
    if (metaModeBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      pState.weeks[pState.currentWeek].sessions[metaModeBtn.dataset.sess].metabolic.mode = metaModeBtn.dataset.metaMode;
      persist();
      renderProgramContent();
      return;
    }

    const finModeBtn = e.target.closest("[data-fin-mode]");
    if (finModeBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      pState.weeks[pState.currentWeek].sessions[finModeBtn.dataset.sess].finisher.mode = finModeBtn.dataset.finMode;
      persist();
      renderProgramContent();
      return;
    }

    const cardioModeBtn = e.target.closest("[data-cardio-mode]");
    if (cardioModeBtn && currentProgram) {
      const pState = ensureProgramState(allData, currentProgram);
      pState.weeks[pState.currentWeek].sessions[cardioModeBtn.dataset.sess].mode = cardioModeBtn.dataset.cardioMode;
      persist();
      renderProgramContent();
      return;
    }

    const svgBtn = e.target.closest("[data-svg-modal]");
    if (svgBtn) {
      try {
        openSvgModal(JSON.parse(decodeURIComponent(svgBtn.dataset.svgModal)));
      } catch {}
    }
  });

  // Live input persistence (without re-rendering DOM while typing)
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
      return;
    }

    if (t.dataset.metaInput) {
      wk.sessions[t.dataset.sess].metabolic[t.dataset.metaInput] = t.value;
      persist();
      return;
    }

    if (t.dataset.finInput) {
      wk.sessions[t.dataset.sess].finisher[t.dataset.finInput] = t.value;
      persist();
      return;
    }

    if (t.dataset.cardioInput) {
      wk.sessions[t.dataset.sess][t.dataset.cardioInput] = t.value;
      persist();
      return;
    }

    if (t.dataset.stepIdx !== undefined) {
      wk.steps[parseInt(t.dataset.stepIdx, 10)] = t.value;
      persist();
      const avgEl = document.getElementById("live-steps-avg");
      if (avgEl) {
        const avg = calcWeekAvgSteps(wk);
        avgEl.textContent = avg ? avg.toLocaleString("it-IT") : "–";
      }
    }
  });

  document.addEventListener("change", (e) => {
    if (!currentProgram) return;
    const t = e.target;
    const pState = ensureProgramState(allData, currentProgram);
    const wk = pState.weeks[pState.currentWeek];

    if (t.dataset.check) {
      wk.sessions[t.dataset.sess][t.dataset.check][parseInt(t.dataset.idx, 10)] = t.checked;
      persist();
      renderProgramContent();
      return;
    }

    if (t.id === "select-chart-ex") {
      pState.selectedChartEx = t.value;
      persist();
      renderProgramContent();
      return;
    }

    if (t.dataset.stepIdx !== undefined) {
      renderProgramContent();
    }
  });

  // Modal close handlers
  document.getElementById("btn-close-sync").addEventListener("click", () => {
    document.getElementById("sync-modal").classList.add("hidden");
  });
  document.getElementById("sync-modal").addEventListener("click", (e) => {
    if (e.target.id === "sync-modal") document.getElementById("sync-modal").classList.add("hidden");
  });
  document.getElementById("btn-close-svg").addEventListener("click", () => {
    document.getElementById("svg-modal").classList.add("hidden");
  });
  document.getElementById("svg-modal").addEventListener("click", (e) => {
    if (e.target.id === "svg-modal") document.getElementById("svg-modal").classList.add("hidden");
  });

  // GitHub Backup / Restore
  document.getElementById("btn-gh-backup").addEventListener("click", async (e) => {
    const repo = document.getElementById("input-gh-repo").value;
    const token = document.getElementById("input-gh-token").value;
    const msg = document.getElementById("gh-status-msg");
    e.target.disabled = true;
    msg.textContent = "Verifica e salvataggio su GitHub...";
    try {
      await verifyPrivateRepo(repo, token);
      const when = await backupToGitHub(repo, token, allData);
      msg.textContent = `Salvato su ${repo.trim()} (${when.slice(0, 16).replace("T", " ")})`;
      document.getElementById("btn-gh-disconnect").classList.remove("hidden");
      render();
      showToast("Backup GitHub completato.");
    } catch (err) {
      msg.textContent = err.message || "Errore durante il backup.";
    }
    e.target.disabled = false;
  });

  document.getElementById("btn-gh-restore").addEventListener("click", async (e) => {
    const repo = document.getElementById("input-gh-repo").value;
    const token = document.getElementById("input-gh-token").value;
    const msg = document.getElementById("gh-status-msg");
    if (!confirm("Sostituire i dati locali con il backup presente su GitHub?")) return;
    e.target.disabled = true;
    msg.textContent = "Ripristino da GitHub...";
    try {
      await verifyPrivateRepo(repo, token);
      allData = await restoreFromGitHub(repo, token);
      await loadCatalog();
      render();
      msg.textContent = "Ripristino completato.";
      showToast("Dati ripristinati da GitHub.");
    } catch (err) {
      msg.textContent = err.message || "Errore durante il ripristino.";
    }
    e.target.disabled = false;
  });

  document.getElementById("btn-gh-disconnect").addEventListener("click", () => {
    saveCloudConfig(null);
    document.getElementById("sync-modal").classList.add("hidden");
    render();
    showToast("Backup GitHub disconnesso.");
  });

  // Local Export / Import JSON & CSV
  document.getElementById("btn-export-json").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gymprograms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Backup JSON scaricato.");
  });

  document.getElementById("btn-export-csv").addEventListener("click", () => {
    if (!currentProgram) return;
    const pState = ensureProgramState(allData, currentProgram);
    const blob = new Blob([buildCsv(currentProgram, pState)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentProgram.id}-log.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("CSV esportato.");
  });

  document.getElementById("input-import-json").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        const imported = parsed.data && parsed.data.programs ? parsed.data : parsed;
        if (!imported.programs) throw new Error("invalid");
        allData = {
          programs: imported.programs,
          customPrograms: Array.isArray(imported.customPrograms) ? imported.customPrograms : []
        };
        persist();
        await loadCatalog();
        render();
        document.getElementById("sync-modal").classList.add("hidden");
        showToast("Backup JSON importato.");
      } catch {
        showToast("File backup JSON non valido.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  document.getElementById("input-import-program").addEventListener("change", (e) => {
    const file = e.target.files[0];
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
        document.getElementById("sync-modal").classList.add("hidden");
        openProgram(prog.id);
        showToast(`Scheda "${prog.title}" aggiunta alla libreria.`);
      } catch {
        showToast("JSON scheda non valido (servono id, title, sessions).");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  window.addEventListener("hashchange", () => {
    const m = location.hash.match(/^#\/program\/([^/?#]+)/);
    if (m) openProgram(decodeURIComponent(m[1]));
    else goHome();
  });
}

// ------------------------------------------------------------------ Boot
async function boot() {
  timer = new GymTimer(showToast);
  bindEvents();
  await loadCatalog();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  // Daily silent GitHub backup if configured
  const cfg = loadCloudConfig();
  if (isDailyBackupDue(cfg)) {
    backupToGitHub(cfg.repo, cfg.token, allData).catch(() => {});
  }

  const m = location.hash.match(/^#\/program\/([^/?#]+)/);
  if (m) await openProgram(decodeURIComponent(m[1]));
  else render();
}

boot();
