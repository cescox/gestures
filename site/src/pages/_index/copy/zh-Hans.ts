import type { Copy } from ".";

export const zhHans: Copy = {
  title: "Gestures：Mac 触控板手势与中键点按",
  summary:
    "用触控板手势按下任意键盘快捷键、开始听写、打开 App、控制音乐、中键点按，还能做更多。免费、开源的 Mac 菜单栏 App。",
  socialPreview:
    "Gestures 的窗口：三根手指轻点图中的触控板，每个手势各占一行，旁边是它执行的操作。",

  download: "下载 Mac 版",
  send: "发送到你的 Mac",

  opening: {
    headline: "你的手势，\u200b操作由你选。",
    homebrew: "或用 Homebrew 安装",
    note: "别忘了带帐篷，还有好咖啡。",
    description:
      "一只手在 MacBook 的触控板上接连做出手势，每个手势做一件不同的事：开始听写，备忘录里自动出现文字；打开浏览器，在新标签页中打开链接，关闭一个标签页，再把它重新打开，然后播放音乐。接着，Mac 屏幕上打开了 Gestures App，一个空着的手势有了操作，手随即做出这个手势：最前面的窗口填满了屏幕。",
  },

  howItWorks: {
    title: "使用方法",
    pick: {
      title: "选一个手势。",
      message: "用三根或更多手指，所以移动指针和滚动都和原来一样。",
    },
    give: {
      title: "为它指定一个操作。",
      message: "可以从列表里选，也可以是任意 App、快捷指令或你自己的按键组合。",
    },
    use: { title: "然后直接用。", message: "马上生效，在每个 App 里都能用。" },
  },

  whatItDoes: {
    title: "最常做的事，\u200b一个手势就好。",
    lead: "每个手势一开始都没有操作，你指定什么，它就做什么。在 MacBook 上能用，配合妙控板也能用。",
    description:
      "一只手在妙控板上接连做出手势，每个手势都让 Mac 做一件事：用语音写下一条备忘录、按下键盘快捷键、在新标签页中打开链接、转动 3D 模型、播放音乐、按下另一个键盘快捷键、从程序坞打开 App、打开网站，以及运行快捷指令。",
    keys: {
      title: "按下任意键盘快捷键",
      message: "整天都在用的，还有总也记不住的。",
    },
    voice: {
      title: "用语音输入文字",
      message: "无论在哪里写，都能开始 Mac 的听写。",
      note: "告诉小雨，火车是九点的。",
    },
    middleClick: {
      title: "中键点按",
      message: "触控板一直没有的那个按键。在新标签页中打开链接。",
    },
    middleDrag: {
      title: "中键拖移",
      message: "在 3D 和 CAD App 里旋转、平移视图，不用鼠标。",
    },
    music: {
      title: "控制音乐",
      message: "播放、切歌、调音量，不管你正在用哪个 App。",
    },
    open: {
      title: "打开任意 App 或网站",
      message: "想用哪个，马上就出现在眼前。",
    },
    shortcuts: {
      title: "运行你的快捷指令",
      message: "你设好的自动化，一个动作就能启动。",
    },
  },

  onlyWhenYouMeanIt: {
    title: "先进的手势检测，\u200b分得清你是不是\u200b真想做手势。",
    lead: "打字、把手搭在触控板上、拇指一直放着：只要你没做手势，就什么都不会发生。",
    note: "问小马能不能捎我一程。顺便把梯子还回去。",
    description:
      "两只手在 MacBook 上键入一条备忘录，手掌就在触控板旁边。随后一只手搭在触控板上，抬起手指，只把拇指留在上面。什么都没有发生，直到这只手做出手势：听写开始，备忘录接着用语音写下去。",
    typing: {
      title: "打字不算手势。",
      message: "写东西时，手掌碰到触控板也没关系。",
    },
    resting: {
      title: "手搭在上面不算手势。",
      message: "五根手指全放着也不算。",
    },
    thumb: {
      title: "一直放着的拇指不算数。",
      message: "其他手指照常使用，就当拇指不在。",
    },
    gesture: {
      title: "真正做出手势才算。",
      message: "而且马上生效，刚打完字也一样。",
    },
  },

  privacy: {
    title: "只需一项权限，\u200b什么都不用注册。",
    permission: {
      title: "权限的用途",
      message:
        "这款 App 使用“无障碍”权限（从 macOS 27 起称为“设备控制和数据访问”）来识别你的手势，并替你按键或点按。它不会读取你键入的内容。",
    },
    account: {
      title: "没有账户",
      message:
        "我们也不设服务器。如果你允许，App 会每天向 GitHub 查询一次有没有新版本。它不会发送任何关于你或你的 Mac 的信息。",
    },
    ownGestures: {
      title: "Mac 自带的手势",
      message:
        "照常可用。如果某个手势已被 macOS 占用，App 会告诉你该关闭哪项设置，好让你自己使用这个手势。",
    },
    openSource: {
      title: "开放源代码",
      message:
        "每个版本都由<a>公开的代码仓库</a>构建。App 在 App Sandbox 中运行，通过 Apple 的公开 API 读取触控板。",
    },
  },

  install: {
    title: "选择你的\u200b第一个手势。",
    lead: "免费、开源，适用于 macOS 15 或更高版本。",
    download: "下载",
    unchecked:
      "打开下载的文件，将 Gestures 拖到“应用程序”。Apple 没有检查过这个 App，所以第一次打开时，macOS 会请你确认：",
    steps: [
      "打开 Gestures，在 macOS 提示无法验证它时，点按“完成”。",
      "在“系统设置”›“隐私与安全”中，点按“仍要打开”。",
      "再次点按“仍要打开”，然后使用触控 ID 或密码确认。",
    ],
    homebrew:
      "Homebrew 会要求你信任一个不由它维护的 tap，所以需要第二行命令。之后 macOS 会直接打开 App，不再询问。",
  },

  footer: {
    project: "项目",
    source: "GitHub 上的源代码",
    releases: "所有版本",
    report: "报告问题",
    language: "语言",
    credits: "由 Francesco Carrella 制作。以 GPLv3 许可证发布。",
  },

  missing: { title: "此页面不存在。", home: "前往首页" },
};
