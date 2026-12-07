// Technical Anatomical Exercise SVGs + Monochrome UI Icons (stroke-width 1.5)

const SVG_DEFS = `<defs><marker id="arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9 z" fill="#EF4444"/></marker></defs>`;

function wrapSvg(inner) {
  return `<svg viewBox="0 0 100 100" class="ex-svg" xmlns="http://www.w3.org/2000/svg">${SVG_DEFS}<rect width="100" height="100" rx="6" fill="#0B0B0D"/><line x1="8" y1="86" x2="92" y2="86" stroke="#24242C" stroke-width="2" stroke-linecap="round"/>${inner}</svg>`;
}

// Reusable equipment & body primitives for consistent, faithful proportions
const H = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#F3F4F6"/>`;
const T = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#F3F4F6" stroke-width="5.5" stroke-linecap="round"/>`;
const L = (pts) => `<polyline points="${pts}" fill="none" stroke="#F3F4F6" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const FL = (pts) => `<polyline points="${pts}" fill="none" stroke="#6B7280" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const A = (pts) => `<polyline points="${pts}" fill="none" stroke="#F3F4F6" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>`;
const FA = (pts) => `<polyline points="${pts}" fill="none" stroke="#6B7280" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
const ARR = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#EF4444" stroke-width="2.4" stroke-linecap="round" marker-end="url(#arr)"/>`;
const KB = (x, y) => `<path d="M${x - 3.5},${y - 4} A3.5,3.5 0 0,1 ${x + 3.5},${y - 4}" fill="none" stroke="#9CA3AF" stroke-width="2"/><circle cx="${x}" cy="${y + 2}" r="5.5" fill="#9CA3AF"/>`;
const DB = (x, y) => `<rect x="${x - 6}" y="${y - 3}" width="3.5" height="6" rx="1" fill="#9CA3AF"/><line x1="${x - 2.5}" y1="${y}" x2="${x + 2.5}" y2="${y}" stroke="#D1D5DB" stroke-width="2.2"/><rect x="${x + 2.5}" y="${y - 3}" width="3.5" height="6" rx="1" fill="#9CA3AF"/>`;
const PLATE = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1C1C22" stroke="#9CA3AF" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="2" fill="#9CA3AF"/>`;
const BOX = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#1C1C22" stroke="#6B7280" stroke-width="2"/>`;
const BENCH = (x, y, w) => `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="#6B7280" stroke-width="4" stroke-linecap="round"/><line x1="${x + 5}" y1="${y}" x2="${x + 5}" y2="85" stroke="#6B7280" stroke-width="2.8"/><line x1="${x + w - 5}" y1="${y}" x2="${x + w - 5}" y2="85" stroke="#6B7280" stroke-width="2.8"/>`;
const CABLE = (x) => `<line x1="${x}" y1="10" x2="${x}" y2="86" stroke="#4B5563" stroke-width="3.5" stroke-linecap="round"/>`;
const TXT = (x, y, s, col = "#EF4444", sz = 10) => `<text x="${x}" y="${y}" fill="${col}" font-size="${sz}" font-family="monospace" font-weight="bold">${s}</text>`;

