// Persistent Gym Timer — Date.now()-accurate across lock screen + Screen Wake Lock + Web Audio Beeps + Haptics
import { ICONS } from "./svgs.js";
import { t } from "./i18n.js";

export function haptic(pattern = 12) {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch {}
}

let audioCtx = null;
let soundEnabled = true;

function playBeep(freq = 880, duration = 0.14) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {}
}

function formatTime(sec) {
  const s0 = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s0 / 60);
  const s = s0 % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export class GymTimer {
  constructor(onToast) {
    this.onToast = onToast || (() => {});
    this.restPresets = [45, 60, 75, 90];
    this.intervals = [];
    this.wakeLock = null;
    this.state = {
      mode: "rest",
      running: false,
      remaining: 60,
      endAt: 0,
      lastBeepSec: -1,
      initialRest: 60,
      presetIdx: 0,
      currentRound: 1,
      isWorkPhase: true,
      intervalId: null
    };
    this.bindControls();
    this.updateUI();

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && this.state.running) {
        this.acquireWakeLock();
        this.tick();
      }
    });
  }

  async acquireWakeLock() {
    if (!("wakeLock" in navigator) || this.wakeLock) return;
    try {
      this.wakeLock = await navigator.wakeLock.request("screen");
      this.wakeLock.addEventListener("release", () => { this.wakeLock = null; });
    } catch {}
  }

  releaseWakeLock() {
    if (this.wakeLock) {
      try { this.wakeLock.release(); } catch {}
      this.wakeLock = null;
    }
  }

  setProgramPresets(timerCfg) {
    this.restPresets = (timerCfg && timerCfg.restPresets && timerCfg.restPresets.length)
      ? timerCfg.restPresets
      : [45, 60, 75, 90];
    this.intervals = (timerCfg && timerCfg.intervals) ? timerCfg.intervals : [];
    this.renderPresets();
    this.updateUI();
  }

  renderPresets() {
    const restWrap = document.getElementById("timer-rest-presets");
    const intWrap = document.getElementById("timer-int-presets");
    if (restWrap) {
      restWrap.innerHTML = this.restPresets.map(sec => `
        <button type="button" class="preset-btn center" data-rest="${sec}">${sec}"</button>
      `).join("");
    }
    if (intWrap) {
      intWrap.innerHTML = this.intervals.length
        ? this.intervals.map((p, i) => `
          <button type="button" class="preset-btn" data-int-idx="${i}">
            <div style="font-size:12px;font-weight:600">${p.name}</div>
            <div class="mono" style="font-size:11px;color:var(--text-secondary);margin-top:2px">${p.meta || `${p.rounds} round`}</div>
          </button>
        `).join("")
        : `<p class="hint">Nessun preset intervalli per questo programma.</p>`;
    }
  }

  updateUI() {
    const disp = document.getElementById("timer-display");
    const badge = document.getElementById("timer-badge");
    const sub = document.getElementById("timer-substatus");
    const startBtn = document.getElementById("btn-timer-start");
    if (!disp) return;

    disp.textContent = formatTime(this.state.remaining);
    startBtn.textContent = this.state.running ? t("timer_pause") : t("timer_start");

    if (this.state.mode === "rest") {
      badge.textContent = t("timer_badge_rest");
      badge.className = "timer-badge";
      sub.textContent = this.state.running ? t("timer_tap_preset") : t("timer_tap_preset");
    } else {
      const p = this.intervals[this.state.presetIdx];
      if (!p) return;
      const stName = (p.stations && p.stations.length)
        ? p.stations[(this.state.currentRound - 1) % p.stations.length]
        : "Lavoro";
      badge.textContent = this.state.isWorkPhase ? "LAVORO" : "RECUPERO";
      badge.className = "timer-badge " + (this.state.isWorkPhase ? "work" : "rest-phase");
      sub.textContent = `${p.name} · R${this.state.currentRound}/${p.rounds} · ${this.state.isWorkPhase ? stName : "Cambio / Rec"}`;
    }
  }

  _startLoop() {
    this.state.endAt = Date.now() + this.state.remaining * 1000;
    this.state.lastBeepSec = -1;
    this.state.running = true;
    this.acquireWakeLock();
    clearInterval(this.state.intervalId);
    this.state.intervalId = setInterval(() => this.tick(), 250);
  }

  tick() {
    if (!this.state.running) return;
    const now = Date.now();
    const diffMs = this.state.endAt - now;

    if (diffMs > 0) {
      const secs = Math.ceil(diffMs / 1000);
      if (secs !== this.state.remaining) {
        this.state.remaining = secs;
        if (secs <= 3 && secs >= 1 && secs !== this.state.lastBeepSec) {
          this.state.lastBeepSec = secs;
          playBeep(660, 0.08);
        }
        this.updateUI();
      }
      return;
    }

    // Phase ended (handle catch-up if screen was locked across multiple phases)
    playBeep(1046, 0.25);
    try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch {}

    if (this.state.mode === "rest") {
      this.stop();
      this.state.remaining = 0;
      this.updateUI();
      this.onToast(t("timer_rest_done"));
      return;
    }

    const p = this.intervals[this.state.presetIdx];
    let overshootMs = -diffMs;

    while (overshootMs >= 0) {
      if (this.state.isWorkPhase && p.rest > 0) {
        this.state.isWorkPhase = false;
        const durMs = p.rest * 1000;
        if (overshootMs < durMs) {
          this.state.endAt = now + (durMs - overshootMs);
          this.state.remaining = Math.ceil((durMs - overshootMs) / 1000);
          break;
        }
        overshootMs -= durMs;
      } else {
        if (this.state.currentRound >= p.rounds) {
          this.stop();
          this.state.remaining = 0;
          this.updateUI();
          this.onToast(`${p.name} completato.`);
          return;
        }
        this.state.currentRound++;
        this.state.isWorkPhase = true;
        const durMs = p.work * 1000;
        if (overshootMs < durMs) {
          this.state.endAt = now + (durMs - overshootMs);
          this.state.remaining = Math.ceil((durMs - overshootMs) / 1000);
          break;
        }
        overshootMs -= durMs;
      }
    }
    this.state.lastBeepSec = -1;
    this.updateUI();
  }

  stop() {
    clearInterval(this.state.intervalId);
    this.state.running = false;
    this.releaseWakeLock();
  }

  startRest(seconds = null) {
    this.stop();
    this.state.mode = "rest";
    if (seconds && seconds > 0) this.state.initialRest = seconds;
    this.state.remaining = this.state.initialRest;
    playBeep(880, 0.08);
    this._startLoop();
    this.updateUI();
  }

  adjustTime(deltaSec) {
    haptic(10);
    if (this.state.running) {
      const nextEnd = Math.max(Date.now() + 5000, this.state.endAt + deltaSec * 1000);
      this.state.endAt = nextEnd;
      this.state.remaining = Math.max(5, Math.ceil((nextEnd - Date.now()) / 1000));
    } else {
      this.state.remaining = Math.max(5, this.state.remaining + deltaSec);
      if (this.state.mode === "rest") this.state.initialRest = this.state.remaining;
    }
    this.updateUI();
  }

  bindControls() {
    const drawer = document.getElementById("timer-drawer");
    const tabRest = document.getElementById("tab-timer-rest");
    const tabEmom = document.getElementById("tab-timer-emom");
    const tabPlates = document.getElementById("tab-timer-plates");
    const panelRest = document.getElementById("panel-timer-rest");
    const panelEmom = document.getElementById("panel-timer-emom");
    const panelPlates = document.getElementById("panel-timer-plates");

    const showTab = (which) => {
      panelRest?.classList.toggle("hidden", which !== "rest");
      panelEmom?.classList.toggle("hidden", which !== "emom");
      panelPlates?.classList.toggle("hidden", which !== "plates");
      tabRest?.classList.toggle("btn-primary", which === "rest");
      tabEmom?.classList.toggle("btn-primary", which === "emom");
      tabPlates?.classList.toggle("btn-primary", which === "plates");
    };

    document.getElementById("btn-expand-timer")?.addEventListener("click", () => {
      drawer.classList.toggle("hidden");
    });
    document.getElementById("btn-close-timer")?.addEventListener("click", () => {
      drawer.classList.add("hidden");
    });

    const soundBtn = document.getElementById("btn-toggle-sound");
    if (soundBtn) {
      soundBtn.innerHTML = `${ICONS.volumeOn} <span>Audio ON</span>`;
      soundBtn.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        soundBtn.innerHTML = `${soundEnabled ? ICONS.volumeOn : ICONS.volumeOff} <span>Audio ${soundEnabled ? "ON" : "OFF"}</span>`;
      });
    }

    tabRest?.addEventListener("click", () => showTab("rest"));
    tabEmom?.addEventListener("click", () => showTab("emom"));
    tabPlates?.addEventListener("click", () => showTab("plates"));

    // Plate calculator
    const updatePlates = () => {
      const total = parseFloat(document.getElementById("plate-total")?.value);
      const bar = parseFloat(document.getElementById("plate-bar")?.value) || 20;
      const out = document.getElementById("plate-result");
      if (!out) return;
      if (isNaN(total) || total <= 0) {
        out.textContent = "Inserisci il peso totale (kg).";
        return;
      }
      if (total <= bar) {
        out.textContent = `Solo bilanciere (${bar} kg).`;
        return;
      }
      let perSide = Math.round(((total - bar) / 2) * 100) / 100;
      const plates = [25, 20, 15, 10, 5, 2.5, 1.25];
      const used = [];
      for (const p of plates) {
        while (perSide >= p - 0.001) {
          used.push(p);
          perSide = Math.round((perSide - p) * 100) / 100;
        }
      }
      const list = used.length ? used.join(" + ") + " kg" : "–";
      out.textContent = perSide > 0.01
        ? `Per lato: ${list} (resto ${perSide} kg)`
        : `Per lato: ${list}`;
    };
    document.getElementById("plate-total")?.addEventListener("input", updatePlates);
    document.getElementById("plate-bar")?.addEventListener("change", updatePlates);
    updatePlates();

    drawer?.addEventListener("click", (e) => {
      const rBtn = e.target.closest("[data-rest]");
      if (rBtn) {
        this.stop();
        this.state.mode = "rest";
        this.state.initialRest = parseInt(rBtn.dataset.rest, 10);
        this.state.remaining = this.state.initialRest;
        this.updateUI();
        return;
      }
      const iBtn = e.target.closest("[data-int-idx]");
      if (iBtn) {
        const idx = parseInt(iBtn.dataset.intIdx, 10);
        const p = this.intervals[idx];
        if (!p) return;
        this.stop();
        this.state.mode = "interval";
        this.state.presetIdx = idx;
        this.state.currentRound = 1;
        this.state.isWorkPhase = true;
        this.state.remaining = p.work;
        this.updateUI();
      }
    });

    document.getElementById("btn-timer-minus")?.addEventListener("click", () => this.adjustTime(-15));
    document.getElementById("btn-timer-plus")?.addEventListener("click", () => this.adjustTime(15));

    document.getElementById("btn-timer-start")?.addEventListener("click", () => {
      if (this.state.running) {
        this.state.remaining = Math.max(0, Math.ceil((this.state.endAt - Date.now()) / 1000));
        this.stop();
      } else {
        if (this.state.remaining <= 0) {
          this.state.remaining = this.state.mode === "rest"
            ? this.state.initialRest
            : (this.intervals[this.state.presetIdx]?.work || 60);
        }
        playBeep(880, 0.1);
        this._startLoop();
      }
      this.updateUI();
    });

    document.getElementById("btn-timer-reset")?.addEventListener("click", () => {
      this.stop();
      if (this.state.mode === "rest") {
        this.state.remaining = this.state.initialRest;
      } else {
        this.state.currentRound = 1;
        this.state.isWorkPhase = true;
        this.state.remaining = this.intervals[this.state.presetIdx]?.work || 60;
      }
      this.updateUI();
    });
  }
}
