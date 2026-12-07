// Carlo Martello — Movement-Pattern Plan Generator ("Forgia")
// Curated bilingual (IT/FR) exercise library + smart split/level/superset/advanced-technique engine

export const EXERCISE_LIB = [
  // ---- SQUAT / QUAD ----
  { id: "back_squat", pattern: "squat", equip: ["gym"], svg: "goblet_base",
    it: { name: "Back Squat bilanciere", cues: ["Petto alto, scendi controllato al parallelo e spingi forte dai piedi."] },
    fr: { name: "Back Squat barre", cues: ["Poitrine haute, descends au parallèle en contrôle et pousse fort dans le sol."] } },
  { id: "front_squat", pattern: "squat", equip: ["gym", "kb"], svg: "goblet_base",
    it: { name: "Front Squat (bilanciere o 2 KB)", cues: ["Gomiti alti, busto verticale, core contratto per tutta l'alzata."] },
    fr: { name: "Front Squat (barre ou 2 KB)", cues: ["Coudes hauts, buste droit, gainage solide sur tout le mouvement."] } },
  { id: "goblet_squat", pattern: "squat", equip: ["gym", "home", "kb"], svg: "goblet_base",
    it: { name: "Goblet Squat (KB / manubrio)", cues: ["Peso stretto al petto, gomiti bassi, scendi fluido tra le ginocchia."] },
    fr: { name: "Goblet Squat (KB / haltère)", cues: ["Poids collé à la poitrine, coudes bas, descends fluide entre les genoux."] },
    adv: { it: "Goblet Squat 1¼ (risali di ¼ in buca)", fr: "Goblet Squat 1¼ (remontée d'un quart en bas)" } },
  { id: "leg_press", pattern: "squat", equip: ["gym"], svg: "goblet_base",
    it: { name: "Leg Press 45°", cues: ["Piedi stabili, controlla la discesa senza staccare il bacino dallo schienale."] },
    fr: { name: "Presse à cuisses 45°", cues: ["Pieds stables, contrôle la descente sans décoller le bassin."] },
    adv: { it: "Ultima serie: Drop Set −25%", fr: "Dernière série : Drop Set −25%" } },
  { id: "bulgarian", pattern: "squat", equip: ["gym", "home", "kb", "bw"], svg: "bulgarian",
    it: { name: "Affondi Bulgari", cues: ["Piede dietro su panca, scendi in verticale tenendo il ginocchio in linea."] },
    fr: { name: "Fentes Bulgares", cues: ["Pied arrière sur banc, descends à la verticale, genou dans l'axe."] } },
  { id: "step_up", pattern: "squat", equip: ["gym", "home", "kb", "bw"], svg: "step_up",
    it: { name: "Step-Up su Box", cues: ["Spingi solo dalla gamba sul box senza darti slancio col piede a terra."] },
    fr: { name: "Step-Up sur Box", cues: ["Pousse uniquement avec la jambe sur le box sans élan du pied au sol."] } },
  { id: "rev_lunge", pattern: "squat", equip: ["gym", "home", "kb", "bw"], svg: "lunge_rev",
    it: { name: "Affondi indietro", cues: ["Passo indietro controllato, spingi forte dal tallone della gamba davanti."] },
    fr: { name: "Fentes arrière", cues: ["Pas arrière maîtrisé, pousse fort par le talon avant."] } },
  { id: "trx_sl_squat", pattern: "squat", equip: ["home", "bw"], svg: "step_up",
    it: { name: "Squat monopodalico (TRX / assistito)", cues: ["Scendi controllato su una gamba usando le braccia solo per equilibrio."] },
    fr: { name: "Squat 1 jambe (TRX / assisté)", cues: ["Descends en contrôle sur une jambe, aide minimale des bras."] } },

  // ---- HINGE / POSTERIOR CHAIN ----
  { id: "trap_deadlift", pattern: "hinge", equip: ["gym"], svg: "rdl_base",
    it: { name: "Trap Bar / Stacco da terra", cues: ["Schiena neutra, spingi il pavimento via coi piedi, chiudi coi glutei."] },
    fr: { name: "Trap Bar / Soulevé de terre", cues: ["Dos neutre, pousse le sol avec les jambes, verrouille avec les fessiers."] } },
  { id: "rdl", pattern: "hinge", equip: ["gym", "home", "kb"], svg: "rdl_base",
    it: { name: "Stacco Rumeno (RDL)", cues: ["Spingi il bacino indietro con ginocchia morbide, pesi radenti alle cosce."] },
    fr: { name: "Soulevé de terre roumain (RDL)", cues: ["Hanches en arrière, genoux souples, poids collés aux cuisses."] },
    adv: { it: "Pausa 2\" al ginocchio in discesa", fr: "Pause 2\" au genou à la descente" } },
  { id: "sl_rdl", pattern: "hinge", equip: ["gym", "home", "kb", "bw"], svg: "rdl_kickstand",
    it: { name: "RDL Monopodalico / Kickstand", cues: ["Bacino perfettamente in bolla, carica l'80% del peso sulla gamba davanti."] },
    fr: { name: "RDL Unilatéral / Kickstand", cues: ["Bassin à niveau, 80% du poids sur la jambe avant."] } },
  { id: "hip_thrust", pattern: "hinge", equip: ["gym", "home", "kb", "bw"], svg: "hip_thrust",
    it: { name: "Hip Thrust (bilanciere / KB)", cues: ["Scapole sulla panca, pausa 1\" in massima estensione glutei."] },
    fr: { name: "Hip Thrust (barre / KB)", cues: ["Omoplates sur le banc, pause 1\" en contraction maximale des fessiers."] },
    adv: { it: "Hip Thrust 1¼ (pulsazione in alto)", fr: "Hip Thrust 1¼ (pulsation en haut)" } },
  { id: "kb_swing", pattern: "hinge", equip: ["gym", "home", "kb"], svg: "kb_swing",
    it: { name: "Kettlebell Swing", cues: ["Snap esplosivo d'anca, braccia rilassate come corde, schiena neutra."] },
    fr: { name: "Kettlebell Swing", cues: ["Impulsion explosive des hanches, bras relâchés, dos neutre."] } },
  { id: "nordic", pattern: "hinge", equip: ["gym", "home", "bw"], svg: "nordic",
    it: { name: "Nordic Hamstring Curl", cues: ["Frena la discesa in 4\" più lentamente possibile, risali aiutandoti con le mani."] },
    fr: { name: "Nordic Hamstring Curl", cues: ["Freine la descente sur 4\", remonte en t'aidant des mains."] } },
  { id: "trx_curl", pattern: "hinge", equip: ["home", "bw"], svg: "trx_curl",
    it: { name: "TRX / Fitball Leg Curl", cues: ["Tieni il bacino alto per tutta la serie, rallenta la distensione."] },
    fr: { name: "TRX / Fitball Leg Curl", cues: ["Garde les hanches hautes sur toute la série, freine l'extension."] } },
  { id: "pull_through", pattern: "hinge", equip: ["gym"], svg: "rdl_base",
    it: { name: "Pull-Through al cavo basso", cues: ["Cerniera d'anca pura, zero tensione su collo e spalle."] },
    fr: { name: "Pull-Through poulie basse", cues: ["Charnière de hanche pure, zéro tension sur le cou et les épaules."] } },
  { id: "leg_curl_mach", pattern: "hinge", equip: ["gym"], svg: "trx_curl",
    it: { name: "Leg Curl sdraiato", cues: ["Bacino incollato alla panca, pausa 1\" in contrazione, discesa lenta 3\"."] },
    fr: { name: "Leg Curl allongé", cues: ["Bassin collé au banc, pause 1\" en haut, descente lente 3\"."] },
    adv: { it: "Ultima serie: Drop Set −25%", fr: "Dernière série : Drop Set −25%" } },
  { id: "leg_ext", pattern: "squat", equip: ["gym"], svg: "calf_seat_base",
    it: { name: "Leg Extension", cues: ["Estensione completa con 1\" di fermo in alto, discesa controllata."] },
    fr: { name: "Leg Extension", cues: ["Extension complète avec 1\" de pause en haut, descente maîtrisée."] },
    adv: { it: "Stripping finale (2 scarichi)", fr: "Stripping final (2 décharges)" } },

  // ---- PUSH HORIZONTAL ----
  { id: "bench_press", pattern: "push_h", equip: ["gym"], svg: "bench_press",
    it: { name: "Panca Piana bilanciere", cues: ["Scapole addotte e depresse, gomiti a ~45°, spinta stabile dai piedi."] },
    fr: { name: "Développé Couché barre", cues: ["Omoplates serrées et basses, coudes à ~45°, appuis solides."] } },
  { id: "incline_db", pattern: "push_h", equip: ["gym", "home"], svg: "incline_press",
    it: { name: "Spinte Manubri panca 30°", cues: ["Discesa controllata in 3\", petto aperto, zero rimbalzo in basso."] },
    fr: { name: "Développé Incliné haltères 30°", cues: ["Descente contrôlée en 3\", poitrine ouverte, zéro rebond."] },
    adv: { it: "Pausa 2\" al petto + Drop Set finale", fr: "Pause 2\" en bas + Drop Set final" } },
  { id: "pushup_floor", pattern: "push_h", equip: ["gym", "home", "kb", "bw"], svg: "pushup_floor",
    it: { name: "Push-Up (terra o zavorrati)", cues: ["Corpo rigido come un plank, gomiti a 45°, sfiora il petto a terra."] },
    fr: { name: "Pompes (sol ou lestées)", cues: ["Corps gainé en planche, coudes à 45°, effleure le sol."] },
    adv: { it: "Rest-Pause finale (15\" pausa + max rep)", fr: "Rest-Pause final (15\" repos + max reps)" } },
  { id: "pushup_elev", pattern: "push_h", equip: ["home", "kb", "bw"], svg: "pushup_elev",
    it: { name: "Push-Up su rialzo / Dip panca", cues: ["Spalle lontane dalle orecchie, discesa lenta e spinta pulita."] },
    fr: { name: "Pompes surélevées", cues: ["Épaules loin des oreilles, descente lente et poussée propre."] } },
  { id: "cable_fly", pattern: "push_h", equip: ["gym"], svg: "incline_press",
    it: { name: "Croci ai cavi / Pec Deck", cues: ["Allungamento controllato e chiusura completa senza chiudere le spalle."] },
    fr: { name: "Écartés poulie / Pec Deck", cues: ["Étirement maîtrisé et fermeture complète sans enrouler les épaules."] },
    adv: { it: "Stripping ultima serie (2 scarichi)", fr: "Stripping dernière série (2 décharges)" } },

  // ---- PUSH VERTICAL ----
  { id: "ohp_stand", pattern: "push_v", equip: ["gym", "home", "kb"], svg: "ohp_stand_1arm",
    it: { name: "Military / Overhead Press", cues: ["Glutei e addome contratti, spingi sopra la testa senza inarcare la lombare."] },
    fr: { name: "Développé Militaire / Épaules", cues: ["Fessiers et abdos serrés, pousse au-dessus de la tête sans cambrer."] } },
  { id: "ohp_kneel", pattern: "push_v", equip: ["gym", "home", "kb"], svg: "ohp_kneel",
    it: { name: "Lento avanti in mezzo inginocchio", cues: ["Un ginocchio a terra blocca il bacino: spinta verticale pulitissima."] },
    fr: { name: "Développé à demi-genou", cues: ["Un genou au sol verrouille le bassin : poussée verticale ultra-propre."] } },
  { id: "landmine_press", pattern: "push_v", equip: ["gym"], svg: "ohp_kneel",
    it: { name: "Landmine Press", cues: ["Traiettoria obliqua amica delle spalle: spingi allungando il braccio senza alzare il trapezio."] },
    fr: { name: "Landmine Press", cues: ["Trajectoire oblique douce pour les épaules : pousse sans hausser le trapèze."] } },
  { id: "pike_pushup", pattern: "push_v", equip: ["bw", "home"], svg: "pushup_elev",
    it: { name: "Pike Push-Up (spinta verticale)", cues: ["Bacino alto a V rovesciata, porta la testa avanti tra le mani e spingi."] },
    fr: { name: "Pike Push-Up (poussée verticale)", cues: ["Bassin haut en V inversé, descends la tête devant les mains et pousse."] } },

  // ---- PULL VERTICAL ----
  { id: "pullup", pattern: "pull_v", equip: ["gym", "home", "bw"], svg: "pullup",
    it: { name: "Trazioni (Pull-Up / Chin-Up)", cues: ["Deprimi le scapole, porta il petto verso la sbarra, discesa controllata."] },
    fr: { name: "Tractions (Pull-Up / Chin-Up)", cues: ["Abaisse les omoplates, poitrine vers la barre, descente maîtrisée."] } },
  { id: "lat_pulldown", pattern: "pull_v", equip: ["gym"], svg: "lat_pulldown",
    it: { name: "Lat Machine presa neutra / larga", cues: ["Tira i gomiti verso i fianchi, evita di dondolare indietro col busto."] },
    fr: { name: "Tirage vertical prise neutre / large", cues: ["Tire les coudes vers les hanches sans te balancer en arrière."] },
    adv: { it: "Ultima serie: Drop Set −25%", fr: "Dernière série : Drop Set −25%" } },

  // ---- PULL HORIZONTAL ----
  { id: "row_1arm", pattern: "pull_h", equip: ["gym", "home", "kb"], svg: "row_1arm",
    it: { name: "Rematore 1 braccio (manubrio / KB)", cues: ["Tira verso l'anca tenendo il busto fermo, pausa 1\" in chiusura."] },
    fr: { name: "Rowing 1 bras (haltère / KB)", cues: ["Tire vers la hanche buste fixe, pause 1\" en haut."] },
    adv: { it: "Pausa 2\" in chiusura dorsale", fr: "Pause 2\" en contraction maximale" } },
  { id: "chest_row", pattern: "pull_h", equip: ["gym", "home"], svg: "row_1arm",
    it: { name: "Rematore petto su panca inclinata", cues: ["Appoggio toracico: zero compensi lombari, massima chiusura scapolare."] },
    fr: { name: "Rowing poitrine sur banc incliné", cues: ["Appui thoracique : zéro compensation lombaire, forte contraction dorsale."] },
    adv: { it: "Ultima serie: Rest-Pause 15\"", fr: "Dernière série : Rest-Pause 15\"" } },
  { id: "trx_row", pattern: "pull_h", equip: ["home", "bw"], svg: "trx_row",
    it: { name: "TRX Row / Inverted Row", cues: ["Corpo rigido in linea retta, porta il petto alle maniglie."] },
    fr: { name: "Rowing TRX / Tirage inversé", cues: ["Corps gainé en ligne droite, amène la poitrine aux poignées."] } },
  { id: "face_pull", pattern: "pull_h", equip: ["gym", "home"], svg: "face_pull",
    it: { name: "Face Pull (cavo / elastico)", cues: ["Tira verso la fronte con extrarotazione, spalle lontane dalle orecchie."] },
    fr: { name: "Face Pull (poulie / élastique)", cues: ["Tire vers le front en rotation externe, épaules basses."] } },

  // ---- ACCESSORIES (DELTS / ARMS / CALVES) ----
  { id: "lat_raise", pattern: "delts", equip: ["gym", "home", "kb"], svg: "lat_raise",
    it: { name: "Alzate Laterali (manubri / cavi)", cues: ["Gomiti morbidi, sali fino all'altezza delle spalle senza slanci."] },
    fr: { name: "Élévations Latérales (haltères / poulie)", cues: ["Coudes souples, monte à hauteur d'épaules sans élan."] },
    adv: { it: "Stripping finale (3 pesi a scalare)", fr: "Stripping final (3 charges dégressives)" } },
  { id: "rear_delt", pattern: "delts", equip: ["gym", "home"], svg: "face_pull",
    it: { name: "Alzate Posteriori / Reverse Pec Deck", cues: ["Spalle basse, apri portando i gomiti indietro senza chiudere il trapezio."] },
    fr: { name: "Oiseau / Reverse Pec Deck", cues: ["Épaules basses, ouvre les bras sans hausser les trapèzes."] },
    adv: { it: "Rest-Pause finale 15\"", fr: "Rest-Pause final 15\"" } },
  { id: "bicep_curl", pattern: "arms", equip: ["gym", "home", "kb"], svg: "curl",
    it: { name: "Curl Bicipiti (manubri / martello)", cues: ["Gomiti fermi ai fianchi, controlla bene la discesa in 2–3\"."] },
    fr: { name: "Curl Biceps (haltères / marteau)", cues: ["Coudes fixes aux flancs, contrôle la descente sur 2–3\"."] },
    adv: { it: "Ultima serie: Drop Set −30%", fr: "Dernière série : Drop Set −30%" } },
  { id: "incline_curl", pattern: "arms", equip: ["gym", "home"], svg: "curl",
    it: { name: "Curl Inclinato manubri (panca 45°)", cues: ["Braccia dietro al busto per massimo allungamento del bicipite."] },
    fr: { name: "Curl Incliné haltères (banc 45°)", cues: ["Bras derrière le buste pour un étirement maximal du biceps."] } },
  { id: "tricep_push", pattern: "arms", equip: ["gym", "home"], svg: "pushdown",
    it: { name: "Pushdown Tricipiti / French Press", cues: ["Gomiti bloccati, estensione completa con 1\" di contrazione in chiusura."] },
    fr: { name: "Extensions Triceps (poulie / haltères)", cues: ["Coudes verrouillés, extension complète avec 1\" de contraction."] },
    adv: { it: "Ultima serie: Drop Set −30%", fr: "Dernière série : Drop Set −30%" } },
  { id: "oh_tricep", pattern: "arms", equip: ["gym", "home"], svg: "pushdown",
    it: { name: "Overhead Triceps Extension (cavo / manubrio)", cues: ["Massimo allungamento del capo lungo del tricipite, gomiti stretti."] },
    fr: { name: "Extensions Triceps au-dessus de la tête", cues: ["Étirement maximal du chef long du triceps, coudes serrés."] },
    adv: { it: "Ultima serie: Drop Set −25%", fr: "Dernière série : Drop Set −25%" } },
  { id: "calf_stand", pattern: "calves", equip: ["gym", "home", "kb", "bw"], svg: "calf_stand_upg",
    it: { name: "Calf Raise in piedi (gastrocnemio)", cues: ["Ginocchio teso su rialzo, discesa lenta 3\" e fermo 1\" in punta."] },
    fr: { name: "Mollets debout (gastrocnémien)", cues: ["Genou tendu sur marche, descente lente 3\" et pause 1\" en haut."] } },
  { id: "calf_seat", pattern: "calves", equip: ["gym", "home", "kb"], svg: "calf_seat_base",
    it: { name: "Calf Raise seduto (soleo)", cues: ["Ginocchia a 90°, carico pesante e discesa lenta per proteggere l'Achilleo."] },
    fr: { name: "Mollets assis (soléaire)", cues: ["Genoux à 90°, charge lourde et descente lente pour le tendon d'Achille."] } },

  // ---- CORE & CARRY ----
  { id: "pallof", pattern: "core", equip: ["gym", "home"], svg: "pallof",
    it: { name: "Pallof Press (anti-rotazione)", cues: ["Spingi avanti in linea con lo sterno, pausa 2\", zero rotazione."] },
    fr: { name: "Pallof Press (anti-rotation)", cues: ["Pousse devant le sternum, pause 2\", aucune rotation."] } },
  { id: "ab_wheel", pattern: "core", equip: ["gym", "home", "bw"], svg: "rollout",
    it: { name: "Ab Wheel / Roll-Out", cues: ["Glutei contratti e bacino in retroversione: fermati prima che ceda la lombare."] },
    fr: { name: "Ab Wheel / Roll-Out", cues: ["Fessiers serrés, rétroversion du bassin : stop avant de creuser."] } },
  { id: "copenhagen", pattern: "core", equip: ["gym", "home", "bw"], svg: "copenhagen",
    it: { name: "Copenhagen Adductor Plank", cues: ["Ginocchio o caviglia su panca, bacino alto e perfettamente allineato."] },
    fr: { name: "Planche Copenhagen (adducteurs)", cues: ["Genou ou cheville sur banc, bassin haut et parfaitement aligné."] } },
  { id: "dead_bug", pattern: "core", equip: ["gym", "home", "kb", "bw"], svg: "dead_bug",
    it: { name: "Dead Bug (controllo lombare)", cues: ["Lombare incollata a terra, espira lentamente estendendo braccio e gamba opposti."] },
    fr: { name: "Dead Bug (contrôle lombaire)", cues: ["Lombaires collées au sol, expire lentement en allongeant bras et jambe."] } },
  { id: "plank", pattern: "core", equip: ["gym", "home", "kb", "bw"], svg: "plank",
    it: { name: "Plank / Body Saw", cues: ["Corpo rigido, glutei e addome attivi, respiro calmo."] },
    fr: { name: "Planche / Body Saw", cues: ["Corps gainé, fessiers et abdos actifs, souffle fluide."] } },
  { id: "carry", pattern: "carry", equip: ["gym", "home", "kb"], svg: "carry",
    it: { name: "Suitcase / Farmer Carry", cues: ["Postura alta, spalle basse, cammina lento resistendo all'inclinazione."] },
    fr: { name: "Suitcase / Farmer Carry", cues: ["Posture haute, épaules basses, marche lente sans pencher."] } },
  { id: "tgu", pattern: "carry", equip: ["home", "kb", "gym"], svg: "tgu",
    it: { name: "Turkish Get-Up (1 KB)", cues: ["Occhi sempre sul KB, transizioni nette e lente senza slanci."] },
    fr: { name: "Turkish Get-Up (1 KB)", cues: ["Yeux fixés sur le KB, transitions nettes et lentes sans élan."] } }
];

