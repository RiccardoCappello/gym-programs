// Local persistence (localStorage per program) + JSON/CSV Export/Import + GitHub Private Repo Backup

const STORAGE_KEY = "gym_programs_state_v1";
const CLOUD_KEY = "gym_programs_cloud_v1";
const GH_API = "https://api.github.com";
const GH_FILE = "gymprograms.backup.json";

export function loadAllData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { activeProgramId: null, settings: { autoTimer: true, autoCollapse: true }, programs: {}, customPrograms: [], history: [] };
    const parsed = JSON.parse(raw);
    return {
      activeProgramId: parsed.activeProgramId || null,
      settings: { autoTimer: true, autoCollapse: true, ...(parsed.settings || {}) },
      programs: parsed.programs || {},
      customPrograms: Array.isArray(parsed.customPrograms) ? parsed.customPrograms : [],
      history: Array.isArray(parsed.history) ? parsed.history : []
    };
  } catch {
    return { activeProgramId: null, settings: { autoTimer: true, autoCollapse: true }, programs: {}, customPrograms: [], history: [] };
  }
}

export function parseRestSeconds(targetStr, fallbackSec = 60) {
  if (!targetStr) return fallbackSec;
  const s = String(targetStr).toLowerCase();
  // Match after "rec" / "repos" / "rest" if present, otherwise scan whole string
  const recPart = s.match(/(?:rec\.?|repos|rest)\s*[:\-]?\s*([^·|]+)/i)?.[1] || "";
  if (!recPart) return fallbackSec;
  if (/\b0\s*s|\bnessun|\baucun/.test(recPart)) return 0;

  // e.g. 1'30 or 1m30
  const mSec = recPart.match(/(\d+)\s*['m]\s*(\d{1,2})/);
  if (mSec) return parseInt(mSec[1], 10) * 60 + parseInt(mSec[2], 10);

  // e.g. 2-3' or 2-3 min or 2' or 3 min
  const mMin = recPart.match(/(\d+(?:[.,]\d+)?)\s*(?:[-–]\s*(\d+(?:[.,]\d+)?))?\s*(?:'(?!\d)|min)/);
  if (mMin) {
    const a = parseFloat(mMin[1].replace(",", "."));
    const b = mMin[2] ? parseFloat(mMin[2].replace(",", ".")) : a;
    return Math.round(((a + b) / 2) * 60);
  }

  // e.g. 60-90s or 90" or 75s
  const mS = recPart.match(/(\d+)\s*(?:[-–]\s*(\d+))?\s*(?:s|sec|")/);
  if (mS) {
    const a = parseInt(mS[1], 10);
    const b = mS[2] ? parseInt(mS[2], 10) : a;
    return Math.round((a + b) / 2);
  }

  return fallbackSec;
}

export function saveAllData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function effectiveWeeks(program, pState) {
  return (pState && pState.cycleWeeks) ? pState.cycleWeeks : (program.weeks || 12);
}

export function getPhaseForWeek(program, weekNum, totalWeeks = null) {
  const phases = program.phases || [];
  if (!phases.length) {
    return { id: 1, name: `Settimana ${weekNum}`, rir: "2", rest: "60\"", mode: "base" };
  }
  const origWeeks = program.weeks || 12;
  const effWeeks = totalWeeks || origWeeks;
  if (effWeeks === origWeeks) {
    const exact = phases.find(p => (p.weeks || []).includes(weekNum));
    if (exact) return exact;
  }
  // Scale phase proportionally to custom cycle duration
  const idx = Math.min(phases.length - 1, Math.floor(((weekNum - 1) / Math.max(1, effWeeks)) * phases.length));
  return phases[idx];
}

export function createEmptyWeek(program, weekNum, totalWeeks = null) {
  const phase = getPhaseForWeek(program, weekNum, totalWeeks);
  const defaultMode = phase.mode || "base";
  const wk = { sessions: {}, steps: ["", "", "", "", "", "", ""] };

  (program.sessions || []).forEach(sess => {
    if (sess.type === "strength") {
      const exercises = {};
      (sess.blocks || []).forEach(b => {
        (b.exercises || []).forEach(ex => {
          exercises[ex.id] = {
            mode: defaultMode,
            note: "",
            sets: Array.from({ length: ex.sets || 3 }, () => ({ kg: "", reps: "", rir: "", done: false }))
          };
        });
      });
      wk.sessions[sess.id] = {
        completed: false,
        reset: (sess.reset || []).map(() => false),
        exercises,
        metabolic: { mode: defaultMode, done: false, notes: "" },
        finisher: { mode: defaultMode, done: false },
        cooldown: (sess.cooldown || []).map(() => false)
      };
    } else {
      wk.sessions[sess.id] = {
        completed: false,
        mode: defaultMode,
        notes: ""
      };
    }
  });
  return wk;
}

export function ensureProgramState(allData, program) {
  if (!allData.programs[program.id]) {
    allData.programs[program.id] = {
      currentWeek: 1,
      cycleWeeks: program.weeks || 12,
      startedAt: new Date().toISOString().slice(0, 10),
      activeTab: program.sessions[0]?.id || "",
      selectedChartEx: firstExerciseId(program),
      weeks: {}
    };
  }
  const ps = allData.programs[program.id];
  if (!ps.cycleWeeks) ps.cycleWeeks = program.weeks || 12;
  if (ps.currentWeek > ps.cycleWeeks) ps.currentWeek = ps.cycleWeeks;
  if (ps.currentWeek < 1) ps.currentWeek = 1;
  if (!ps.weeks) ps.weeks = {};
  for (let w = 1; w <= ps.cycleWeeks; w++) {
    if (!ps.weeks[w]) {
      ps.weeks[w] = createEmptyWeek(program, w, ps.cycleWeeks);
    } else {
      const tpl = createEmptyWeek(program, w, ps.cycleWeeks);
      ps.weeks[w].sessions = ps.weeks[w].sessions || {};
      for (const [sid, sObj] of Object.entries(tpl.sessions)) {
        if (!ps.weeks[w].sessions[sid]) ps.weeks[w].sessions[sid] = sObj;
      }
      if (!Array.isArray(ps.weeks[w].steps) || ps.weeks[w].steps.length !== 7) {
        ps.weeks[w].steps = ["", "", "", "", "", "", ""];
      }
    }
  }
  return ps;
}

export function archiveCurrentCycle(allData, program) {
  const pState = allData.programs[program.id];
  if (!pState) return null;
  const pr = calcProgramProgress(program, pState);
  const nWeeks = effectiveWeeks(program, pState);
  let totalTonnage = 0;
  for (let w = 1; w <= nWeeks; w++) {
    if (pState.weeks[w]) totalTonnage += calcWeekTonnage(program, pState.weeks[w]);
  }
  if (pr.completed === 0 && totalTonnage === 0) return null;
  const entry = {
    id: `${program.id}-${Date.now()}`,
    programId: program.id,
    programTitle: program.title,
    weeks: nWeeks,
    startedAt: pState.startedAt || new Date().toISOString().slice(0, 10),
    finishedAt: new Date().toISOString().slice(0, 10),
    completedSessions: pr.completed,
    totalSessions: pr.total,
    adherencePct: pr.pct,
    totalTonnage,
    prs: calcExercisePRs(program, pState).slice(0, 8)
  };
  allData.history = Array.isArray(allData.history) ? allData.history : [];
  allData.history.unshift(entry);
  return entry;
}

export function startProgramCycle(allData, program, weeks, resetLogs = false) {
  const n = Math.max(1, Math.min(24, parseInt(weeks, 10) || program.weeks || 12));
  if (resetLogs && allData.programs[program.id]) {
    archiveCurrentCycle(allData, program);
  }
  if (resetLogs || !allData.programs[program.id]) {
    allData.programs[program.id] = {
      currentWeek: 1,
      cycleWeeks: n,
      startedAt: new Date().toISOString().slice(0, 10),
      activeTab: program.sessions[0]?.id || "",
      selectedChartEx: firstExerciseId(program),
      weeks: {}
    };
  } else {
    const ps = allData.programs[program.id];
    ps.cycleWeeks = n;
    if (!ps.startedAt) ps.startedAt = new Date().toISOString().slice(0, 10);
    if (ps.currentWeek > n) ps.currentWeek = n;
  }
  allData.activeProgramId = program.id;
  return ensureProgramState(allData, program);
}

export function firstExerciseId(program) {
  for (const s of program.sessions || []) {
    if (s.type === "strength") {
      for (const b of s.blocks || []) {
        if (b.exercises && b.exercises.length) return b.exercises[0].id;
      }
    }
  }
  return "";
}

export function allExercisesFlat(program) {
  const out = [];
  for (const s of program.sessions || []) {
    if (s.type === "strength") {
      for (const b of s.blocks || []) {
        for (const e of b.exercises || []) {
          out.push({ ...e, sessionId: s.id });
        }
      }
    }
  }
  return out;
}

export function calcSessionTonnage(wk, sessId) {
  let total = 0;
  const exMap = wk.sessions?.[sessId]?.exercises || {};
  for (const ex of Object.values(exMap)) {
    for (const s of ex.sets || []) {
      const kg = parseFloat(s.kg);
      const reps = parseFloat(s.reps);
      if (!isNaN(kg) && !isNaN(reps) && kg > 0 && reps > 0) {
        total += kg * reps;
      }
    }
  }
  return Math.round(total);
}

export function calcWeekTonnage(program, wk) {
  return (program.sessions || [])
    .filter(s => s.type === "strength")
    .reduce((sum, s) => sum + calcSessionTonnage(wk, s.id), 0);
}

export function calcWeekAvgSteps(wk) {
  const vals = (wk.steps || []).map(v => parseInt(v, 10)).filter(v => !isNaN(v) && v > 0);
  if (!vals.length) return 0;
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

export function calcProgramProgress(program, pState) {
  const nWeeks = effectiveWeeks(program, pState);
  const totalSessions = nWeeks * (program.sessions || []).length;
  let completed = 0;
  if (pState && pState.weeks) {
    for (let w = 1; w <= nWeeks; w++) {
      const wk = pState.weeks[w];
      if (!wk || !wk.sessions) continue;
      for (const s of program.sessions || []) {
        if (wk.sessions[s.id]?.completed) completed++;
      }
    }
  }
  return {
    completed,
    total: totalSessions,
    weeks: nWeeks,
    pct: totalSessions ? Math.round((completed / totalSessions) * 100) : 0
  };
}

export function parseTargetReps(targetStr) {
  const s = String(targetStr || "");
  // Match patterns like "4 × 8–10", "3 x 10", "4×4-5"
  const m = s.match(/[×x]\s*(\d+)(?:\s*[–\-]\s*(\d+))?/i);
  if (!m) return null;
  const min = parseInt(m[1], 10);
  const max = m[2] ? parseInt(m[2], 10) : min;
  if (!min || isNaN(min)) return null;
  return { min, max: Math.max(min, max) };
}

export function computeLoadSuggestion(exState, targetStr) {
  if (!exState || !exState.sets) return null;
  const filled = exState.sets
    .map(s => ({ kg: parseFloat(s.kg), reps: parseFloat(s.reps), done: !!s.done }))
    .filter(s => !isNaN(s.kg) && s.kg > 0 && !isNaN(s.reps) && s.reps > 0);
  if (!filled.length) return null;

  const feel = exState.feel || ""; // "easy" | "ok" | "hard"
  const allDone = exState.sets.length > 0 && exState.sets.every(s => s.done);
  // Show suggestion once user rates feel OR completes all sets of the exercise
  if (!feel && !allDone) return null;

  const topKg = Math.max(...filled.map(s => s.kg));
  const step = topKg >= 20 ? 2.5 : (topKg >= 10 ? 2 : 1);
  const round1 = (v) => Math.round(v * 10) / 10;
  const minRepsDone = Math.min(...filled.map(s => s.reps));
  const avgReps = filled.reduce((a, b) => a + b.reps, 0) / filled.length;
  const tgt = parseTargetReps(targetStr);

  if (feel === "hard" || (tgt && allDone && avgReps < tgt.min - 1)) {
    return { dir: "down", topKg, nextKg: Math.max(1, round1(topKg - step)) };
  }
  if (feel === "easy" && (!tgt || avgReps >= tgt.min)) {
    return { dir: "up", topKg, nextKg: round1(topKg + step) };
  }
  if (tgt && allDone && minRepsDone >= tgt.max && feel !== "hard") {
    return { dir: "up", topKg, nextKg: round1(topKg + step) };
  }
  return { dir: "keep", topKg, nextKg: topKg };
}

export function getPrevWeekRef(pState, weekNum, sessId, exId, targetStr = "") {
  if (weekNum <= 1) return null;
  const prev = pState.weeks[weekNum - 1]?.sessions?.[sessId]?.exercises?.[exId];
  if (!prev) return null;
  const valid = (prev.sets || []).filter(s => s.kg !== "" && !isNaN(parseFloat(s.kg)));
  if (!valid.length) return null;
  const maxKg = Math.max(...valid.map(s => parseFloat(s.kg)));
  const first = valid[0];
  const baseRef = `S${weekNum - 1}: ${maxKg} kg${first.reps ? ` × ${first.reps}` : ""}`;
  const sug = computeLoadSuggestion(prev, targetStr);
  if (sug && sug.dir === "up") return `${baseRef} → ↑ ${sug.nextKg} kg`;
  return baseRef;
}

export function copyExerciseFromPrevWeek(pState, weekNum, sessId, exId) {
  if (weekNum <= 1) return false;
  const prev = pState.weeks[weekNum - 1]?.sessions?.[sessId]?.exercises?.[exId];
  const cur = pState.weeks[weekNum]?.sessions?.[sessId]?.exercises?.[exId];
  if (!prev || !cur) return false;
  let copied = false;
  if (prev.note && !cur.note) {
    cur.note = prev.note;
    copied = true;
  }
  (cur.sets || []).forEach((s, i) => {
    const ps = prev.sets[i] || prev.sets[prev.sets.length - 1];
    if (ps && (ps.kg !== "" || ps.reps !== "")) {
      s.kg = ps.kg;
      s.reps = ps.reps;
      s.rir = ps.rir;
      copied = true;
    }
  });
  return copied;
}

export function hasPrevWeekSessionData(pState, weekNum, sessId) {
  if (weekNum <= 1) return false;
  const exMap = pState.weeks[weekNum - 1]?.sessions?.[sessId]?.exercises || {};
  return Object.values(exMap).some(ex =>
    (ex.sets || []).some(s => s.kg !== "" || s.reps !== "")
  );
}

export function copySessionFromPrevWeek(pState, weekNum, sessId) {
  if (weekNum <= 1) return false;
  const curMap = pState.weeks[weekNum]?.sessions?.[sessId]?.exercises || {};
  let any = false;
  for (const exId of Object.keys(curMap)) {
    if (copyExerciseFromPrevWeek(pState, weekNum, sessId, exId)) any = true;
  }
  return any;
}

export function calcE1RM(kg, reps) {
  const k = parseFloat(kg);
  const r = parseFloat(reps);
  if (isNaN(k) || k <= 0) return null;
  if (isNaN(r) || r <= 1) return Math.round(k * 10) / 10;
  if (r > 15) return null;
  return Math.round(k * (1 + r / 30) * 10) / 10;
}

export function calcExercisePRs(program, pState) {
  const nWeeks = effectiveWeeks(program, pState);
  const out = [];
  for (const ex of allExercisesFlat(program)) {
    let bestKg = 0;
    let bestReps = "";
    let bestWeek = 0;
    let bestE1rm = 0;
    for (let w = 1; w <= nWeeks; w++) {
      const sets = pState.weeks[w]?.sessions?.[ex.sessionId]?.exercises?.[ex.id]?.sets || [];
      for (const s of sets) {
        const kg = parseFloat(s.kg);
        if (!isNaN(kg) && kg > bestKg) {
          bestKg = kg;
          bestReps = s.reps || "";
          bestWeek = w;
        }
        const e1 = calcE1RM(s.kg, s.reps);
        if (e1 && e1 > bestE1rm) bestE1rm = e1;
      }
    }
    if (bestKg > 0) {
      out.push({ id: ex.id, name: ex.base.name, kg: bestKg, reps: bestReps, e1rm: bestE1rm || bestKg, week: bestWeek });
    }
  }
  return out;
}

// ------------------------------------------------------------------ Export CSV
export function buildCsv(program, pState) {
  const nWeeks = effectiveWeeks(program, pState);
  const rows = [["Programma", "Settimana", "Seduta", "Esercizio", "Modalita", "Serie", "Carico_kg", "Ripetizioni", "RIR", "Completata"]];
  for (let w = 1; w <= nWeeks; w++) {
    const wk = pState.weeks[w];
    if (!wk) continue;
    for (const sess of program.sessions || []) {
      if (sess.type !== "strength") continue;
      const exMap = wk.sessions[sess.id]?.exercises || {};
      for (const [exId, exObj] of Object.entries(exMap)) {
        (exObj.sets || []).forEach((s, idx) => {
          if (s.kg || s.reps || s.done) {
            rows.push([program.id, w, sess.id, exId, exObj.mode, idx + 1, s.kg, s.reps, s.rir, s.done ? "SI" : "NO"]);
          }
        });
      }
    }
  }
  return rows.map(r => r.join(",")).join("\n");
}

// ------------------------------------------------------ GitHub Private Backup
export function loadCloudConfig() {
  try {
    return JSON.parse(localStorage.getItem(CLOUD_KEY) || "null");
  } catch {
    return null;
  }
}

export function saveCloudConfig(cfg) {
  if (!cfg) localStorage.removeItem(CLOUD_KEY);
  else localStorage.setItem(CLOUD_KEY, JSON.stringify(cfg));
}

async function ghReq(method, path, token, body = null) {
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28"
  };
  if (body) headers["Content-Type"] = "application/json";
  const res = await fetch(`${GH_API}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const json = res.status !== 204 ? await res.json().catch(() => null) : null;
  return { status: res.status, json };
}

function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

function fromBase64Utf8(b64) {
  const bin = atob(b64.replace(/\n/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export async function verifyPrivateRepo(repo, token) {
  if (!/^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/.test(repo.trim())) {
    throw new Error("Usa il formato owner/repo (es. tuo-nome/gym-backup).");
  }
  const { status, json } = await ghReq("GET", `/repos/${repo.trim()}`, token.trim());
  if (status === 401 || status === 403) throw new Error("Token GitHub rifiutato (controlla i permessi Contents: Read & Write).");
  if (status === 404) throw new Error("Repository non trovata o non accessibile con questo token.");
  if (status >= 300 || !json) throw new Error(`Errore GitHub (${status}).`);
  if (!json.private) throw new Error("La repository è pubblica: usa una repository PRIVATA per il backup.");
  return true;
}

export async function backupToGitHub(repo, token, allData) {
  const cleanRepo = repo.trim();
  const cleanToken = token.trim();
  const existing = await ghReq("GET", `/repos/${cleanRepo}/contents/${GH_FILE}`, cleanToken);
  const sha = existing.status === 200 && existing.json ? existing.json.sha : undefined;
  const payload = JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), data: allData }, null, 2);
  const body = {
    message: `GymPrograms backup ${new Date().toISOString().slice(0, 16)}`,
    content: toBase64Utf8(payload),
    ...(sha ? { sha } : {})
  };
  const put = await ghReq("PUT", `/repos/${cleanRepo}/contents/${GH_FILE}`, cleanToken, body);
  if (put.status >= 300) throw new Error(`Salvataggio fallito (HTTP ${put.status}).`);
  const now = new Date().toISOString();
  saveCloudConfig({ repo: cleanRepo, token: cleanToken, lastBackup: now });
  return now;
}

export async function restoreFromGitHub(repo, token) {
  const cleanRepo = repo.trim();
  const cleanToken = token.trim();
  const res = await ghReq("GET", `/repos/${cleanRepo}/contents/${GH_FILE}`, cleanToken);
  if (res.status === 404) throw new Error("Nessun backup trovato in questa repository.");
  if (res.status >= 300 || !res.json?.content) throw new Error(`Impossibile leggere il backup (HTTP ${res.status}).`);
  const parsed = JSON.parse(fromBase64Utf8(res.json.content));
  if (!parsed || !parsed.data || !parsed.data.programs) throw new Error("Formato backup non valido.");
  saveAllData(parsed.data);
  saveCloudConfig({ repo: cleanRepo, token: cleanToken, lastBackup: parsed.updatedAt || new Date().toISOString() });
  return parsed.data;
}

export function isDailyBackupDue(cfg) {
  if (!cfg || !cfg.repo || !cfg.token) return false;
  if (!cfg.lastBackup) return true;
  return (Date.now() - new Date(cfg.lastBackup).getTime()) > 20 * 60 * 60 * 1000;
}
