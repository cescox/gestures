import type { Copy } from ".";

export const ptBR: Copy = {
  title: "Gestures: gestos no trackpad e clique do meio para Mac",
  summary:
    "Com um gesto no trackpad, use qualquer atalho de teclado, inicie o Ditado, abra um app, controle a música, clique com o botão do meio e muito mais. Um app gratuito e de código aberto, na barra de menus do Mac.",
  socialPreview:
    "A janela do Gestures: três dedos tocam no desenho de um trackpad, e cada gesto tem uma linha com a ação que realiza.",

  download: "Baixar para Mac",
  send: "Enviar para o seu Mac",

  opening: {
    headline: "Seus gestos, as ações que você escolher.",
    homebrew: "ou instale com o Homebrew",
    note: "Não esqueça a barraca nem o café bom.",
    description:
      "Uma mão faz um gesto após o outro no trackpad de um MacBook, e cada um faz uma coisa diferente: inicia o Ditado, e uma nota se escreve sozinha; abre o navegador, abre um link em uma nova aba, fecha uma aba, reabre a aba e toca a música. Depois, o app Gestures se abre na tela do Mac, um gesto vazio recebe uma ação e a mão o faz: a janela da frente preenche a tela.",
  },

  howItWorks: {
    title: "Como funciona",
    pick: {
      title: "Escolha um gesto.",
      message: "Com três dedos ou mais, para que o cursor e a rolagem continuem como sempre.",
    },
    give: {
      title: "Defina uma ação para ele.",
      message:
        "Qualquer uma da lista, ou o app, o atalho ou a combinação de teclas que você quiser.",
    },
    use: { title: "Agora é só usar.", message: "Funciona na hora, em todos os apps." },
  },

  whatItDoes: {
    title: "O que você mais faz, a um gesto de distância.",
    lead: "Todo gesto começa vazio e faz o que você definir. No MacBook ou com um Magic Trackpad.",
    description:
      "Uma mão faz um gesto após o outro em um Magic Trackpad, e cada um aciona alguma coisa em um Mac: uma nota escrita por voz, um atalho de teclado, um link em uma nova aba, um modelo 3D que gira, uma música que toca, outro atalho de teclado, um app que se abre pelo Dock, um site e um atalho do app Atalhos.",
    keys: {
      title: "Use qualquer atalho de teclado",
      message: "Os que você usa o dia todo e os que vive esquecendo.",
    },
    voice: {
      title: "Escreva com a voz",
      message: "Inicie o Ditado do Mac onde quer que esteja escrevendo.",
      note: "Diga à Ana que o trem sai às nove.",
    },
    middleClick: {
      title: "Clique do meio",
      message: "O botão que o seu trackpad nunca teve. Abra um link em uma nova aba.",
    },
    middleDrag: {
      title: "Arrastar com botão do meio",
      message: "Gire e mova a vista em apps de 3D e CAD, sem mouse.",
    },
    music: {
      title: "Controle a música",
      message: "Dê play, pule a faixa ou mude o volume, seja qual for o app que estiver usando.",
    },
    open: {
      title: "Abra qualquer app ou site",
      message: "O que você quiser, na sua frente no mesmo instante.",
    },
    shortcuts: {
      title: "Execute seus atalhos",
      message: "Tudo o que você automatizou no app Atalhos, com um só gesto.",
    },
  },

  onlyWhenYouMeanIt: {
    title: "Detecção avançada de gestos, que sabe quando é para valer.",
    lead: "Digite, apoie as mãos, deixe um polegar no trackpad: nada acontece até você fazer um gesto.",
    note: "Ligar para o Antônio. E devolver a escada dele.",
    description:
      "Duas mãos digitam uma nota em um MacBook, com as palmas perto do trackpad. Depois, uma delas se apoia no trackpad e levanta os dedos, mas não o polegar. Nada acontece até ela fazer um gesto: o Ditado começa, e a nota continua por voz.",
    typing: {
      title: "Digitar não é um gesto.",
      message: "As palmas podem tocar no trackpad enquanto você escreve.",
    },
    resting: {
      title: "Apoiar a mão não é um gesto.",
      message: "Nem mesmo com todos os dedos no trackpad.",
    },
    thumb: {
      title: "Um polegar parado não conta.",
      message: "Os outros dedos funcionam como se ele não estivesse ali.",
    },
    gesture: {
      title: "Só conta o gesto que você faz.",
      message: "E funciona na hora, inclusive logo depois de digitar.",
    },
  },

  privacy: {
    title: "Uma única permissão, e nenhum cadastro.",
    permission: {
      title: "Para que ela serve",
      message:
        "O app usa a permissão Acessibilidade, chamada de Controle do Dispositivo e Acesso a Dados a partir do macOS 27, para ver seus gestos e para pressionar teclas ou clicar por você. Ele não lê o que você digita.",
    },
    account: {
      title: "Sem conta",
      message:
        "E sem nenhum servidor nosso. Se você permitir, o app pergunta ao GitHub uma vez por dia se saiu uma nova versão. Ele não envia nada sobre você nem sobre o seu Mac.",
    },
    ownGestures: {
      title: "Os gestos do seu Mac",
      message:
        "Eles continuam funcionando. Se o macOS já usa um gesto, o app diz qual ajuste desativar para o gesto ser seu.",
    },
    openSource: {
      title: "Código aberto",
      message:
        "Cada versão é compilada a partir do <a>repositório público</a>. O app é executado no App Sandbox e lê o trackpad pela API pública da Apple.",
    },
  },

  install: {
    title: "Escolha seu primeiro gesto.",
    lead: "Gratuito e de código aberto, para macOS 15 ou posterior.",
    download: "Download",
    unchecked:
      "Abra o arquivo e arraste o Gestures para Aplicativos. A Apple não verificou o app, por isso o macOS pede que você confirme na primeira vez:",
    steps: [
      "Abra o Gestures e clique em OK quando o macOS disser que a Apple não pôde verificar o app.",
      "Em Ajustes do Sistema › Privacidade e Segurança, clique em Abrir Mesmo Assim.",
      "Clique em Abrir Mesmo Assim de novo e confirme com o Touch ID ou a sua senha.",
    ],
    homebrew:
      "O Homebrew pede que você confie em um tap que ele não mantém, daí a segunda linha. Depois disso, o macOS abre o app sem perguntar.",
  },

  footer: {
    project: "Projeto",
    source: "Código no GitHub",
    releases: "Versões",
    report: "Relatar um problema",
    language: "Idioma",
    credits: "Criado por Francesco Carrella. Publicado sob a licença GPLv3.",
  },

  missing: { title: "Esta página não existe.", home: "Ir para a página inicial" },
};