const WARMUPS = {
  lower: {
    it: [
      { text: "World's Greatest Stretch · 4/lato", svg: "wgs", cues: ["Affondo lungo e apertura toracica verso l'alto."] },
      { text: "Ponte glutei · 12 (tenuta 2\")", svg: "glute_bridge", cues: ["Attiva i glutei senza inarcare la lombare."] },
      { text: "Mobilità caviglie / Pogo leggeri · 2 × 12", svg: "plyo_jump", cues: ["Risveglio elastico di caviglie e polpacci."] }
    ],
    fr: [
      { text: "World's Greatest Stretch · 4/côté", svg: "wgs", cues: ["Fente longue et ouverture thoracique vers le ciel."] },
      { text: "Pont fessier · 12 (pause 2\")", svg: "glute_bridge", cues: ["Active les fessiers sans cambrer les lombaires."] },
      { text: "Mobilité chevilles / Pogos légers · 2 × 12", svg: "plyo_jump", cues: ["Réveil élastique des chevilles et mollets."] }
    ]
  },
  upper: {
    it: [
      { text: "Cat-Cow / mobilità toracica · 8 lente", svg: "cat_cow", cues: ["Mobilizza il dorso una vertebra alla volta."] },
      { text: "Wall Angels · 12", svg: "wall_angels", cues: ["Schiena al muro, spalle basse, zero arco lombare."] },
      { text: "Scapular Push-Up · 10", svg: "scap_pushup", cues: ["Braccia tese, muovi solo le scapole."] }
    ],
    fr: [
      { text: "Cat-Cow / mobilité thoracique · 8 lentes", svg: "cat_cow", cues: ["Mobilise le haut du dos vertèbre par vertèbre."] },
      { text: "Wall Angels · 12", svg: "wall_angels", cues: ["Dos au mur, épaules basses, zéro cambrure."] },
      { text: "Scapular Push-Up · 10", svg: "scap_pushup", cues: ["Bras tendus, ne bouge que les omoplates."] }
    ]
  },
  full: {
    it: [
      { text: "World's Greatest Stretch · 4/lato", svg: "wgs", cues: ["Mobilità globale anche, caviglie e torace."] },
      { text: "Ponte glutei · 12 + Dead Bug · 8/lato", svg: "dead_bug", cues: ["Attiva catena posteriore e core profondo."] },
      { text: "Scapular Push-Up · 10", svg: "scap_pushup", cues: ["Prepara spalle e scapole al carico."] }
    ],
    fr: [
      { text: "World's Greatest Stretch · 4/côté", svg: "wgs", cues: ["Mobilité globale hanches, chevilles et thorax."] },
      { text: "Pont fessier · 12 + Dead Bug · 8/côté", svg: "dead_bug", cues: ["Active chaîne postérieure et gainage profond."] },
      { text: "Scapular Push-Up · 10", svg: "scap_pushup", cues: ["Prépare épaules et omoplates à la charge."] }
    ]
  }
};

