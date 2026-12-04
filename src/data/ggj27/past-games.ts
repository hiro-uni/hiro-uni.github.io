export interface PastGame {
  title: string;
  genre: string;
  description: string;
  image: string;
  url: string;
}

// Descriptions and destinations: https://globalgamejam.org/group/31042/games
const pastGamesByLang: Record<"ja" | "en", PastGame[]> = {
  ja: [
    {
      title: "カックンパックン",
      genre: "パズル",
      description:
        "同じ表情の顔をつなげて、最後のひとつに。マスクを使って、ドラッグ＆ドロップで挑む謎解きパズル。",
      image: "kakkun.png",
      url: "https://globalgamejam.org/games/2026/kackun-packskatsukunhatsukun-0",
    },
    {
      title: "なりきり脱出ゲーム",
      genre: "脱出ゲーム",
      description:
        "うさぎやうしの仮面を被って動物の目線になりきり、時計が12時を指す前に迷路の出口へ。",
      image: "narikiri.png",
      url: "https://globalgamejam.org/games/2026/narikirituochukemu-9",
    },
    {
      title: "黴菌魂 (バイキンダマシイ)",
      genre: "アクション",
      description: "ちびウイルスたちで自分をマスクして、しぶとく生き残ろう。",
      image: "baikin-damashi.png",
      url: "https://globalgamejam.org/games/2026/peijunhun-4",
    },
  ],
  en: [
    {
      title: "Kackun Packun",
      genre: "Puzzle",
      description:
        "Connect matching facial expressions until only one remains—a puzzle game using masks and drag-and-drop mechanics.",
      image: "kakkun.png",
      url: "https://globalgamejam.org/games/2026/kackun-packskatsukunhatsukun-0",
    },
    {
      title: "Narikiri Escape Game",
      genre: "Escape Game",
      description:
        "Put on rabbit and cow masks to see the world from an animal’s perspective, and find your way out of the maze before the clock strikes 12.",
      image: "narikiri.png",
      url: "https://globalgamejam.org/games/2026/narikirituochukemu-9",
    },
    {
      title: "Baikin Damashii (Germ Spirit)",
      genre: "Action",
      description:
        "Mask yourself with tiny viruses and fight to survive against the odds.",
      image: "baikin-damashi.png",
      url: "https://globalgamejam.org/games/2026/peijunhun-4",
    },
  ],
};

export function getPastGames(lang: "ja" | "en"): PastGame[] {
  return pastGamesByLang[lang];
}
