export const en = {
  /** What the page is called in a search, a tab or a link someone shares. */
  title: "Gestures: trackpad gestures and middle click for Mac",
  /** What the app is, in one breath: under the headline, and where a search finds the page. */
  summary:
    "Make a trackpad gesture press any keyboard shortcut, start Dictation, open an app, control your music, middle-click, and much more. A free, open-source menu-bar app for Mac.",
  socialPreview:
    "The window of Gestures: three fingers tap on its drawing of a trackpad, and each gesture has a row with the action it does.",

  download: "Download for Mac",
  /** On a phone, which can't open the app. */
  send: "Send to your Mac",

  opening: {
    headline: "Your gestures, the actions you choose.",
    homebrew: "or install with Homebrew",
    /** Dictated into a note. */
    note: "Don't forget the tent and the good coffee.",
    description:
      "A hand on a MacBook's trackpad makes one gesture after another, and each does something else: it starts Dictation, and a note writes itself; it opens the browser, opens a link in a new tab, closes a tab, brings it back and plays the music. Then the Gestures app opens on the Mac's screen, an empty gesture is given an action, and the hand makes it: the window in front fills the screen.",
  },

  howItWorks: {
    title: "How it works",
    pick: {
      title: "Pick a gesture.",
      message: "With three fingers or more, so pointing and scrolling stay as they are.",
    },
    give: {
      title: "Give it an action.",
      message: "Anything on the list, or any app, shortcut or key combination of yours.",
    },
    use: { title: "Then just use it.", message: "It works at once, in every app." },
  },

  whatItDoes: {
    title: "What you do most, one gesture away.",
    lead: "Every gesture starts empty, and does what you give it. On a MacBook, or with a Magic Trackpad.",
    description:
      "A hand makes one gesture after another on a Magic Trackpad, and each sets something off on a Mac: a note that writes itself by voice, a keyboard shortcut, a link in a new tab, a 3D model that turns, music that plays, another keyboard shortcut, an app that opens from the Dock, a website, and a Shortcut that runs.",
    keys: {
      title: "Press any keyboard shortcut",
      message: "The ones you use all day, and the ones you never remember.",
    },
    voice: {
      title: "Write with your voice",
      message: "Start your Mac's Dictation, wherever you're writing.",
      /** Dictated into a note. */
      note: "Tell Anna the train is at nine.",
    },
    middleClick: {
      title: "Middle click",
      message: "The button your trackpad never had. Open a link in a new tab.",
    },
    middleDrag: {
      title: "Middle drag",
      message: "Turn and pan around in 3D and CAD apps, without a mouse.",
    },
    music: {
      title: "Control your music",
      message: "Play, skip or change the volume, whatever app you're in.",
    },
    open: {
      title: "Open any app or site",
      message: "The one you need, in front of you at once.",
    },
    shortcuts: {
      title: "Run your own Shortcuts",
      message: "Whatever you've automated, started with one move.",
    },
  },

  onlyWhenYouMeanIt: {
    title: "Advanced gesture detection that knows when you mean it.",
    lead: "Type, rest your hands, leave a thumb down: nothing happens until you make a gesture.",
    /** Two sentences in a note. The first is typed, and has a character for each key the hands
     * press; the second is dictated. */
    note: "Ask Marco for a ride. And bring back the ladder.",
    description:
      "Two hands type a note on a MacBook, with their palms by the trackpad. One then rests on the trackpad, and lifts its fingers but not its thumb. Nothing happens, until it makes a gesture: Dictation starts, and the note goes on by voice.",
    typing: {
      title: "Typing isn't a gesture.",
      message: "Your palms can touch the trackpad while you write.",
    },
    resting: {
      title: "A resting hand isn't a gesture.",
      message: "Not even with every finger down.",
    },
    thumb: {
      title: "A thumb left down doesn't count.",
      message: "The other fingers work as if it weren't there.",
    },
    gesture: {
      title: "Only the gesture you make does.",
      message: "And it works at once, even right after typing.",
    },
  },

  privacy: {
    title: "One permission, and nothing to sign up for.",
    permission: {
      title: "What it's for",
      message:
        "The app uses Accessibility, called Device Control and Data Access from macOS 27, to see your gestures and to press keys or click for you. It doesn't read what you type.",
    },
    account: {
      title: "No account",
      message:
        "And no server of ours. If you let it, the app asks GitHub once a day whether a new version is out. It sends nothing about you or your Mac.",
    },
    ownGestures: {
      title: "Your Mac's own gestures",
      message:
        "They keep working. If macOS already uses a gesture, the app tells you which setting to turn off to make it yours.",
    },
    openSource: {
      title: "Open source",
      /** `<a>` is the link to the repository. */
      message:
        "Every release is built from <a>the public repository</a>. It runs in the App Sandbox, and reads the trackpad through Apple's public API.",
    },
  },

  install: {
    title: "Choose your first gesture.",
    lead: "Free and open source, for macOS 15 or later.",
    download: "Download",
    unchecked:
      "Open it, and drag Gestures to Applications. Apple hasn't checked the app, so macOS asks you to confirm the first time:",
    /** Each button by the name macOS gives it. */
    steps: [
      "Open Gestures, and choose Done when macOS says it could not verify it.",
      "In System Settings › Privacy & Security, choose Open Anyway.",
      "Choose Open Anyway again, and confirm with Touch ID or your password.",
    ],
    homebrew:
      "Homebrew asks you to trust a tap it doesn't maintain, hence the second line. macOS then opens the app without asking.",
  },

  footer: {
    project: "Project",
    source: "Source on GitHub",
    releases: "Releases",
    report: "Report a problem",
    language: "Language",
    credits: "Made by Francesco Carrella. Released under the GPLv3.",
  },

  /** At an address the site has no page for. */
  missing: { title: "This page doesn't exist.", home: "Go to the home page" },
};
