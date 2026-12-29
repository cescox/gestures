import type { Copy } from ".";

export const de: Copy = {
  title: "Gestures: Trackpad-Gesten und Mittelklick für den Mac",
  summary:
    "Mit einer Trackpad-Geste löst du jeden beliebigen Tastaturkurzbefehl aus, startest die Diktierfunktion, öffnest eine App, steuerst deine Musik, machst einen Mittelklick und vieles mehr. Eine kostenlose Open-Source-App für die Menüleiste deines Mac.",
  socialPreview:
    "Das Fenster von Gestures: Drei Finger tippen auf ein gezeichnetes Trackpad, und jede Geste hat eine Zeile mit ihrer Aktion.",

  download: "Für den Mac laden",
  send: "An deinen Mac senden",

  opening: {
    headline: "Deine Gesten. Was sie tun, bestimmst du.",
    homebrew: "oder mit Homebrew installieren",
    note: "Denk ans Zelt und an den guten Kaffee.",
    description:
      "Eine Hand macht auf dem Trackpad eines MacBook eine Geste nach der anderen, und jede bewirkt etwas anderes: Sie startet die Diktierfunktion, und eine Notiz schreibt sich von selbst. Sie öffnet den Browser, öffnet einen Link in einem neuen Tab, schließt einen Tab, holt ihn zurück und spielt Musik. Dann öffnet sich auf dem Bildschirm die App Gestures, eine leere Geste bekommt eine Aktion, und die Hand macht sie: Das vorderste Fenster füllt nun den ganzen Bildschirm.",
  },

  howItWorks: {
    title: "So funktioniert’s",
    pick: {
      title: "Wähle eine Geste.",
      message: "Mit drei oder mehr Fingern, damit Zeigen und Scrollen so bleiben, wie sie sind.",
    },
    give: {
      title: "Gib ihr eine Aktion.",
      message:
        "Eine aus der Liste oder eine App, einen Kurzbefehl oder eine Tastenkombination deiner Wahl.",
    },
    use: { title: "Nutze sie einfach.", message: "Sie funktioniert sofort, in jeder App." },
  },

  whatItDoes: {
    title: "Was du am häufigsten tust, nur eine Geste entfernt.",
    lead: "Jede Geste ist anfangs leer und tut das, was du ihr zuweist. Auf einem MacBook oder mit einem Magic Trackpad.",
    description:
      "Eine Hand macht auf einem Magic Trackpad eine Geste nach der anderen, und jede löst auf einem Mac etwas aus: eine Notiz, die per Stimme entsteht, einen Tastaturkurzbefehl, einen Link in einem neuen Tab, ein 3D-Modell, das sich dreht, Musik, die spielt, noch einen Tastaturkurzbefehl, eine App, die sich aus dem Dock öffnet, eine Website und einen Kurzbefehl, der ausgeführt wird.",
    keys: {
      title: "Beliebige Tastaturkurzbefehle auslösen",
      message: "Alle, die du ständig brauchst, und alle, die du dir nie merken kannst.",
    },
    voice: {
      title: "Mit der Stimme schreiben",
      message: "Starte die Diktierfunktion deines Mac, wo immer du gerade schreibst.",
      note: "Sag Anna, der Zug fährt um neun.",
    },
    middleClick: {
      title: "Mittelklick",
      message:
        "Die Taste, die deinem Trackpad immer gefehlt hat. Öffne einen Link in einem neuen Tab.",
    },
    middleDrag: {
      title: "Mit Mitteltaste ziehen",
      message: "Drehe und verschiebe die Ansicht in 3D- und CAD-Apps, ganz ohne Maus.",
    },
    music: {
      title: "Musik steuern",
      message: "Starte sie, spring weiter oder ändere die Lautstärke, egal in welcher App du bist.",
    },
    open: {
      title: "Apps und Websites öffnen",
      message: "Was du gerade brauchst, sofort vor dir.",
    },
    shortcuts: {
      title: "Eigene Kurzbefehle starten",
      message: "Was du automatisiert hast, startet mit einer einzigen Bewegung.",
    },
  },

  onlyWhenYouMeanIt: {
    title: "Fortschrittliche Gestenerkennung, die weiß, was Absicht ist.",
    lead: "Schreib, leg die Hände ab, lass einen Daumen liegen: Es passiert nichts, bis du eine Geste machst.",
    note: "Heute Tobias anrufen. Und die Leiter zurückbringen.",
    description:
      "Zwei Hände schreiben auf einem MacBook eine Notiz, die Handballen neben dem Trackpad. Dann ruht eine Hand auf dem Trackpad und hebt die Finger, aber nicht den Daumen. Nichts passiert, bis sie eine Geste macht: Die Diktierfunktion startet, und die Notiz geht per Stimme weiter.",
    typing: {
      title: "Schreiben ist keine Geste.",
      message: "Deine Handballen dürfen dabei das Trackpad berühren.",
    },
    resting: {
      title: "Eine ruhende Hand ist keine Geste.",
      message: "Auch dann nicht, wenn alle Finger aufliegen.",
    },
    thumb: {
      title: "Ein ruhender Daumen zählt nicht.",
      message: "Die anderen Finger funktionieren, als wäre er nicht da.",
    },
    gesture: {
      title: "Nur deine Geste zählt.",
      message: "Und sie funktioniert sofort, sogar direkt nach dem Schreiben.",
    },
  },

  privacy: {
    title: "Nur eine Berechtigung, keine Registrierung.",
    permission: {
      title: "Wofür sie da ist",
      message:
        "Mit der Berechtigung „Bedienungshilfen“, ab macOS 27 „Gerätesteuerung und Datenzugriff“, sieht die App deine Gesten und drückt für dich Tasten oder klickt. Was du schreibst, liest sie nicht.",
    },
    account: {
      title: "Kein Account",
      message:
        "Und kein Server von uns. Wenn du es erlaubst, fragt die App einmal am Tag bei GitHub nach, ob es eine neue Version gibt. Über dich oder deinen Mac sendet sie nichts.",
    },
    ownGestures: {
      title: "Die Gesten deines Mac",
      message:
        "Sie funktionieren weiterhin. Wenn macOS eine Geste schon verwendet, sagt dir die App, welche Einstellung du deaktivieren musst, damit du die Geste selbst nutzen kannst.",
    },
    openSource: {
      title: "Open Source",
      message:
        "Jede Version wird aus dem <a>öffentlichen Repository</a> gebaut. Die App läuft in der App Sandbox und liest das Trackpad über die öffentliche API von Apple.",
    },
  },

  install: {
    title: "Wähle deine erste Geste.",
    lead: "Kostenlos und Open Source, für macOS 15 oder neuer.",
    download: "Download",
    unchecked:
      "Öffne die Datei und ziehe Gestures in den Ordner „Programme“. Apple hat die App nicht geprüft, deshalb bittet dich macOS beim ersten Mal um eine Bestätigung:",
    steps: [
      "Öffne Gestures und wähle „Fertig“, wenn macOS meldet, dass die App nicht überprüft werden konnte.",
      "Öffne Systemeinstellungen › Datenschutz & Sicherheit und wähle „Dennoch öffnen“.",
      "Wähle noch einmal „Dennoch öffnen“ und bestätige mit Touch ID oder deinem Passwort.",
    ],
    homebrew:
      "Homebrew verlangt, dass du einem Tap vertraust, den es nicht selbst pflegt, daher die zweite Zeile. Danach öffnet macOS die App ohne Nachfrage.",
  },

  footer: {
    project: "Projekt",
    source: "Quellcode auf GitHub",
    releases: "Versionen",
    report: "Problem melden",
    language: "Sprache",
    credits: "Entwickelt von Francesco Carrella. Veröffentlicht unter der GPLv3.",
  },

  missing: { title: "Diese Seite gibt es nicht.", home: "Zur Startseite" },
};
