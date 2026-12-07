// Persistent Gym Timer (Rest + Program-driven EMOM / Intervals + Web Audio Beeps)
import { ICONS } from "./svgs.js";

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
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export class GymTimer {
  constructor(onToast) {
    this.onToast = onToast || (() => {});
    this.restPresets = [45, 60, 75, 90];
    this.intervals = [];
    this.state = {
      mode: "rest",
      running: false,
      remaining: 60,
      initialRest: 60,
      presetIdx: 0,
      currentRound: 1,
      isWorkPhase: true,
      intervalId: null
    };
    this.bindControls();
    this.updateUI();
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
    startBtn.textContent = this.state.running ? "Pausa" : "Avvia";

    if (this.state.mode === "rest") {
      badge.textContent = "RECUPERO";
      badge.className = "timer-badge";
      sub.textContent = "Tocca per preset recupero / EMOM";
    } else {
      const p = this.intervals[this.state.presetIdx];
      if (!p) return;
      const stName = (p.stations && p.stations.length)
        ? p.stations[(this.state.currentRound - 1) % p.stations.length]
        : "Lavoro";
      badge.textContent = this.state.isWorkPhase ? "LAVORO" : "RECUPERO";
      badge.className = "timer-badge " + (this.state.isWorkPhase ? "work" : "rest-phase");
      sub.textContent = `${p.name} · Round ${this.state.currentRound}/${p.rounds} · ${this.state.isWorkPhase ? stName : "Cambio / Recupero"}`;
    }
  }

  tick() {
    if (this.state.remaining > 1) {
      this.state.remaining--;
      if (this.state.remaining <= 3) playBeep(660, 0.08);
      this.updateUI();
      return;
    }

    playBeep(1046, 0.25);

    if (this.state.mode === "rest") {
      this.stop();
      this.state.remaining = 0;
      this.updateUI();
      this.onToast("Recupero terminato.");
      return;
    }

    const p = this.intervals[this.state.presetIdx];
    if (this.state.isWorkPhase && p.rest > 0) {
      this.state.isWorkPhase = false;
      this.state.remaining = p.rest;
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
      this.state.remaining = p.work;
    }
    this.updateUI();
  }

  stop() {
    clearInterval(this.state.intervalId);
    this.state.running = false;
  }

  startRest(seconds = null) {
    this.stop();
    this.state.mode = "rest";
    if (seconds) this.state.initialRest = seconds;
    this.state.remaining = this.state.initialRest;
    playBeep(880, 0.08);
    this.state.running = true;
    this.state.intervalId = setInterval(() => this.tick(), 1000);
    this.updateUI();
  }

  bindControls() {
    const drawer = document.getElementById("timer-drawer");
    const tabRest = document.getElementById("tab-timer-rest");
    const tabEmom = document.getElementById("tab-timer-emom");
    const panelRest = document.getElementById("panel-timer-rest");
    const panelEmom = document.getElementById("panel-timer-emom");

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

    tabRest?.addEventListener("click", () => {
      panelRest.classList.remove("hidden");
      panelEmom.classList.add("hidden");
      tabRest.classList.add("btn-primary");
      tabEmom.classList.remove("btn-primary");
    });

    tabEmom?.addEventListener("click", () => {
      panelEmom.classList.remove("hidden");
      panelRest.classList.add("hidden");
      tabEmom.classList.add("btn-primary");
      tabRest.classList.remove("btn-primary");
    });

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

    document.getElementById("btn-timer-start")?.addEventListener("click", () => {
      if (this.state.running) {
        this.stop();
      } else {
        if (this.state.remaining <= 0) {
          this.state.remaining = this.state.mode === "rest"
            ? this.state.initialRest
            : (this.intervals[this.state.presetIdx]?.work || 60);
        }
        playBeep(880, 0.1);
        this.state.running = true;
        this.state.intervalId = setInterval(() => this.tick(), 1000);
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