const COOLDOWNS = {
  it: [
    { text: "Stretching flessori dell'anca · 40\"/lato", svg: "stretch_hip", cues: ["Retroversione del bacino senza inarcare."] },
    { text: "Respirazione 90/90 · 5 respiri (4\" in / 8\" out)", svg: "breath_9090", cues: ["Abbassa i battiti e scarica il sistema nervoso."] }
  ],
  fr: [
    { text: "Étirement fléchisseurs de hanche · 40\"/côté", svg: "stretch_hip", cues: ["Rétroversion du bassin sans cambrer."] },
    { text: "Respiration 90/90 · 5 cycles (4\" in / 8\" out)", svg: "breath_9090", cues: ["Fait redescendre la FC et relâche le système nerveux."] }
  ]
};

function equipMatch(ex, eq) {
  if (eq === "gym") return true;
  return ex.equip.includes(eq);
}

export function getSwapCandidates(pattern, equipment, excludeId = "") {
  let list = EXERCISE_LIB.filter(e => e.pattern === pattern && equipMatch(e, equipment));
  if (!list.length) list = EXERCISE_LIB.filter(e => e.pattern === pattern);
  return list.filter(e => e.id !== excludeId);
}

function pickEx(pattern, equipment, usedIds, offset = 0) {
  let pool = EXERCISE_LIB.filter(e => e.pattern === pattern && equipMatch(e, equipment));
  if (!pool.length) pool = EXERCISE_LIB.filter(e => e.pattern === pattern);
  const fresh = pool.filter(e => !usedIds.has(e.id));
  const src = fresh.length ? fresh : pool;
  const chosen = src[offset % src.length];
  if (chosen) usedIds.add(chosen.id);
  return chosen;
}

