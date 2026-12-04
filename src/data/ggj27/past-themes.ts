export type PastThemeIcon =
  | "mask"
  | "bubble"
  | "laugh"
  | "roots"
  | "duality"
  | "lost-found"
  | "repair"
  | "home"
  | "transmission"
  | "waves"
  | "ritual"
  | "what-now"
  | "perception"
  | "heartbeat"
  | "ouroboros"
  | "extinction"
  | "deception"
  | "problems";

export interface PastTheme {
  year: number;
  title: string;
  ja: string;
  tone: "yellow" | "blue" | "pink" | "mint";
  badge?: string;
  badgeEn?: string;
  badgeIcon?: string;
  badgeTone?: "coral" | "blue";
  isLong?: boolean;
  icon: PastThemeIcon;
}

export const pastThemes: PastTheme[] = [
  {
    year: 2026,
    title: "Mask",
    ja: "マスク / 仮面",
    tone: "yellow",
    icon: "mask",
  },
  {
    year: 2025,
    title: "Bubble",
    ja: "バブル / 泡",
    tone: "blue",
    icon: "bubble",
  },
  {
    year: 2024,
    title: "Make Me Laugh",
    ja: "私を笑わせて",
    tone: "pink",
    icon: "laugh",
  },
  {
    year: 2023,
    title: "Roots",
    ja: "根・ルーツ",
    tone: "mint",
    icon: "roots",
  },
  {
    year: 2022,
    title: "Duality",
    ja: "二面性 / 二重性",
    tone: "yellow",
    icon: "duality",
  },
  {
    year: 2021,
    title: "Lost and Found",
    ja: "なくしたもの・見つけたもの",
    tone: "blue",
    icon: "lost-found",
  },
  {
    year: 2020,
    title: "Repair",
    ja: "修理 / 修復",
    tone: "pink",
    icon: "repair",
  },
  {
    year: 2019,
    title: "What home means to you",
    ja: "あなたにとって「家」とは",
    tone: "mint",
    isLong: true,
    icon: "home",
  },
  {
    year: 2018,
    title: "Transmission",
    ja: "伝達 / 伝播",
    tone: "yellow",
    icon: "transmission",
  },
  {
    year: 2017,
    title: "Waves",
    ja: "波",
    tone: "blue",
    icon: "waves",
  },
  {
    year: 2016,
    title: "Ritual",
    ja: "儀式 / 習慣",
    tone: "pink",
    icon: "ritual",
  },
  {
    year: 2015,
    title: "What do we do now?",
    ja: "さあ、どうしよう？",
    tone: "mint",
    isLong: true,
    icon: "what-now",
  },
  {
    year: 2014,
    title: "We don't see things as they are, we see them as we are.",
    ja: "見えている世界は自分次第",
    tone: "yellow",
    isLong: true,
    icon: "perception",
  },
  {
    year: 2013,
    title: "Heartbeat",
    ja: "心臓の鼓動",
    tone: "blue",
    badge: "音テーマ",
    badgeEn: "Audio theme",
    badgeIcon: "fa-solid fa-volume-high",
    badgeTone: "coral",
    icon: "heartbeat",
  },
  {
    year: 2012,
    title: "Ouroboros",
    ja: "ウロボロス",
    tone: "pink",
    badge: "画像テーマ",
    badgeEn: "Image theme",
    badgeIcon: "fa-solid fa-image",
    badgeTone: "blue",
    icon: "ouroboros",
  },
  {
    year: 2011,
    title: "Extinction",
    ja: "絶滅",
    tone: "mint",
    icon: "extinction",
  },
  {
    year: 2010,
    title: "Deception",
    ja: "欺瞞 / だまし合い",
    tone: "yellow",
    icon: "deception",
  },
  {
    year: 2009,
    title: "As long as we have each other, we will never run out of problems",
    ja: "お互いがいれば問題には事欠かない",
    tone: "blue",
    isLong: true,
    icon: "problems",
  },
];
