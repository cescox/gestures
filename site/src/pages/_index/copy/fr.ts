import type { Copy } from ".";

export const fr: Copy = {
  title: "Gestures : gestes du trackpad et clic central pour Mac",
  summary:
    "D’un geste sur le trackpad, utilisez n’importe quel raccourci clavier, lancez la dictée, ouvrez une app, contrôlez votre musique, faites un clic central, et bien plus encore. Une app gratuite et open source, dans la barre des menus de votre Mac.",
  socialPreview:
    "La fenêtre de Gestures : trois doigts touchent le dessin d’un trackpad, et chaque geste a sa ligne, avec l’action qu’il déclenche.",

  download: "Télécharger pour Mac",
  send: "Envoyer vers votre Mac",

  opening: {
    headline: "Vos gestes, les actions de votre choix.",
    homebrew: "ou installez-la avec Homebrew",
    note: "N’oublie pas la tente et le bon café.",
    description:
      "Une main enchaîne les gestes sur le trackpad d’un MacBook, et chacun fait autre chose : il lance la dictée, et une note s’écrit toute seule ; il ouvre le navigateur, ouvre un lien dans un nouvel onglet, ferme un onglet, le rouvre et lance la musique. Puis l’app Gestures s’ouvre sur l’écran du Mac, un geste encore libre reçoit une action, et la main le fait : la fenêtre au premier plan remplit l’écran.",
  },

  howItWorks: {
    title: "Comment ça marche",
    pick: {
      title: "Choisissez un geste.",
      message: "Avec trois doigts ou plus : le pointage et le défilement ne changent pas.",
    },
    give: {
      title: "Attribuez-lui une action.",
      message:
        "Une action de la liste, ou l’app, le raccourci ou la combinaison de touches de votre choix.",
    },
    use: {
      title: "Il ne reste plus qu’à le faire.",
      message: "Ça marche tout de suite, dans toutes les apps.",
    },
  },

  whatItDoes: {
    title: "Ce que vous faites le plus, en un seul geste.",
    lead: "Au départ, tous les gestes sont libres : chacun fait ce que vous décidez. Sur un MacBook, ou avec un Magic Trackpad.",
    description:
      "Une main enchaîne les gestes sur un Magic Trackpad, et chacun déclenche quelque chose sur un Mac : une note qui s’écrit à la voix, un raccourci clavier, un lien dans un nouvel onglet, un modèle 3D qui tourne, de la musique, un autre raccourci clavier, une app qui s’ouvre depuis le Dock, un site web et un raccourci de l’app Raccourcis.",
    keys: {
      title: "Utilisez n’importe quel raccourci clavier",
      message: "Ceux qui vous servent toute la journée, et ceux que vous ne retenez jamais.",
    },
    voice: {
      title: "Écrivez à la voix",
      message: "Lancez la dictée de votre Mac, où que vous écriviez.",
      note: "Dis à Anna que le train est à neuf heures.",
    },
    middleClick: {
      title: "Clic central",
      message: "Le bouton que votre trackpad n’a jamais eu. Ouvrez un lien dans un nouvel onglet.",
    },
    middleDrag: {
      title: "Glissement central",
      message: "Faites pivoter et déplacez la vue dans les apps de 3D et de CAO, sans souris.",
    },
    music: {
      title: "Contrôlez votre musique",
      message: "Lancez-la, changez de morceau ou réglez le volume, quelle que soit l’app ouverte.",
    },
    open: {
      title: "Ouvrez une app ou un site",
      message: "Ce qu’il vous faut, aussitôt devant vous.",
    },
    shortcuts: {
      title: "Exécutez vos raccourcis",
      message: "Tout ce que vous avez automatisé dans l’app Raccourcis, lancé d’un geste.",
    },
  },

  onlyWhenYouMeanIt: {
    title: "Une détection avancée, qui reconnaît les gestes voulus.",
    lead: "Écrivez, posez les mains, laissez traîner un pouce : rien ne se passe tant que vous ne faites pas un geste.",
    note: "Appeler Marc ce soir. Et lui rendre son échelle.",
    description:
      "Deux mains écrivent une note sur un MacBook, les paumes près du trackpad. L’une se pose ensuite sur le trackpad, puis lève les doigts, mais pas le pouce. Rien ne se passe, jusqu’à ce qu’elle fasse un geste : la dictée démarre, et la note continue à la voix.",
    typing: {
      title: "Écrire n’est pas un geste.",
      message: "Vos paumes peuvent toucher le trackpad pendant que vous écrivez.",
    },
    resting: {
      title: "Une main posée n’est pas un geste.",
      message: "Même avec tous les doigts sur le trackpad.",
    },
    thumb: {
      title: "Un pouce oublié ne compte pas.",
      message: "Les autres doigts fonctionnent comme s’il n’était pas là.",
    },
    gesture: {
      title: "Seul un vrai geste compte.",
      message: "Et il est reconnu tout de suite, même si vous venez d’écrire.",
    },
  },

  privacy: {
    title: "Une seule autorisation, et aucune inscription.",
    permission: {
      title: "À quoi elle sert",
      message:
        "L’app utilise l’autorisation « Accessibilité », appelée « Contrôle de l’appareil et accès aux données » à partir de macOS 27, pour voir vos gestes et pour appuyer sur des touches ou cliquer à votre place. Elle ne lit pas ce que vous écrivez.",
    },
    account: {
      title: "Aucun compte",
      message:
        "Et aucun serveur de notre côté. Si vous l’y autorisez, l’app demande une fois par jour à GitHub si une nouvelle version est sortie. Elle n’envoie aucune information sur vous ni sur votre Mac.",
    },
    ownGestures: {
      title: "Les gestes de votre Mac",
      message:
        "Ils continuent de fonctionner. Si macOS utilise déjà un geste, l’app vous indique quel réglage désactiver pour en faire le vôtre.",
    },
    openSource: {
      title: "Open source",
      message:
        "Chaque version est compilée à partir du <a>dépôt public</a>. L’app s’exécute dans l’App Sandbox et accède au trackpad par l’API publique d’Apple.",
    },
  },

  install: {
    title: "Choisissez votre premier geste.",
    lead: "Gratuite et open source, pour macOS 15 ou ultérieur.",
    download: "Téléchargement",
    unchecked:
      "Ouvrez le fichier et faites glisser Gestures dans le dossier Applications. Apple n’a pas vérifié l’app, et macOS vous demande donc de confirmer la première fois :",
    steps: [
      "Ouvrez Gestures et cliquez sur « Terminé » quand macOS indique qu’Apple n’a pas pu vérifier l’app.",
      "Dans Réglages Système › Confidentialité et sécurité, cliquez sur « Ouvrir quand même ».",
      "Cliquez de nouveau sur « Ouvrir quand même » et confirmez avec Touch ID ou votre mot de passe.",
    ],
    homebrew:
      "Homebrew vous demande de faire confiance à un tap qu’il ne gère pas, d’où la deuxième ligne. macOS ouvre ensuite l’app sans rien demander.",
  },

  footer: {
    project: "Projet",
    source: "Code source sur GitHub",
    releases: "Versions",
    report: "Signaler un problème",
    language: "Langue",
    credits: "Créée par Francesco Carrella. Distribuée sous licence GPLv3.",
  },

  missing: { title: "Cette page n’existe pas.", home: "Aller à la page d’accueil" },
};