function schemeFor(goal, level, pattern) {
  const isIso = ["delts", "arms", "calves", "core", "carry"].includes(pattern);
  if (goal === "strength") {
    return isIso
      ? { sets: 3, target: "3 × 10–12", tempo: "2-1-1", rest: "90\"" }
      : { sets: level === "beginner" ? 3 : 4, target: level === "beginner" ? "3 × 5–6" : "4 × 4–6", tempo: "2-0-X", rest: "150–180\"" };
  }
  if (goal === "runner") {
    return isIso
      ? { sets: 3, target: "3 × 10–15", tempo: "3-1-1", rest: "60–90\"" }
      : { sets: 3, target: "3 × 5–6", tempo: "2-0-X", rest: "120–150\"" };
  }
  if (goal === "density") {
    return { sets: 3, target: isIso ? "3 × 12–15" : "3 × 10–12", tempo: "3-0-1", rest: "45–60\"" };
  }
  // hypertrophy
  return isIso
    ? { sets: 3, target: "3 × 12–15", tempo: "2-1-1", rest: "60\"" }
    : { sets: level === "beginner" ? 3 : 4, target: "3–4 × 8–10", tempo: "3-0-1", rest: "90\"" };
}

function makeExerciseEntry(ex, goal, level, lang, idxTag) {
  const sch = schemeFor(goal, level, ex.pattern);
  const loc = ex[lang] || ex.it;
  const cues = [...loc.cues];
  let advNote = "";
  if (level === "advanced" && ex.adv) {
    advNote = ex.adv[lang] || ex.adv.it;
    cues.push((lang === "fr" ? "Technique avancée : " : "Tecnica avanzata: ") + advNote);
  }
  return {
    id: `${idxTag}_${ex.id}`,
    pattern: ex.pattern,
    libId: ex.id,
    sets: sch.sets,
    base: {
      name: loc.name + (advNote && goal !== "strength" ? ` · ${advNote}` : ""),
      target: sch.target,
      tempo: sch.tempo,
      svg: ex.svg,
      cues
    }
  };
}