export const SVG_LIB = {
  // ---- Mobility / Reset ----
  // World's Greatest Stretch: deep lunge, one hand planted, other arm rotating up to sky
  wgs: wrapSvg(
    FL("16,84 36,78 46,64") + L("46,64 66,64 66,84") + T(46, 64, 62, 46) + H(69, 41) +
    FA("60,48 56,84") + A("62,46 66,18") +
    `<path d="M74,34 A14,14 0 0,0 68,16" fill="none" stroke="#EF4444" stroke-width="2.3" marker-end="url(#arr)"/>`
  ),
  // Glute Bridge: supine, knees bent, hips lifted straight from shoulders to knees
  glute_bridge: wrapSvg(
    H(17, 79) + T(24, 82, 54, 56) + FL("54,56 70,56 74,84") + L("54,56 72,56 78,84") +
    A("26,82 48,84") + ARR(52, 78, 52, 62)
  ),
  // Dead Bug: supine, opposite arm & leg extended hovering, other pair at 90°
  dead_bug: wrapSvg(
    H(20, 79) + T(28, 81, 58, 81) +
    FA("30,81 12,72") + FL("58,81 84,72") +
    A("30,81 30,52") + L("58,81 58,56 74,56") +
    ARR(74, 66, 88, 66) + ARR(20, 66, 10, 66)
  ),
  // Wall Angels / Slides: back against wall, arms in W/Y sliding vertically
  wall_angels: wrapSvg(
    `<line x1="24" y1="12" x2="24" y2="86" stroke="#6B7280" stroke-width="3"/>` +
    H(33, 22) + T(31, 29, 31, 56) + L("31,56 42,68 40,84") +
    A("31,35 44,34 46,18") + ARR(58, 42, 58, 18)
  ),
  // Cat-Cow: quadruped spine flexing & extending
  cat_cow: wrapSvg(
    L("22,84 32,84 32,58") + `<path d="M32,58 Q50,42 68,58" fill="none" stroke="#F3F4F6" stroke-width="5" stroke-linecap="round"/>` +
    A("68,58 68,84") + H(77, 60) +
    `<line x1="50" y1="42" x2="50" y2="24" stroke="#EF4444" stroke-width="2.3" marker-end="url(#arr)" marker-start="url(#arr)"/>`
  ),
  // Half-kneeling hip flexor / lunge mobility
  lunge_mob: wrapSvg(
    FL("18,84 36,84 42,60") + L("42,60 64,60 66,84") + T(42, 60, 44, 34) + H(45, 24) +
    A("44,38 56,50") + ARR(62, 50, 80, 50)
  ),
  // Scapular Push-Up: high plank with red vertical scapular glide arrow
  scap_pushup: wrapSvg(
    L("16,84 44,68 70,52") + T(44, 68, 70, 52) + A("70,52 72,84") + H(79, 46) +
    `<line x1="66" y1="40" x2="66" y2="22" stroke="#EF4444" stroke-width="2.3" marker-end="url(#arr)" marker-start="url(#arr)"/>`
  ),
  // Bird Dog: quadruped extending opposite arm & leg horizontally
  bird_dog: wrapSvg(
    L("36,84 44,84 44,58") + T(44, 58, 66, 58) + A("66,58 66,84") + H(74, 52) +
    `<line x1="44" y1="58" x2="14" y2="56" stroke="#EF4444" stroke-width="4" stroke-linecap="round"/>` +
    `<line x1="66" y1="58" x2="90" y2="54" stroke="#EF4444" stroke-width="3.6" stroke-linecap="round"/>`
  ),

  // ---- Squat / Lower Bilateral ----
  // Goblet Squat to Box: seated back toward box, KB held tight at chest
  goblet_base: wrapSvg(
    BOX(14, 64, 22, 22) + FL("46,62 60,64 56,84") + L("42,62 62,62 58,84") +
    T(42, 62, 52, 36) + H(55, 26) + A("52,38 58,48 64,43") + KB(68, 42) + ARR(40, 42, 40, 58)
  ),
  // Goblet Squat 1¼: deep squat with 1¼ pulse arrow
  goblet_upg: wrapSvg(
    FL("44,64 58,66 54,84") + L("40,64 60,64 56,84") + T(40, 64, 50, 38) + H(53, 28) +
    A("50,40 56,50 62,45") + KB(66, 44) +
    `<path d="M22,44 L22,68 L28,56 L28,72" fill="none" stroke="#EF4444" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#arr)"/>` +
    TXT(13, 36, "1¼")
  ),

  // ---- Pressing ----
  // Flat Bench Press: supine on bench, barbell pressed vertically
  bench_press: wrapSvg(
    BENCH(16, 68, 68) + H(24, 58) + T(30, 62, 60, 62) + L("60,62 74,64 76,84") +
    A("38,60 38,30") + `<line x1="22" y1="28" x2="54" y2="28" stroke="#D1D5DB" stroke-width="3" stroke-linecap="round"/>` +
    PLATE(24, 28, 6) + PLATE(52, 28, 6) + ARR(62, 50, 62, 26)
  ),
  // Incline DB Press: 30-45° incline bench, dumbbells pressed up
  incline_press: wrapSvg(
    `<polyline points="18,48 48,70 72,70" fill="none" stroke="#6B7280" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<line x1="28" y1="56" x2="26" y2="85" stroke="#6B7280" stroke-width="2.8"/><line x1="66" y1="70" x2="66" y2="85" stroke="#6B7280" stroke-width="2.8"/>` +
    H(24, 37) + T(30, 45, 50, 64) + L("50,64 70,64 74,84") + A("35,48 39,20") + DB(39, 17) + ARR(52, 40, 52, 18)
  ),
  // Incline Press with 2" Pause at bottom
  incline_press_pause: wrapSvg(
    `<polyline points="18,48 48,70 72,70" fill="none" stroke="#6B7280" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<line x1="28" y1="56" x2="26" y2="85" stroke="#6B7280" stroke-width="2.8"/><line x1="66" y1="70" x2="66" y2="85" stroke="#6B7280" stroke-width="2.8"/>` +
    H(24, 37) + T(30, 45, 50, 64) + L("50,64 70,64 74,84") + A("35,48 48,46 46,34") + DB(46, 31) + TXT(57, 35, '2"')
  ),
  // Half-Kneeling Overhead / Landmine Press: one knee down, pressing overhead
  ohp_kneel: wrapSvg(
    FL("22,84 40,84 44,62") + L("44,62 64,62 64,84") + T(44, 62, 44, 38) + H(45, 28) +
    A("44,40 48,16") + DB(48, 13) + ARR(62, 38, 62, 16)
  ),
  // Standing 1-Arm Overhead Press (KB/DB)
  ohp_stand_1arm: wrapSvg(
    FL("48,54 42,84") + L("48,54 54,84") + T(48, 54, 48, 29) + H(48, 20) +
    FA("46,34 38,48") + A("50,32 54,11") + KB(56, 10) + ARR(68, 36, 68, 14)
  ),
  // Elevated Push-Up: hands on box, straight body line
  pushup_elev: wrapSvg(
    BOX(66, 56, 22, 30) + L("16,84 42,66 64,48") + T(42, 66, 64, 48) + A("64,48 70,56") + H(72, 40) +
    ARR(50, 40, 50, 56)
  ),
  // Floor Push-Up: horizontal plank on floor, chest lowering
  pushup_floor: wrapSvg(
    L("14,84 44,72 70,62") + T(44, 72, 70, 62) + A("70,62 72,84") + H(79, 57) + ARR(54, 48, 54, 64)
  ),

  // ---- Hinge / Posterior Chain ----
  // RDL / Trap Bar Deadlift: hip hinge, flat back, weights sliding along shins
  rdl_base: wrapSvg(
    FL("44,84 46,64 34,48") + L("48,84 50,64 34,48") + T(34, 48, 64, 38) + H(73, 34) +
    A("60,40 58,68") + DB(58, 71) + ARR(28, 48, 14, 48)
  ),
  // Kickstand / Single-Leg RDL: rear toe tapped back, hinge on front leg
  rdl_kickstand: wrapSvg(
    FL("26,84 34,66 34,48") + L("48,84 50,64 34,48") + T(34, 48, 64, 38) + H(73, 34) +
    A("60,40 58,68") + DB(58, 71) + `<circle cx="26" cy="84" r="3.5" fill="#EF4444"/>` + ARR(28, 48, 14, 48)
  ),
  // Barbell Hip Thrust: upper back on bench, barbell across hips, driving up
  hip_thrust: wrapSvg(
    BOX(10, 56, 22, 30) + H(27, 46) + T(32, 56, 56, 56) + FL("56,56 72,56 74,84") + L("56,56 76,56 78,84") +
    PLATE(55, 52, 6.5) + ARR(55, 78, 55, 62)
  ),
  // Nordic Hamstring Curl: kneeling on pad, ankles anchored, leaning forward slowly
  nordic: wrapSvg(
    BOX(12, 78, 28, 8) + `<rect x="12" y="70" width="8" height="8" rx="1" fill="#6B7280"/>` +
    L("16,78 38,80 54,58") + T(54, 58, 68, 36) + H(73, 28) + A("64,42 74,50") +
    `<path d="M56,28 A26,26 0 0,1 80,52" fill="none" stroke="#EF4444" stroke-width="2.3" marker-end="url(#arr)"/>`
  ),

  // ---- Unilateral Lower ----
  // Reverse Lunge: stepping backward, front knee over ankle, holding DBs
  lunge_rev: wrapSvg(
    FL("22,84 34,76 42,54") + L("42,54 64,56 64,84") + T(42, 54, 46, 30) + H(47, 20) +
    A("46,35 45,56") + DB(45, 59) + ARR(34, 42, 18, 42)
  ),
  // Bulgarian Split Squat: rear foot clearly elevated on bench behind, front knee tracking
  bulgarian: wrapSvg(
    BOX(10, 62, 20, 24) + FL("22,62 36,68 46,52") + L("46,52 68,56 68,84") +
    T(46, 52, 50, 28) + H(51, 18) + A("50,34 49,54") + DB(49, 57) + ARR(78, 42, 78, 64)
  ),
  // Heavy Step-Up on Box: front foot planted on box, driving straight up
  step_up: wrapSvg(
    BOX(52, 58, 32, 28) + FL("44,50 36,68 34,84") + L("44,50 64,48 66,58") +
    T(44, 50, 46, 26) + H(47, 16) + A("46,32 45,52") + DB(45, 55) + ARR(76, 48, 76, 24)
  ),
  // Standing Calf Raise (Bilateral): balls of feet on step, heels rising
  calf_stand_base: wrapSvg(
    BOX(34, 76, 28, 10) + FL("46,50 47,66 49,75") + L("50,50 51,66 53,75") +
    T(48, 50, 48, 25) + H(48, 16) + A("48,30 48,52") + DB(48, 55) + ARR(70, 68, 70, 46)
  ),
  // Single-Leg Standing Calf Raise: one foot on step, other knee bent
  calf_stand_upg: wrapSvg(
    BOX(34, 76, 28, 10) + FL("48,50 36,60 30,54") + L("48,50 50,66 52,75") +
    T(48, 50, 48, 25) + H(48, 16) + A("48,30 54,50") + DB(54, 53) + ARR(70, 68, 70, 46) + TXT(64, 38, "1G")
  ),
  // Seated Bent-Knee Calf Raise (Soleus): seated on bench, weight on knee, heel lifting
  calf_seat_base: wrapSvg(
    BENCH(18, 62, 28) + BOX(56, 78, 16, 8) + H(32, 24) + T(31, 30, 31, 58) +
    L("31,58 58,58 62,77") + A("31,38 54,50") + PLATE(56, 51, 6.5) + ARR(76, 74, 76, 54)
  ),
  // Single-Leg Seated Calf Raise (Heavy Soleus)
  calf_seat_upg: wrapSvg(
    BENCH(18, 62, 28) + BOX(56, 78, 16, 8) + H(32, 24) + T(31, 30, 31, 58) +
    L("31,58 58,58 62,77") + A("31,38 54,50") + PLATE(56, 51, 6.5) + ARR(76, 74, 76, 54) + TXT(68, 44, "1G")
  ),
  // Wall Tibialis Raise: back against wall, heels forward, toes lifting up
  tibialis: wrapSvg(
    `<line x1="22" y1="14" x2="22" y2="86" stroke="#6B7280" stroke-width="3"/>` +
    H(31, 22) + T(29, 28, 33, 54) + L("33,54 52,70 64,84 74,76") + ARR(76, 84, 76, 66)
  ),

  // ---- Pulling & Arms ----
  // 1-Arm DB Row on Bench: one hand/knee on bench, pulling DB to hip
  row_1arm: wrapSvg(
    BENCH(24, 62, 54) + FL("22,84 34,46") + L("34,46 42,60 32,62") + T(34, 46, 64, 44) +
    H(73, 40) + FA("64,44 66,60") + A("58,44 48,36 52,54") + DB(52, 57) + ARR(40, 56, 40, 34)
  ),
  // Lat Pulldown: seated, overhead cable bar pulled down to chest
  lat_pulldown: wrapSvg(
    CABLE(78) + `<line x1="40" y1="12" x2="78" y2="12" stroke="#6B7280" stroke-width="3"/>` +
    BENCH(26, 68, 28) + `<line x1="46" y1="12" x2="46" y2="36" stroke="#EF4444" stroke-width="2.2"/>` +
    H(39, 28) + T(38, 34, 38, 64) + L("38,64 58,64 60,84") + A("38,38 30,48 46,36") + ARR(58, 22, 58, 42)
  ),
  // Pull-Up: hanging from overhead bar, pulling chin over bar
  pullup: wrapSvg(
    `<line x1="16" y1="16" x2="84" y2="16" stroke="#6B7280" stroke-width="4" stroke-linecap="round"/>` +
    H(50, 28) + T(50, 34, 50, 60) + A("34,16 36,36 50,38 64,36 66,16") +
    FL("50,60 46,82") + L("50,60 54,82") + ARR(76, 54, 76, 28)
  ),
  // TRX Row: leaning back holding angled suspension straps, pulling chest to handles
  trx_row: wrapSvg(
    `<line x1="80" y1="10" x2="54" y2="44" stroke="#EF4444" stroke-width="2.4"/>` +
    L("18,84 44,66 64,52") + T(44, 66, 64, 52) + H(72, 46) + A("62,53 50,50 54,44") + ARR(44, 38, 60, 28)
  ),
  // TRX Leg Curl: supine, heels suspended in TRX straps, hips lifted
  trx_curl: wrapSvg(
    `<line x1="80" y1="10" x2="72" y2="62" stroke="#EF4444" stroke-width="2.4"/>` +
    H(18, 79) + T(26, 80, 52, 62) + L("52,62 72,62") + ARR(72, 52, 54, 52)
  ),
  // Lateral Raise: standing front view, arms raised horizontally to sides with DBs
  lat_raise: wrapSvg(
    H(50, 20) + T(50, 26, 50, 54) + FL("47,54 42,84") + L("53,54 58,84") +
    A("20,34 36,32 50,32 64,32 80,34") + DB(16, 34) + DB(84, 34) +
    `<path d="M22,52 A22,22 0 0,1 18,40" fill="none" stroke="#EF4444" stroke-width="2.2" marker-end="url(#arr)"/>` +
    `<path d="M78,52 A22,22 0 0,0 82,40" fill="none" stroke="#EF4444" stroke-width="2.2" marker-end="url(#arr)"/>`
  ),
  // Bicep Curl: standing side view, elbow pinned, curling DB up
  curl: wrapSvg(
    H(44, 20) + T(44, 26, 44, 54) + L("44,54 44,84") + A("44,32 44,50 62,40") + DB(64, 38) +
    `<path d="M68,56 A16,16 0 0,0 72,42" fill="none" stroke="#EF4444" stroke-width="2.3" marker-end="url(#arr)"/>`
  ),
  // Tricep Pushdown: facing cable tower, elbow pinned, pressing rope down
  pushdown: wrapSvg(
    CABLE(78) + `<line x1="76" y1="14" x2="58" y2="58" stroke="#EF4444" stroke-width="2.2"/>` +
    H(38, 20) + T(38, 26, 38, 54) + L("38,54 38,84") + A("38,34 40,48 58,58") + ARR(58, 62, 58, 78)
  ),
  // Face Pull: standing facing high cable, pulling rope toward forehead with external rotation
  face_pull: wrapSvg(
    CABLE(78) + `<line x1="76" y1="28" x2="44" y2="28" stroke="#EF4444" stroke-width="2.2"/>` +
    H(34, 22) + T(34, 28, 36, 54) + L("36,54 38,84") + A("34,34 24,28 44,28") + ARR(58, 19, 40, 19)
  ),

  // ---- Core ----
  // Forearm Plank: elbows under shoulders, rigid straight body
  plank: wrapSvg(
    L("16,84 44,70 70,58") + T(44, 70, 70, 58) + A("70,58 68,84 82,84") + H(79, 54) +
    `<line x1="34" y1="64" x2="58" y2="52" stroke="#EF4444" stroke-width="2.3" stroke-dasharray="4,3"/>`
  ),
  // Pallof Press: side-on to cable, pressing handle straight out from chest
  pallof: wrapSvg(
    CABLE(18) + `<line x1="18" y1="42" x2="68" y2="42" stroke="#EF4444" stroke-width="2.2"/>` +
    H(50, 22) + T(50, 28, 50, 54) + FL("47,54 42,84") + L("53,54 58,84") +
    A("50,36 68,42") + ARR(66, 32, 84, 32)
  ),
  // Cable Crunch: kneeling facing high cable, curling ribs to pelvis
  cable_crunch: wrapSvg(
    CABLE(78) + `<line x1="76" y1="14" x2="56" y2="46" stroke="#EF4444" stroke-width="2.2"/>` +
    L("20,84 36,84 34,58") + `<path d="M34,58 Q46,44 56,52" fill="none" stroke="#F3F4F6" stroke-width="5" stroke-linecap="round"/>` +
    H(60, 58) + ARR(48, 62, 48, 78)
  ),
  // Ab Wheel / Fitball Rollout: kneeling, extending wheel forward
  rollout: wrapSvg(
    L("16,84 32,84 36,64") + T(36, 64, 64, 52) + H(71, 46) + A("64,52 76,76") +
    `<circle cx="76" cy="79" r="6" fill="#1C1C22" stroke="#9CA3AF" stroke-width="2.5"/>` + ARR(68, 64, 86, 64)
  ),
  // Copenhagen Adductor Plank: side plank with top leg on bench, bottom leg hovering
  copenhagen: wrapSvg(
    BOX(66, 60, 22, 26) + H(20, 50) + T(26, 56, 54, 58) + L("54,58 78,60") +
    FL("54,58 64,70") + A("28,56 26,84 36,84") + ARR(46, 76, 46, 62)
  ),
  // Bear Plank: hands & toes, knees hovering 2 cm off floor
  bear_plank: wrapSvg(
    L("20,84 30,72 42,56") + T(42, 56, 68, 56) + A("68,56 68,84") + H(77, 52) +
    `<line x1="28" y1="76" x2="28" y2="83" stroke="#EF4444" stroke-width="2" stroke-dasharray="2,2"/>`
  ),
  // Mountain Climber: high plank driving knee toward chest
  mountain_climber: wrapSvg(
    L("16,84 44,66 70,50") + T(44, 66, 70, 50) + A("70,50 72,84") + H(79, 44) +
    `<polyline points="44,66 60,70 52,80" fill="none" stroke="#EF4444" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
  ),

  // ---- Kettlebell & Plyometrics ----
  // Kettlebell Swing: crisp hip snap, KB floating to chest height with curved arc
  kb_swing: wrapSvg(
    FL("34,84 38,62 38,48") + L("40,84 42,62 38,48") + T(38, 48, 42, 28) + H(44, 18) +
    A("42,34 68,38") + KB(75, 38) +
    `<path d="M54,68 A26,26 0 0,0 74,48" fill="none" stroke="#EF4444" stroke-width="2.4" marker-end="url(#arr)"/>`
  ),
  // KB Complex (ABC / Clean-Press-Squat): athlete in Double KB Rack position
  kb_complex: wrapSvg(
    FL("44,54 38,84") + L("52,54 58,84") + T(48, 54, 48, 28) + H(48, 18) +
    A("44,32 36,44 40,36") + A("52,32 60,44 56,36") + KB(36, 38) + KB(60, 38) + ARR(74, 46, 74, 22)
  ),
  // Turkish Get-Up: half-up on posted hand & bent knee, KB locked overhead vertically
  tgu: wrapSvg(
    FL("18,84 36,74 52,72") + L("52,72 64,66 70,84") + T(36, 74, 48, 54) + H(40, 48) +
    FA("48,54 32,84") + A("48,54 50,18") + KB(50, 14) + ARR(64, 42, 64, 18)
  ),
  // Farmer / Suitcase Carry: upright stride holding heavy KB at side
  carry: wrapSvg(
    FL("48,52 36,84") + L("48,52 58,84") + T(48, 52, 48, 25) + H(48, 16) +
    A("48,30 46,54") + KB(46, 59) + ARR(64, 34, 84, 34)
  ),
  // Plyo Jump / Pogo Hops: airborne with springy ankles and vertical arrow
  plyo_jump: wrapSvg(
    H(48, 18) + T(48, 24, 46, 46) + FL("46,46 38,58 34,70") + L("46,46 58,56 54,68") +
    A("48,28 36,36") + A("48,28 60,34") + ARR(72, 74, 72, 38)
  ),

  // ---- Cardio / Conditioning ----
  rower: wrapSvg(
    `<line x1="14" y1="78" x2="86" y2="78" stroke="#6B7280" stroke-width="3.5" stroke-linecap="round"/>` +
    `<circle cx="80" cy="68" r="8" fill="#1C1C22" stroke="#6B7280" stroke-width="2.8"/>` +
    L("66,74 50,64 38,68") + T(38, 68, 28, 44) + H(26, 34) + A("32,50 60,54") +
    `<line x1="60" y1="54" x2="76" y2="64" stroke="#EF4444" stroke-width="2"/>` + ARR(50, 38, 30, 38)
  ),
  skierg: wrapSvg(
    CABLE(78) + `<line x1="76" y1="16" x2="52" y2="56" stroke="#EF4444" stroke-width="2.2"/>` +
    L("36,84 42,66 32,48") + T(32, 48, 50, 34) + H(56, 24) + A("50,34 52,56") + ARR(62, 34, 56, 56)
  ),
  run_walk: wrapSvg(
    `<line x1="14" y1="84" x2="84" y2="74" stroke="#6B7280" stroke-width="4" stroke-linecap="round"/>` +
    `<line x1="78" y1="74" x2="82" y2="42" stroke="#6B7280" stroke-width="3"/>` +
    H(48, 20) + T(46, 26, 42, 48) + FL("42,48 28,62 24,74") + L("42,48 56,60 52,74") + ARR(58, 32, 74, 28)
  ),
  stairs: wrapSvg(
    `<polyline points="18,86 34,86 34,74 50,74 50,62 66,62 66,50 82,50" fill="none" stroke="#6B7280" stroke-width="3.2" stroke-linejoin="round"/>` +
    H(46, 18) + T(46, 24, 46, 46) + FL("46,46 40,60 40,72") + L("46,46 58,48 58,60") + ARR(60, 36, 74, 24)
  ),
  cardio_z2: wrapSvg(
    `<path d="M16,64 Q34,58 50,61 T84,59" fill="none" stroke="#22C55E" stroke-width="3.5" stroke-linecap="round"/>` +
    TXT(20, 34, "ZONA 2", "#F3F4F6", 13) + TXT(20, 48, "115-130 BPM", "#9CA3AF", 9)
  ),
  cardio_int: wrapSvg(
    `<polyline points="14,72 26,72 30,36 42,36 46,72 58,72 62,36 74,36 78,72 86,72" fill="none" stroke="#EF4444" stroke-width="3.2" stroke-linejoin="round"/>` +
    TXT(16, 24, "INTERVALLI", "#F3F4F6", 11)
  ),

  // ---- Cooldown / Stretching ----
  stretch_hip: wrapSvg(
    FL("18,84 36,84 42,60") + L("42,60 64,62 66,84") + T(42, 60, 42, 34) + H(42, 24) + ARR(48, 52, 64, 52)
  ),
  stretch_pec: wrapSvg(
    `<line x1="72" y1="12" x2="72" y2="86" stroke="#6B7280" stroke-width="4"/>` +
    H(44, 22) + T(44, 28, 44, 56) + L("44,56 42,84") + A("44,34 64,34 70,22") + ARR(36, 42, 20, 42)
  ),
  stretch_fig4: wrapSvg(
    H(18, 79) + T(26, 81, 56, 81) + L("56,81 56,54 76,54") +
    `<line x1="56" y1="64" x2="42" y2="52" stroke="#EF4444" stroke-width="3.6" stroke-linecap="round"/>`
  ),
  breath_9090: wrapSvg(
    `<line x1="82" y1="22" x2="82" y2="86" stroke="#6B7280" stroke-width="3.5"/>` +
    H(20, 79) + T(28, 81, 56, 81) + L("56,81 56,56 80,56") + TXT(16, 42, '4" IN / 8" OUT', "#EF4444", 9.5)
  ),

  // Generic fallback
  default: wrapSvg(
    `<line x1="22" y1="50" x2="78" y2="50" stroke="#F3F4F6" stroke-width="4" stroke-linecap="round"/>` +
    `<rect x="14" y="38" width="8" height="24" rx="2" fill="#EF4444"/><rect x="78" y="38" width="8" height="24" rx="2" fill="#EF4444"/>` +
    `<rect x="24" y="42" width="5" height="16" rx="1" fill="#9CA3AF"/><rect x="71" y="42" width="5" height="16" rx="1" fill="#9CA3AF"/>`
  )
};

export function getExerciseSvg(key) {
  return SVG_LIB[key] || SVG_LIB.default;
}

// Monochrome UI icons (Lucide-style, stroke-width 1.5)
export const ICONS = {
  back: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>`,
  cloud: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
  share: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
  check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  close: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  expand: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
  chevronRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
  volumeOn: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`,
  volumeOff: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
  upload: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  download: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  dumbbell: `<svg viewBox="0 0 24 24"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>`,
  library: `<svg viewBox="0 0 24 24"><rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
  progress: `<svg viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>`,
  settings: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>`,
  copy: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  chevLeft: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
  info: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`
};
