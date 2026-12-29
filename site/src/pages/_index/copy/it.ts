import type { Copy } from ".";

export const it: Copy = {
  title: "Gestures: gesti del trackpad e clic centrale per Mac",
  summary:
    "Con un gesto sul trackpad premi qualsiasi scorciatoia da tastiera, avvii la Dettatura, apri un’app, controlli la musica, fai un clic centrale e molto altro. Un’app gratuita e open source, nella barra dei menu del Mac.",
  socialPreview:
    "La finestra di Gestures: tre dita toccano il disegno di un trackpad, e ogni gesto ha una riga con l’azione che esegue.",

  download: "Scarica per Mac",
  send: "Invia al tuo Mac",

  opening: {
    headline: "I tuoi gesti, le azioni che scegli tu.",
    homebrew: "o installa con Homebrew",
    note: "Non dimenticare la tenda e il caffè buono.",
    description:
      "Una mano sul trackpad di un MacBook fa un gesto dopo l’altro, e ognuno fa una cosa diversa: avvia la Dettatura, e una nota si scrive da sola; apre il browser, apre un link in un nuovo pannello, chiude un pannello, lo riapre e fa partire la musica. Poi sullo schermo del Mac si apre l’app Gestures, a un gesto vuoto viene assegnata un’azione e la mano fa quel gesto: la finestra davanti riempie lo schermo.",
  },

  howItWorks: {
    title: "Come funziona",
    pick: {
      title: "Scegli un gesto.",
      message: "Con tre dita o più, così il puntatore e lo scorrimento restano come sono.",
    },
    give: {
      title: "Assegnagli un’azione.",
      message: "Una dell’elenco, oppure qualsiasi app, comando rapido o combinazione di tasti.",
    },
    use: { title: "E usalo.", message: "Funziona subito, in ogni app." },
  },

  whatItDoes: {
    title: "Quello che fai più spesso, a portata di gesto.",
    lead: "All’inizio ogni gesto è vuoto, e fa quello che decidi tu. Su un MacBook o con un Magic Trackpad.",
    description:
      "Una mano fa un gesto dopo l’altro su un Magic Trackpad, e ognuno avvia qualcosa su un Mac: una nota che si scrive con la voce, una scorciatoia da tastiera, un link in un nuovo pannello, un modello 3D che gira, la musica che parte, un’altra scorciatoia da tastiera, un’app che si apre dal Dock, un sito e un comando rapido.",
    keys: {
      title: "Premi qualsiasi scorciatoia da tastiera",
      message: "Quelle che usi tutto il giorno e quelle che non ricordi mai.",
    },
    voice: {
      title: "Scrivi con la voce",
      message: "Avvia la Dettatura del Mac, ovunque tu stia scrivendo.",
      note: "Di’ ad Anna che il treno è alle nove.",
    },
    middleClick: {
      title: "Clic centrale",
      message: "Il pulsante che al trackpad mancava. Apri un link in un nuovo pannello.",
    },
    middleDrag: {
      title: "Trascinamento centrale",
      message: "Ruota e sposta la vista nelle app 3D e CAD, senza mouse.",
    },
    music: {
      title: "Controlla la musica",
      message: "Avviala, cambia brano o volume, da qualsiasi app.",
    },
    open: {
      title: "Apri un’app o un sito",
      message: "Quello che ti serve, subito davanti a te.",
    },
    shortcuts: {
      title: "Usa i tuoi comandi rapidi",
      message: "Quello che hai automatizzato parte con un gesto.",
    },
  },

  onlyWhenYouMeanIt: {
    title: "Un riconoscimento avanzato dei gesti, che sa quando li fai apposta.",
    lead: "Scrivi, appoggia le mani, lascia il pollice sul trackpad: non succede niente finché non fai un gesto.",
    note: "Senti Marco per cena. E riportagli la scala.",
    description:
      "Due mani scrivono una nota su un MacBook, con i palmi vicino al trackpad. Poi una si appoggia sul trackpad e solleva le dita, ma non il pollice. Non succede niente, finché non fa un gesto: parte la Dettatura, e la nota prosegue a voce.",
    typing: {
      title: "Scrivere non è un gesto.",
      message: "I palmi possono toccare il trackpad mentre scrivi.",
    },
    resting: {
      title: "Una mano appoggiata non è un gesto.",
      message: "Nemmeno con tutte le dita sul trackpad.",
    },
    thumb: {
      title: "Un pollice appoggiato non conta.",
      message: "Le altre dita funzionano come se non ci fosse.",
    },
    gesture: {
      title: "Conta solo il gesto che fai.",
      message: "E funziona subito, anche se hai appena finito di scrivere.",
    },
  },

  privacy: {
    title: "Un solo permesso, e nessuna iscrizione.",
    permission: {
      title: "A cosa serve",
      message:
        "L’app usa Accessibilità, che da macOS 27 si chiama Controllo del dispositivo e accesso ai dati, per vedere i tuoi gesti e per premere tasti o fare clic al posto tuo. Non legge quello che scrivi.",
    },
    account: {
      title: "Nessun account",
      message:
        "E nemmeno un server nostro. Se glielo permetti, l’app chiede a GitHub una volta al giorno se c’è una nuova versione. Non invia niente su di te o sul tuo Mac.",
    },
    ownGestures: {
      title: "I gesti del tuo Mac",
      message:
        "Continuano a funzionare. Se macOS usa già un gesto, l’app ti dice quale impostazione disattivare per poterlo usare.",
    },
    openSource: {
      title: "Open source",
      message:
        "Ogni versione è compilata dal codice del <a>repository pubblico</a>. L’app gira nell’App Sandbox e legge il trackpad con le API pubbliche di Apple.",
    },
  },

  install: {
    title: "Scegli il tuo primo gesto.",
    lead: "Gratuita e open source, per macOS 15 o versioni successive.",
    download: "Download",
    unchecked:
      "Apri il file e trascina Gestures in Applicazioni. Apple non ha controllato l’app, quindi la prima volta macOS ti chiede conferma:",
    steps: [
      "Apri Gestures e scegli Fine quando macOS dice che non è in grado di verificarla.",
      "In Impostazioni di Sistema › Privacy e sicurezza, scegli Apri comunque.",
      "Scegli di nuovo Apri comunque e conferma con Touch ID o con la tua password.",
    ],
    homebrew:
      "Homebrew ti chiede di fidarti di un tap esterno: a questo serve la seconda riga. Poi macOS apre l’app senza chiedere niente.",
  },

  footer: {
    project: "Progetto",
    source: "Codice su GitHub",
    releases: "Versioni",
    report: "Segnala un problema",
    language: "Lingua",
    credits: "Creata da Francesco Carrella. Distribuita con licenza GPLv3.",
  },

  missing: { title: "Questa pagina non esiste.", home: "Vai alla pagina iniziale" },
};