function buildSplitTemplates(days, split, lang) {
  const fr = lang === "fr";
  if (split === "upper_lower") {
    const base = [
      { id: "L1", tab: fr ? "Bas A" : "Lower A", focus: "lower", patterns: ["squat", "hinge", "squat", "calves", "core"] },
      { id: "U1", tab: fr ? "Haut A" : "Upper A", focus: "upper", patterns: ["push_h", "pull_h", "push_v", "pull_v", "arms"] },
      { id: "L2", tab: fr ? "Bas B" : "Lower B", focus: "lower", patterns: ["hinge", "squat", "hinge", "calves", "carry"] },
      { id: "U2", tab: fr ? "Haut B" : "Upper B", focus: "upper", patterns: ["push_v", "pull_v", "push_h", "pull_h", "delts", "arms"] }
    ];
    return base.slice(0, Math.max(2, Math.min(4, days)));
  }
  if (split === "ppl") {
    const base = [
      { id: "PUSH", tab: "Push", focus: "upper", patterns: ["push_h", "push_v", "push_h", "delts", "arms"] },
      { id: "PULL", tab: "Pull", focus: "upper", patterns: ["pull_v", "pull_h", "pull_h", "arms", "core"] },
      { id: "LEGS", tab: fr ? "Jambes" : "Legs", focus: "lower", patterns: ["squat", "hinge", "squat", "calves", "core"] }
    ];
    if (days >= 4) base.push({ id: "UP", tab: fr ? "Haut + Core" : "Upper + Core", focus: "upper", patterns: ["push_h", "pull_v", "delts", "carry", "core"] });
    return base.slice(0, Math.max(3, Math.min(4, days)));
  }
  if (split === "runner") {
    const base = [
      { id: "R1", tab: fr ? "Coureur A" : "Runner A", focus: "full", patterns: ["squat", "hinge", "push_h", "calves", "core"] },
      { id: "R2", tab: fr ? "Coureur B" : "Runner B", focus: "full", patterns: ["hinge", "squat", "pull_h", "calves", "carry"] }
    ];
    if (days >= 3) base.push({ id: "R3", tab: fr ? "Haut Seul" : "Solo Upper", focus: "upper", patterns: ["push_h", "pull_v", "push_v", "pull_h", "delts", "arms"] });
    return base;
  }
  // Full body (2..5 days)
  const labels = fr
    ? ["Full Body A", "Full Body B", "Full Body C", "Full Body D", "Full Body E"]
    : ["Full Body A", "Full Body B", "Full Body C", "Full Body D", "Full Body E"];
  const templates = [
    ["squat", "push_h", "hinge", "pull_h", "core"],
    ["hinge", "push_v", "squat", "pull_v", "carry"],
    ["squat", "pull_h", "hinge", "push_h", "delts", "core"],
    ["hinge", "push_h", "squat", "pull_v", "arms"],
    ["squat", "push_v", "hinge", "pull_h", "carry"]
  ];
  return Array.from({ length: Math.max(2, Math.min(5, days)) }, (_, i) => ({
    id: `FB${i + 1}`,
    tab: labels[i],
    focus: "full",
    patterns: templates[i]
  }));
}

