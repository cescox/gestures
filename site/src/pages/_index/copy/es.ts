import type { Copy } from ".";

export const es: Copy = {
  title: "Gestures: gestos del trackpad y clic central para Mac",
  summary:
    "Con un gesto en el trackpad puedes usar cualquier atajo de teclado, iniciar el dictado, abrir una app, controlar la música, hacer clic central y mucho más. Una app gratuita y de código abierto, en la barra de menús del Mac.",
  socialPreview:
    "La ventana de Gestures: tres dedos tocan el dibujo de un trackpad, y cada gesto tiene una fila con la acción que realiza.",

  download: "Descargar para Mac",
  send: "Enviar a tu Mac",

  opening: {
    headline: "Tus gestos, las acciones que tú elijas.",
    homebrew: "o instálala con Homebrew",
    note: "No olvides la tienda de campaña ni el café bueno.",
    description:
      "Una mano hace un gesto tras otro en el trackpad de un MacBook, y cada uno hace algo distinto: inicia el dictado, y una nota se escribe sola; abre el navegador, abre un enlace en una pestaña nueva, cierra una pestaña, la vuelve a abrir y pone la música. Luego se abre la app Gestures en la pantalla del Mac, un gesto vacío recibe una acción y la mano lo hace: la ventana de delante llena la pantalla.",
  },

  howItWorks: {
    title: "Cómo funciona",
    pick: {
      title: "Elige un gesto.",
      message: "Con tres dedos o más, para que el puntero y el desplazamiento sigan como siempre.",
    },
    give: {
      title: "Asígnale una acción.",
      message: "Cualquiera de la lista, o la app, el atajo o la combinación de teclas que quieras.",
    },
    use: { title: "Y ya puedes usarlo.", message: "Funciona al momento, en todas las apps." },
  },

  whatItDoes: {
    title: "Lo que más haces, a un gesto de distancia.",
    lead: "Todos los gestos empiezan vacíos, y cada uno hace lo que tú le asignes. En un MacBook o con un Magic Trackpad.",
    description:
      "Una mano hace un gesto tras otro en un Magic Trackpad, y cada uno pone algo en marcha en un Mac: una nota que se escribe con la voz, un atajo de teclado, un enlace en una pestaña nueva, un modelo 3D que gira, música que suena, otro atajo de teclado, una app que se abre desde el Dock, un sitio web y un atajo de la app Atajos.",
    keys: {
      title: "Usa cualquier atajo de teclado",
      message: "Los que usas todo el día y los que nunca recuerdas.",
    },
    voice: {
      title: "Escribe con la voz",
      message: "Inicia el dictado del Mac, en cualquier sitio donde escribas.",
      note: "Dile a Ana que el tren sale a las nueve.",
    },
    middleClick: {
      title: "Clic central",
      message: "El botón que tu trackpad nunca tuvo. Abre un enlace en una pestaña nueva.",
    },
    middleDrag: {
      title: "Arrastre central",
      message: "Gira y desplaza la vista en apps de 3D y CAD, solo con el trackpad.",
    },
    music: {
      title: "Controla la música",
      message: "Ponla, cambia de canción o ajusta el volumen, uses la app que uses.",
    },
    open: {
      title: "Abre apps y sitios web",
      message: "Lo que necesitas, delante de ti al momento.",
    },
    shortcuts: {
      title: "Ejecuta tus atajos",
      message: "Lo que hayas automatizado en la app Atajos, con un solo gesto.",
    },
  },

  onlyWhenYouMeanIt: {
    title: "Detección avanzada de gestos: sabe cuándo los haces a propósito.",
    lead: "Escribe, apoya las manos, deja un pulgar en el trackpad: no pasa nada hasta que haces un gesto.",
    note: "Llamar hoy a Antonio. Y devolverle la escalera.",
    description:
      "Dos manos escriben una nota en un MacBook, con las palmas junto al trackpad. Luego una se apoya en el trackpad y levanta los dedos, pero no el pulgar. No pasa nada hasta que hace un gesto: se inicia el dictado, y la nota sigue con la voz.",
    typing: {
      title: "Escribir no es un gesto.",
      message: "Las palmas pueden tocar el trackpad mientras escribes.",
    },
    resting: {
      title: "Apoyar la mano no es un gesto.",
      message: "Ni siquiera con todos los dedos.",
    },
    thumb: {
      title: "Un pulgar apoyado no cuenta.",
      message: "Los demás dedos funcionan como si no estuviera.",
    },
    gesture: {
      title: "Solo cuenta el gesto que haces.",
      message: "Y funciona al momento, incluso justo después de escribir.",
    },
  },

  privacy: {
    title: "Un solo permiso y sin registro.",
    permission: {
      title: "Para qué sirve",
      message:
        "La app usa el permiso de Accesibilidad, que desde macOS 27 se llama “Control de dispositivos y acceso a datos”, para ver tus gestos y para pulsar teclas o hacer clic por ti. No lee lo que escribes.",
    },
    account: {
      title: "Sin cuenta",
      message:
        "Y sin servidores nuestros. Si se lo permites, la app pregunta a GitHub una vez al día si hay una versión nueva. No envía nada sobre ti ni sobre tu Mac.",
    },
    ownGestures: {
      title: "Los gestos de tu Mac",
      message:
        "Siguen funcionando. Si macOS ya usa un gesto, la app te dice qué ajuste desactivar para hacerlo tuyo.",
    },
    openSource: {
      title: "Código abierto",
      message:
        "Cada versión se compila a partir del <a>repositorio público</a>. La app se ejecuta en la App Sandbox y lee el trackpad con la API pública de Apple.",
    },
  },

  install: {
    title: "Elige tu primer gesto.",
    lead: "Gratuita y de código abierto, para macOS 15 o posterior.",
    download: "Descarga",
    unchecked:
      "Abre el archivo y arrastra Gestures a Aplicaciones. Apple no ha revisado la app, así que la primera vez macOS te pide confirmación:",
    steps: [
      "Abre Gestures y, cuando macOS indique que Apple no ha podido verificar la app, haz clic en “Aceptar” (“Listo” en Latinoamérica).",
      "En Ajustes del Sistema (o Configuración del Sistema) › Privacidad y seguridad, haz clic en “Abrir igualmente” (o “Abrir de todos modos”).",
      "Vuelve a hacer clic en ese mismo botón y confirma con Touch ID o con tu contraseña.",
    ],
    homebrew:
      "Homebrew te pide que confíes en un tap que no es suyo; de ahí la segunda línea. Después, macOS abre la app sin preguntar.",
  },

  footer: {
    project: "Proyecto",
    source: "Código en GitHub",
    releases: "Versiones",
    report: "Informar de un problema",
    language: "Idioma",
    credits: "Creada por Francesco Carrella. Publicada bajo la licencia GPLv3.",
  },

  missing: { title: "Esta página no existe.", home: "Ir a la página de inicio" },
};
