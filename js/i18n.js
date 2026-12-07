// Lightweight IT / FR internationalization for Carlo Martello
const LANG_KEY = "carlo_martello_lang";

const DICT = {
  it: {
    // Nav & topbar
    nav_workout: "Allenamento",
    nav_library: "Libreria",
    nav_progress: "Progressi",
    nav_settings: "Impostazioni",
    meta_programs: "schede",
    meta_cloud_on: "Cloud attivo",
    meta_cloud_off: "Solo locale",

    // Workout
    week: "Settimana",
    calendar: "Calendario",
    sessions_per_week_1: "1 seduta a settimana",
    sessions_per_week_n: "{n} sedute a settimana",
    week_done: "Settimana {w} completata",
    go_next_week: "Passa a S{w}",
    tonnage: "Tonnellaggio",
    copy_prev: "Copia S{w}",
    mark_done: "Segna Completata",
    done: "Completata",
    mark_done_m: "Segna Completato",
    done_m: "Completato",
    warmup_default: "Riscaldamento & Attivazione",
    strength_blocks: "Blocchi Forza",
    cooldown_title: "Defaticamento & Mobilità",
    fmt_superset_tag: "SUPERSET",
    fmt_superset_hint: "Alterna 1 serie per esercizio, poi recupera",
    fmt_triset_tag: "TRISET",
    fmt_triset_hint: "Esegui gli esercizi di fila, poi recupera",
    fmt_seq_tag: "IN SEQUENZA",
    fmt_seq_hint: "Finisci tutte le serie di un esercizio, poi passa al successivo",
    col_set: "Serie",
    col_load: "Carico (kg)",
    col_reps: "Rip",
    col_rir: "RIR",
    col_ok: "OK",
    feel_easy: "Facile",
    feel_ok: "Giusto",
    feel_hard: "Duro",
    suggest_up: "Prossima volta: prova {kg} kg",
    suggest_keep: "In target: mantieni {kg} kg",
    suggest_down: "Carico alto: consolida {top} kg o prova {kg} kg",
    note_placeholder: "Nota / variante (es. Panca inclinata, Piano B...)",
    add_set: "+ Serie",
    plan_b: "Piano B",
    base: "Base",
    upgrade: "Upgrade",
    session_notes: "Note seduta",
    session_notes_ph: "Sensazioni, split, cadenza...",
    protocol_week: "Protocollo Settimana {w}",
    copied_all_prev: "Copiati tutti i pesi da S{w}.",
    copied_ex_prev: "Copiati pesi da S{w}.",
    whatsapp_copied: "Riepilogo copiato per WhatsApp.",

    // Library
    lib_title: "Libreria Programmi",
    lib_sub: "Scegli il programma e la durata del ciclo: Allenamento e Progressi tracceranno il ciclo attivo.",
    lib_empty: "Nessun programma disponibile.",
    active_cycle: "Ciclo Attivo",
    cycle_of_weeks: "Ciclo di {n} settimane",
    started_on: "iniziato il {d}",
    sessions_lbl: "Sedute",
    progress_lbl: "Avanzamento",
    duration_reset: "Durata / Reset",
    train_now: "Allenati",
    cat_all: "Tutti",
    cat_running: "Running",
    cat_gym: "Palestra & Ipertrofia",
    cat_home: "Casa & Kettlebell",
    cat_custom: "Personalizzati",
    unit_prog_1: "scheda",
    unit_prog_n: "schede",
    active_badge: "ATTIVO",
    weeks_short: "sett.",
    sessions_wk_short: "sedute/sett.",
    done_short: "Fatto",
    edit_cycle: "Modifica ciclo",
    choose_start: "Scegli e avvia",

    // Progress
    prog_title: "Progressi · Ciclo Attivo",
    kpi_sessions: "Sedute fatte",
    kpi_adherence: "Aderenza ciclo",
    kpi_tonnage: "Tonnellaggio",
    kpi_prs: "Record (PR)",
    chart_max_load: "Carico Massimo per Esercizio",
    chart_weekly_ton: "Tonnellaggio Settimanale",
    pr_title: "Record Personali (PR & e1RM)",
    pr_empty: "Completa almeno una serie con carico e ripetizioni per vedere i tuoi record.",
    pr_col_ex: "Esercizio",
    pr_col_best: "Miglior serie",
    pr_col_e1rm: "e1RM",
    history_title: "Storico Cicli Completati",
    history_empty: "Nessun ciclo archiviato ancora.",

    // Settings
    set_title: "Impostazioni",
    set_sub: "Lingua, preferenze timer, backup privato GitHub e gestione dati.",
    lang_label: "Lingua / Langue",
    lang_hint: "Cambia la lingua dell'interfaccia (Italiano / Français).",
    timer_prefs: "Preferenze Timer",
    auto_timer_lbl: "Avvia automaticamente il timer recupero quando spunti una serie",
    backup_title: "Backup Privato GitHub",
    data_title: "Esporta & Importa Dati",
    export_json: "Esporta Backup JSON",
    export_csv: "Esporta CSV",
    import_json: "Importa Backup JSON",
    import_prog: "Importa Scheda JSON",
    lang_switched: "Lingua impostata: Italiano",

    // Timer & Modals
    timer_rest_tab: "Rec",
    timer_emom_tab: "EMOM",
    timer_plates_tab: "Dischi",
    timer_close: "Chiudi",
    timer_start: "Avvia",
    timer_pause: "Pausa",
    timer_reset: "Reset",
    timer_badge_rest: "RECUPERO",
    timer_tap_preset: "Tocca per preset",
    plates_per_side: "Per lato",
    plates_bar_only: "Solo bilanciere",
    modal_cues_title: "Cue Tecnici",
    modal_guide_badge: "GUIDA PROGRAMMA",
    modal_guide_title: "Regole & Fasi",
    modal_cycle_badge: "IMPOSTA CICLO",
    modal_cycle_dur: "Durata del ciclo (settimane)",
    modal_cycle_reset: "Riparti da zero (archivia questo ciclo nello Storico e inizia da S1)",
    modal_cycle_confirm: "Imposta come ciclo attivo",
    phases_title: "Progressione Fasi",
    rules_title: "Regole & Note"
  },
  fr: {
    // Nav & topbar
    nav_workout: "Séance",
    nav_library: "Programmes",
    nav_progress: "Progrès",
    nav_settings: "Réglages",
    meta_programs: "programmes",
    meta_cloud_on: "Cloud actif",
    meta_cloud_off: "Local seul",

    // Workout
    week: "Semaine",
    calendar: "Planning",
    sessions_per_week_1: "1 séance par semaine",
    sessions_per_week_n: "{n} séances par semaine",
    week_done: "Semaine {w} terminée",
    go_next_week: "Passer à S{w}",
    tonnage: "Tonnage",
    copy_prev: "Copier S{w}",
    mark_done: "Marquer terminée",
    done: "Terminée",
    mark_done_m: "Marquer terminé",
    done_m: "Terminé",
    warmup_default: "Échauffement & Activation",
    strength_blocks: "Blocs Force",
    cooldown_title: "Retour au calme & Mobilité",
    fmt_superset_tag: "SUPERSET",
    fmt_superset_hint: "Alterne 1 série par exercice, puis récupère",
    fmt_triset_tag: "TRISET",
    fmt_triset_hint: "Enchaîne les exercices, puis récupère",
    fmt_seq_tag: "EN SÉQUENCE",
    fmt_seq_hint: "Termine toutes les séries d'un exercice avant de passer au suivant",
    col_set: "Série",
    col_load: "Charge (kg)",
    col_reps: "Rép",
    col_rir: "RIR",
    col_ok: "OK",
    feel_easy: "Facile",
    feel_ok: "Juste",
    feel_hard: "Dur",
    suggest_up: "Prochaine fois : essaie {kg} kg",
    suggest_keep: "Dans la cible : garde {kg} kg",
    suggest_down: "Charge lourde : consolide {top} kg ou essaie {kg} kg",
    note_placeholder: "Note / variante (ex. Développé incliné, Plan B...)",
    add_set: "+ Série",
    plan_b: "Plan B",
    base: "Base",
    upgrade: "Upgrade",
    session_notes: "Notes de séance",
    session_notes_ph: "Sensations, allure, cadence...",
    protocol_week: "Protocole Semaine {w}",
    copied_all_prev: "Charges copiées depuis S{w}.",
    copied_ex_prev: "Charges copiées depuis S{w}.",
    whatsapp_copied: "Résumé copié pour WhatsApp.",

    // Library
    lib_title: "Bibliothèque",
    lib_sub: "Choisis le programme et la durée du cycle : Séance et Progrès suivront le cycle actif.",
    lib_empty: "Aucun programme disponible.",
    active_cycle: "Cycle Actif",
    cycle_of_weeks: "Cycle de {n} semaines",
    started_on: "démarré le {d}",
    sessions_lbl: "Séances",
    progress_lbl: "Avancement",
    duration_reset: "Durée / Reset",
    train_now: "S'entraîner",
    cat_all: "Tous",
    cat_running: "Running",
    cat_gym: "Salle & Hypertrophie",
    cat_home: "Maison & Kettlebell",
    cat_custom: "Personnalisés",
    unit_prog_1: "programme",
    unit_prog_n: "programmes",
    active_badge: "ACTIF",
    weeks_short: "sem.",
    sessions_wk_short: "séances/sem.",
    done_short: "Fait",
    edit_cycle: "Modifier le cycle",
    choose_start: "Choisir et lancer",

    // Progress
    prog_title: "Progrès · Cycle Actif",
    kpi_sessions: "Séances faites",
    kpi_adherence: "Assiduité",
    kpi_tonnage: "Tonnage",
    kpi_prs: "Records (PR)",
    chart_max_load: "Charge Maximale par Exercice",
    chart_weekly_ton: "Tonnage Hebdomadaire",
    pr_title: "Records Personnels (PR & e1RM)",
    pr_empty: "Valide au moins une série avec charge et répétitions pour voir tes records.",
    pr_col_ex: "Exercice",
    pr_col_best: "Meilleure série",
    pr_col_e1rm: "e1RM",
    history_title: "Historique des Cycles",
    history_empty: "Aucun cycle archivé pour le moment.",

    // Settings
    set_title: "Réglages",
    set_sub: "Langue, minuteur, sauvegarde privée GitHub et gestion des données.",
    lang_label: "Langue / Lingua",
    lang_hint: "Change la langue de l'interface (Italiano / Français).",
    timer_prefs: "Préférences Minuteur",
    auto_timer_lbl: "Lancer automatiquement le minuteur de repos en validant une série",
    backup_title: "Sauvegarde Privée GitHub",
    data_title: "Exporter & Importer",
    export_json: "Exporter Backup JSON",
    export_csv: "Exporter CSV",
    import_json: "Importer Backup JSON",
    import_prog: "Importer Programme JSON",
    lang_switched: "Langue définie : Français",

    // Timer & Modals
    timer_rest_tab: "Repos",
    timer_emom_tab: "EMOM",
    timer_plates_tab: "Disques",
    timer_close: "Fermer",
    timer_start: "Démarrer",
    timer_pause: "Pause",
    timer_reset: "Reset",
    timer_badge_rest: "REPOS",
    timer_tap_preset: "Toucher pour réglages",
    plates_per_side: "Par côté",
    plates_bar_only: "Barre seule",
    modal_cues_title: "Points Techniques",
    modal_guide_badge: "GUIDE PROGRAMME",
    modal_guide_title: "Règles & Phases",
    modal_cycle_badge: "CONFIGURER LE CYCLE",
    modal_cycle_dur: "Durée du cycle (semaines)",
    modal_cycle_reset: "Repartir de zéro (archive ce cycle dans l'Historique et commence à S1)",
    modal_cycle_confirm: "Définir comme cycle actif",
    phases_title: "Progression des Phases",
    rules_title: "Règles & Notes"
  }
};

let currentLang = (() => {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "it" || saved === "fr") return saved;
  } catch {}
  return "it";
})();

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = lang === "fr" ? "fr" : "it";
  try { localStorage.setItem(LANG_KEY, currentLang); } catch {}
  document.documentElement.lang = currentLang;
  return currentLang;
}

export function t(key, vars = null) {
  const table = DICT[currentLang] || DICT.it;
  let str = table[key] ?? DICT.it[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}