function buildFinisher(finisherType, lang) {
  const fr = lang === "fr";
  if (finisherType === "none") return null;
  if (finisherType === "metabolic") {
    return {
      title: fr ? "Finisher Métabolique · EMOM 10'" : "Finisher Metabolico · EMOM 10'",
      baseTitle: fr ? "5 tours × 2 min (RPE 7–8)" : "5 giri × 2 min (RPE 7–8)",
      stations: [
        { label: "Min 1", base: fr ? "KB Swing × 15 (ou Burpees × 8)" : "KB Swing × 15 (o Burpees × 8)", baseSvg: "kb_swing", baseCues: [fr ? "Explosif et propre." : "Esplosivo e pulito."] },
        { label: "Min 2", base: fr ? "Carry 30\" ou Mountain Climber 30\"" : "Carry 30\" o Mountain Climber 30\"", baseSvg: "carry", baseCues: [fr ? "Garde le rythme sans casser la technique." : "Mantieni il ritmo senza sporcare la tecnica."] }
      ],
      fields: [
        { key: "rounds", label: fr ? "Tours" : "Giri", placeholder: "5" },
        { key: "rpe", label: "RPE", placeholder: "7.5" }
      ]
    };
  }
  if (finisherType === "cardio") {
    return {
      title: fr ? "Cardio Finisher · 10–15' Z2 ou Intervalles" : "Finisher Cardio · 10–15' Z2 o Intervalli",
      baseTitle: fr ? "12' Z2 continu (marche inclinée, vélo, rameur)" : "12' Z2 continuo (camminata pendenza, bike, vogatore)",
      upgradeTitle: fr ? "6 × (1' soutenu + 1' facile)" : "6 × (1' sostenuto + 1' facile)",
      stations: [
        { label: "Cardio", base: fr ? "10–15' Zone 2 (rythme conversationnel)" : "10–15' Zona 2 (ritmo conversazionale)", upgrade: fr ? "6 × (1' RPE 7,5 / 1' RPE 4)" : "6 × (1' RPE 7,5 / 1' RPE 4)", baseSvg: "cardio_z2", upgradeSvg: "cardio_int", baseCues: [fr ? "Basse intensité, récupère bien." : "Basso impatto, ritmo costante."], upgradeCues: [fr ? "Récupération active entre les blocs." : "Recupero attivo tra i blocchi."] }
      ],
      fields: [
        { key: "duration", label: fr ? "Durée (min)" : "Durata (min)", placeholder: "12" },
        { key: "rpe", label: "RPE", placeholder: "6.5" }
      ]
    };
  }
  // core
  return {
    title: fr ? "Finisher Gainage · 6'" : "Finisher Core · 6'",
    baseTitle: fr ? "2–3 tours (30\" travail / 15\" repos)" : "2–3 giri (30\" lavoro / 15\" rec)",
    stations: [
      { label: "Core 1", base: fr ? "Planche / Dead Bug · 30\"" : "Plank / Dead Bug · 30\"", baseSvg: "plank", baseCues: [fr ? "Souffle fluide, zéro cambrure." : "Respiro fluido, lombare neutra."] },
      { label: "Core 2", base: fr ? "Carry ou Planche latérale · 30\"" : "Carry o Side Plank · 30\"", baseSvg: "copenhagen", baseCues: [fr ? "Bassin parfaitement stable." : "Bacino perfettamente stabile."] }
    ],
    fields: [
      { key: "rounds", label: fr ? "Tours" : "Giri", placeholder: "3" }
    ]
  };
}

