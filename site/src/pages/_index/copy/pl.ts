import type { Copy } from ".";

export const pl: Copy = {
  title: "Gestures: gesty gładzika i środkowy przycisk myszy na Macu",
  summary:
    "Jednym gestem na gładziku użyjesz dowolnego skrótu klawiszowego, uruchomisz Dyktowanie, otworzysz aplikację, włączysz muzykę, klikniesz środkowym przyciskiem i nie tylko. Bezpłatna aplikacja open source na pasku menu Maca.",
  socialPreview:
    "Okno aplikacji Gestures: trzy palce stukają w narysowany gładzik, a każdy gest ma wiersz z czynnością, którą wykonuje.",

  download: "Pobierz na Maca",
  send: "Wyślij na swojego Maca",

  opening: {
    headline: "Twoje gesty. Ty wybierasz, co robią.",
    homebrew: "lub zainstaluj przez Homebrew",
    note: "Nie zapomnij o namiocie i dobrej kawie.",
    description:
      "Dłoń na gładziku MacBooka wykonuje gest za gestem, a każdy robi co innego: uruchamia Dyktowanie i notatka pisze się sama; otwiera przeglądarkę, otwiera łącze w nowej karcie, zamyka kartę, przywraca ją i włącza muzykę. Potem na ekranie Maca otwiera się aplikacja Gestures, pusty gest dostaje czynność, a dłoń go wykonuje: okno na wierzchu wypełnia ekran.",
  },

  howItWorks: {
    title: "Jak to działa",
    pick: {
      title: "Wybierz gest.",
      message: "Co najmniej trzema palcami, więc wskazywanie i przewijanie działają jak dotąd.",
    },
    give: {
      title: "Przypisz mu czynność.",
      message: "Dowolną z listy albo własną: aplikację, skrót lub kombinację klawiszy.",
    },
    use: { title: "I po prostu go używaj.", message: "Działa od razu, w każdej aplikacji." },
  },

  whatItDoes: {
    title: "To, co robisz najczęściej, jednym gestem.",
    lead: "Każdy gest jest na początku pusty i robi to, co mu przypiszesz. Na MacBooku lub na gładziku Magic Trackpad.",
    description:
      "Dłoń wykonuje na gładziku Magic Trackpad gest za gestem, a każdy uruchamia coś na Macu: notatkę pisaną głosem, skrót klawiszowy, łącze w nowej karcie, obracający się model 3D, muzykę, kolejny skrót klawiszowy, aplikację otwieraną z Docka, witrynę i skrót z aplikacji Skróty.",
    keys: {
      title: "Używaj dowolnych skrótów klawiszowych",
      message: "Tych, które przydają się cały dzień, i tych, których nigdy nie pamiętasz.",
    },
    voice: {
      title: "Pisz głosem",
      message: "Uruchom Dyktowanie na Macu wszędzie tam, gdzie piszesz.",
      note: "Powiedz Ani, że pociąg jest o dziewiątej.",
    },
    middleClick: {
      title: "Środkowy przycisk",
      message: "Ten, którego gładzik nigdy nie miał. Otwórz łącze w nowej karcie.",
    },
    middleDrag: {
      title: "Przeciąganie środkowym",
      message: "Obracaj i przesuwaj widok w aplikacjach 3D i CAD, bez myszy.",
    },
    music: {
      title: "Steruj muzyką",
      message: "Odtwarzaj, przeskakuj utwory i zmieniaj głośność z każdej aplikacji.",
    },
    open: {
      title: "Otwieraj aplikacje i strony",
      message: "To, czego potrzebujesz, od razu masz przed sobą.",
    },
    shortcuts: {
      title: "Uruchamiaj swoje skróty",
      message: "Cokolwiek masz zautomatyzowane, wystarczy jeden ruch.",
    },
  },

  onlyWhenYouMeanIt: {
    title: "Zaawansowane rozpoznawanie gestów, które wie, co robisz celowo.",
    lead: "Pisz, opieraj dłonie, zostawiaj kciuk na gładziku: nic się nie dzieje, dopóki nie wykonasz gestu.",
    note: "Zapytaj Marka o auto. I oddaj drabinę.",
    description:
      "Dwie dłonie piszą notatkę na MacBooku, oparte tuż przy gładziku. Potem jedna spoczywa na gładziku i unosi palce, ale nie kciuk. Nic się nie dzieje, dopóki nie wykona gestu: uruchamia się Dyktowanie, a dalszy ciąg notatki powstaje już przez dyktowanie.",
    typing: {
      title: "Pisanie to nie gest.",
      message: "Gdy piszesz, dłonie mogą dotykać gładzika.",
    },
    resting: {
      title: "Oparta dłoń to nie gest.",
      message: "Nawet gdy wszystkie palce leżą na gładziku.",
    },
    thumb: {
      title: "Kciuk na gładziku się nie liczy.",
      message: "Pozostałe palce działają tak, jakby go nie było.",
    },
    gesture: {
      title: "Liczy się tylko Twój gest.",
      message: "I działa od razu, nawet tuż po pisaniu.",
    },
  },

  privacy: {
    title: "Jedno uprawnienie i żadnej rejestracji.",
    permission: {
      title: "Do czego służy",
      message:
        "Aplikacja korzysta z uprawnienia „Dostępność”, od macOS 27 nazywanego „Sterowanie urządzeniami i dostęp do danych”, aby widzieć Twoje gesty oraz naciskać klawisze lub klikać za Ciebie. Nie czyta tego, co piszesz.",
    },
    account: {
      title: "Bez konta",
      message:
        "I bez naszego serwera. Jeśli na to pozwolisz, aplikacja raz dziennie sprawdza na GitHubie, czy jest nowa wersja. Nie wysyła żadnych informacji o Tobie ani o Twoim Macu.",
    },
    ownGestures: {
      title: "Gesty Twojego Maca",
      message:
        "Nadal działają. Jeśli macOS używa już danego gestu, aplikacja powie Ci, które ustawienie wyłączyć, żeby był Twój.",
    },
    openSource: {
      title: "Open source",
      message:
        "Każda wersja powstaje z <a>publicznego repozytorium</a>. Aplikacja działa w App Sandbox i odczytuje dane z gładzika przez publiczne API Apple.",
    },
  },

  install: {
    title: "Wybierz swój pierwszy gest.",
    lead: "Bezpłatna aplikacja open source na macOS 15 lub nowszy.",
    download: "Pobierz",
    unchecked:
      "Otwórz plik i przeciągnij Gestures do folderu Aplikacje. Apple nie sprawdziło tej aplikacji, więc za pierwszym razem macOS prosi o potwierdzenie:",
    steps: [
      "Otwórz Gestures i wybierz „Gotowe”, gdy macOS poinformuje, że nie może zweryfikować aplikacji.",
      "Otwórz Ustawienia systemowe › Prywatność i ochrona i wybierz „Otwórz mimo to”.",
      "Jeszcze raz wybierz „Otwórz mimo to” i potwierdź, używając Touch ID lub hasła.",
    ],
    homebrew:
      "Homebrew wymaga potwierdzenia, że ufasz repozytorium (tap), którego sam nie prowadzi, stąd drugi wiersz. Potem macOS otwiera aplikację bez pytania.",
  },

  footer: {
    project: "Projekt",
    source: "Kod źródłowy na GitHubie",
    releases: "Wersje",
    report: "Zgłoś problem",
    language: "Język",
    credits: "Autor: Francesco Carrella. Udostępniono na licencji GPLv3.",
  },

  missing: { title: "Ta strona nie istnieje.", home: "Przejdź do strony głównej" },
};
