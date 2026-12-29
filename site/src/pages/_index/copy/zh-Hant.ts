import type { Copy } from ".";

export const zhHant: Copy = {
  title: "Gestures：Mac 觸控式軌跡板手勢與中鍵點按",
  summary:
    "用觸控式軌跡板手勢按下任何鍵盤快速鍵、啟動聽寫、打開 App、控制音樂、中鍵點按，還能做更多事。免費、開放原始碼的 Mac 選單列 App。",
  socialPreview:
    "Gestures 的視窗：三根手指在圖中的觸控式軌跡板上點一下，每個手勢各有一列，旁邊是它執行的動作。",

  download: "下載 Mac 版",
  send: "傳送到你的 Mac",

  opening: {
    headline: "你的手勢，\u200b動作由你決定。",
    homebrew: "或用 Homebrew 安裝",
    note: "別忘了帶帳篷，還有好咖啡。",
    description:
      "一隻手在 MacBook 的觸控式軌跡板上接連做出手勢，每個手勢各做一件事：啟動聽寫，備忘錄裡自動出現文字；打開瀏覽器，以新標籤頁打開連結，關閉一個標籤頁，再重新打開它，然後播放音樂。接著，Mac 螢幕上打開了 Gestures App，一個空白的手勢有了動作，手隨即做出這個手勢：最前面的視窗填滿了螢幕。",
  },

  howItWorks: {
    title: "使用方式",
    pick: {
      title: "選一個手勢。",
      message: "手勢都用三指以上，移動指標和捲動的方式照舊。",
    },
    give: {
      title: "給它一個動作。",
      message: "可以從列表裡選，也可以是任何 App、捷徑，或你自己的組合鍵。",
    },
    use: { title: "然後直接用。", message: "馬上生效，在每個 App 裡都能用。" },
  },

  whatItDoes: {
    title: "最常做的事，\u200b一個手勢就搞定。",
    lead: "每個手勢一開始都是空白的，你給它什麼動作，它就做什麼。用 MacBook 可以，搭配巧控板（Magic Trackpad）也可以。",
    description:
      "一隻手在巧控板上接連做出手勢，每個手勢都讓 Mac 做一件事：用語音寫下一則備忘錄、按下鍵盤快速鍵、以新標籤頁打開連結、轉動 3D 模型、播放音樂、按下另一組鍵盤快速鍵、從 Dock 打開 App、打開網站，以及執行捷徑。",
    keys: {
      title: "按下任何鍵盤快速鍵",
      message: "整天都在用的，還有老是記不住的。",
    },
    voice: {
      title: "用說的就能寫",
      message: "不管在哪裡輸入文字，都能啟動 Mac 的聽寫。",
      note: "跟小安說，火車是九點的。",
    },
    middleClick: {
      title: "中鍵點按",
      message: "觸控式軌跡板一直沒有的那顆按鍵。以新標籤頁打開連結。",
    },
    middleDrag: {
      title: "中鍵拖移",
      message: "在 3D 和 CAD App 裡旋轉、平移畫面，不用滑鼠。",
    },
    music: {
      title: "控制音樂",
      message: "播放、換歌、調音量，不管你正在用哪個 App。",
    },
    open: {
      title: "打開任何 App 或網站",
      message: "需要哪一個，馬上就在眼前。",
    },
    shortcuts: {
      title: "執行你的捷徑",
      message: "你設定好的自動化操作，一個手勢就能啟動。",
    },
  },

  onlyWhenYouMeanIt: {
    title: "先進的手勢偵測，\u200b知道你什麼時候\u200b是真的在做手勢。",
    lead: "打字、手靠在觸控式軌跡板上、拇指一直放著：只要你沒做手勢，就什麼都不會發生。",
    note: "問阿明能不能載我一程。還有，要把梯子還回去。",
    description:
      "兩隻手在 MacBook 上輸入一則備忘錄，手掌就在觸控式軌跡板旁邊。接著一隻手靠在觸控式軌跡板上，抬起了其他手指，拇指還留在上面。什麼都沒發生，直到這隻手做出手勢：聽寫啟動，備忘錄接著用語音寫下去。",
    typing: {
      title: "打字不算手勢。",
      message: "寫東西時，手掌碰到觸控式軌跡板也沒關係。",
    },
    resting: {
      title: "手放著不動，不算手勢。",
      message: "五根手指全都放著也不算。",
    },
    thumb: {
      title: "一直放著的拇指不算數。",
      message: "其他手指照常使用，就當拇指不在。",
    },
    gesture: {
      title: "真正做出手勢才算。",
      message: "而且馬上生效，剛打完字也一樣。",
    },
  },

  privacy: {
    title: "只要一項權限，\u200b什麼都不用註冊。",
    permission: {
      title: "權限的用途",
      message:
        "這款 App 使用「輔助使用」權限（從 macOS 27 起稱為「裝置控制和資料取用」）來偵測你的手勢，並替你按下按鍵或點按。它不會讀取你輸入的內容。",
    },
    account: {
      title: "沒有帳號",
      message:
        "也沒有我們的伺服器。如果你允許，App 會每天向 GitHub 查詢一次有沒有新版本。它不會傳送任何關於你或你的 Mac 的資訊。",
    },
    ownGestures: {
      title: "Mac 內建的手勢",
      message:
        "照常運作。如果 macOS 已經在用某個手勢，App 會告訴你關閉哪項設定，就能把這個手勢改成你要的用途。",
    },
    openSource: {
      title: "開放原始碼",
      message:
        "每個版本都是從<a>公開的程式碼儲存庫</a>建置而成。App 在 App Sandbox 中執行，透過 Apple 的公開 API 讀取觸控式軌跡板。",
    },
  },

  install: {
    title: "來選你的\u200b第一個手勢。",
    lead: "免費、開放原始碼，適用於 macOS 15 或以上版本。",
    download: "下載",
    unchecked:
      "打開下載的檔案，將 Gestures 拖到「應用程式」。Apple 沒有檢查過這個 App，所以第一次打開時，macOS 會請你確認：",
    steps: [
      "打開 Gestures，在 macOS 表示無法驗證它時，按一下「完成」。",
      "在「系統設定」›「隱私權與安全性」中，按一下「強制打開」。",
      "再按一下「強制打開」，然後用 Touch ID 或密碼確認。",
    ],
    homebrew:
      "Homebrew 會要求你信任一個不是由它維護的 tap，所以才有第二行指令。之後 macOS 會直接打開 App，不再詢問。",
  },

  footer: {
    project: "專案",
    source: "GitHub 上的原始碼",
    releases: "發行版本",
    report: "回報問題",
    language: "語言",
    credits: "由 Francesco Carrella 製作。以 GPLv3 授權條款發布。",
  },

  missing: { title: "這個頁面不存在。", home: "前往首頁" },
};