function expandPatternsForGoal(patterns, focus, goal, level) {
  const out = [...patterns];
  if (goal === "strength" || goal === "runner" || level === "beginner") {
    return out; // 5 exercises: crisp, zero junk volume
  }
  // Hypertrophy / Density: Intermediate -> 6 exercises, Advanced -> 7-8 exercises
  const extrasByFocus = {
    lower: ["calves", "hinge", "core"],
    upper: ["delts", "arms", "arms"],
    full: ["delts", "arms", "calves"]
  };
  const extras = extrasByFocus[focus] || extrasByFocus.full;
  const targetLen = level === "advanced" ? 7 : 6;
  let i = 0;
  while (out.length < targetLen && i < extras.length) {
    out.push(extras[i++]);
  }
  return out;
}

export function generateProgram(opts, lang = "it", seed = 0) {
  const fr = lang === "fr";
  const weeks = Math.max(4, Math.min(16, parseInt(opts.weeks, 10) || 8));
  const days = Math.max(2, Math.min(5, parseInt(opts.days, 10) || 3));
  const split = opts.split || "full";
  const equipment = opts.equipment || "gym";
  const goal = opts.goal || "hypertrophy";
  const level = opts.level || "intermediate";
  const finisher = opts.finisher || "cardio";

  const splitDefs = buildSplitTemplates(days, split, lang);
  const useSupersets = level !== "beginner" && goal !== "strength";
  const usedGlobal = new Set();

  const sessions = splitDefs.map((sd, sIdx) => {
    const usedSess = new Set();
    const fullPatterns = expandPatternsForGoal(sd.patterns, sd.focus, goal, level);
    const chosen = fullPatterns.map((pat, pIdx) => {
      const ex = pickEx(pat, equipment, usedGlobal, seed + sIdx + pIdx);
      if (ex) usedSess.add(ex.id);
      return makeExerciseEntry(ex, goal, level, lang, `${sd.id}${pIdx + 1}`);
    });

    const blocks = [];
    if (useSupersets && chosen.length >= 4) {
      // Smart pairing: pair complementary exercises in supersets
      blocks.push({
        id: `${sd.id}_B1`,
        name: fr ? "Bloc 1 · Superset Principal" : "Blocco 1 · Superset Principale",
        location: fr ? "Mouvements clés alternés" : "Movimenti chiave alternati",
        format: "superset",
        exercises: chosen.slice(0, 2)
      });
      blocks.push({
        id: `${sd.id}_B2`,
        name: fr ? "Bloc 2 · Superset Complémentaire" : "Blocco 2 · Superset Complementare",
        location: fr ? "Densité & équilibre" : "Densità & equilibrio",
        format: "superset",
        exercises: chosen.slice(2, 4)
      });
      if (chosen.length >= 6) {
        blocks.push({
          id: `${sd.id}_B3`,
          name: fr ? "Bloc 3 · Superset Isolation" : "Blocco 3 · Superset Isolamento",
          location: fr ? "Volume ciblé (bras / épaules / mollets)" : "Volume mirato (braccia / spalle / polpacci)",
          format: "superset",
          exercises: chosen.slice(4, 6)
        });
        if (chosen.length > 6) {
          blocks.push({
            id: `${sd.id}_B4`,
            name: fr ? "Bloc 4 · Finition & Stabilité" : "Blocco 4 · Rifinitura & Stabilità",
            location: fr ? "Contrôle & posture" : "Controllo & postura",
            format: "straight",
            exercises: chosen.slice(6)
          });
        }
      } else if (chosen.length > 4) {
        blocks.push({
          id: `${sd.id}_B3`,
          name: fr ? "Bloc 3 · Finition & Stabilité" : "Blocco 3 · Rifinitura & Stabilità",
          location: fr ? "Contrôle & posture" : "Controllo & postura",
          format: "straight",
          exercises: chosen.slice(4)
        });
      }
    } else {
      // Straight thematic blocks (beginners or pure max strength)
      blocks.push({
        id: `${sd.id}_B1`,
        name: fr ? "Bloc 1 · Mouvements Fondamentaux" : "Blocco 1 · Fondamentali",
        location: fr ? "Repos complet, technique propre" : "Recupero pieno, tecnica pulita",
        format: "straight",
        exercises: chosen.slice(0, Math.min(3, chosen.length))
      });
      if (chosen.length > 3) {
        blocks.push({
          id: `${sd.id}_B2`,
          name: fr ? "Bloc 2 · Complémentaires & Core" : "Blocco 2 · Complementari & Core",
          location: fr ? "Contrôle & stabilité" : "Controllo & stabilità",
          format: "straight",
          exercises: chosen.slice(3)
        });
      }
    }

    const wu = WARMUPS[sd.focus]?.[lang] || WARMUPS.full[lang];
    const met = buildFinisher(finisher, lang);

    return {
      id: sd.id,
      tabLabel: sd.tab,
      type: "strength",
      title: `${sd.tab}`,
      subtitle: fr
        ? `${chosen.length} exercices · ${useSupersets ? "Supersets" : "En séquence"}`
        : `${chosen.length} esercizi · ${useSupersets ? "Superset" : "In sequenza"}`,
      resetTitle: fr ? "Échauffement & Mobilité dynamique (6–8')" : "Riscaldamento & Mobilità dinamica (6–8')",
      reset: wu,
      blocks,
      ...(met ? { metabolic: met } : {}),
      cooldownTitle: fr ? "Retour au calme (3–4')" : "Defaticamento (3–4')",
      cooldown: COOLDOWNS[lang] || COOLDOWNS.it
    };
  });

  const mid = Math.max(2, Math.floor(weeks / 2));
  const phases = [
    { id: 1, name: fr ? `Phase 1 (S1–S${mid}) · Fondations & Technique` : `Fase 1 (S1–S${mid}) · Fondamenta & Tecnica`, weeks: Array.from({ length: mid }, (_, i) => i + 1), rest: goal === "strength" ? "150\"" : "60–90\"", mode: "base" },
    { id: 2, name: fr ? `Phase 2 (S${mid + 1}–S${weeks}) · Progression & Intensité` : `Fase 2 (S${mid + 1}–S${weeks}) · Progressione & Intensità`, weeks: Array.from({ length: weeks - mid }, (_, i) => mid + i + 1), rest: goal === "density" ? "45\"" : "90\"", mode: "base" }
  ];

  const goalLbl = {
    strength: fr ? "Force" : "Forza",
    hypertrophy: fr ? "Hypertrophie" : "Ipertrofia",
    density: fr ? "Densité" : "Densità",
    runner: "Runner"
  }[goal] || goal;

  const lvlLbl = {
    beginner: fr ? "Débutant" : "Principiante",
    intermediate: fr ? "Intermédiaire" : "Intermedio",
    advanced: fr ? "Avancé" : "Avanzato"
  }[level] || level;

  const defaultTitle = fr
    ? `Forgé · ${goalLbl} ${days}j (${lvlLbl})`
    : `Forgiata · ${goalLbl} ${days}g (${lvlLbl})`;

  const id = `custom-${Date.now().toString(36)}`;
  return {
    id,
    custom: true,
    category: "custom",
    title: (opts.title || "").trim() || defaultTitle,
    subtitle: fr
      ? `${weeks} Semaines · ${days} Séances / Semaine · ${goalLbl} · ${lvlLbl}`
      : `${weeks} Settimane · ${days} Sedute / Settimana · ${goalLbl} · ${lvlLbl}`,
    weeks,
    sessionsPerWeek: days,
    schedule: fr
      ? `${days} séances/sem. : ${sessions.map(s => s.tabLabel).join(" · ")}`
      : `${days} sedute/sett.: ${sessions.map(s => s.tabLabel).join(" · ")}`,
    hasSteps: false,
    metaGen: { split, equipment, goal, level, finisher },
    phases,
    timer: {
      restPresets: goal === "strength" ? [90, 120, 150, 180] : [45, 60, 90, 120],
      intervals: finisher === "metabolic"
        ? [{ id: "gen_emom10", name: "Finisher EMOM 10'", meta: "10 × 60\"", rounds: 10, work: 60, rest: 0, stations: ["Swing", "Carry"] }]
        : []
    },
    sessions,
    rules: [
      {
        title: fr ? "1. Progression automatique" : "1. Progressione automatica",
        body: fr
          ? "Note tes charges, tes reps et ton ressenti (Facile / Juste / Dur) : Carlo Martello te propose automatiquement quand monter la charge."
          : "Segna carichi, ripetizioni e sensazione (Facile / Giusto / Duro): Carlo Martello ti suggerisce in automatico quando aumentare il peso."
      },
      {
        title: fr ? "2. Échauffement & Technique" : "2. Riscaldamento & Tecnica",
        body: fr
          ? "Ne saute pas le bloc de mobilité dynamique initial et garde toujours une exécution propre avant d'ajouter du poids."
          : "Non saltare la mobilità dinamica iniziale e mantieni sempre tecnica pulita prima di aggiungere carico."
      }
    ]
  };
}
