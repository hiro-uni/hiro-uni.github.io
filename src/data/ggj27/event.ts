export const GGJ_SITE_URL = "https://hiro-uni.github.io";
export const GGJ_CONNPASS_URL = "https://hirouni.connpass.com/event/408904/";
export const GGJ_CONNPASS_INQUIRY_URL =
  "https://hirouni.connpass.com/event/408904/inquiry/";
export const GGJ_OGP_IMAGE_URL =
  "https://hiro-uni.github.io/ggj27/assets/banner_ogp.jpg";
export const GGJ_HERO_IMAGE_URL =
  "https://hiro-uni.github.io/ggj27/assets/jam/hero-hiroshima.jpg";
export const GGJ_HERO_IMAGE_WEBP_URL =
  "https://hiro-uni.github.io/ggj27/assets/jam/hero-hiroshima-1024.webp";

export const GGJ_EVENT_DATES = {
  doorTime: "2027-01-29T16:30:00+09:00",
  startDate: "2027-01-29T17:00:00+09:00",
  endDate: "2027-01-31T19:00:00+09:00",
  offerValidFrom: "2026-10-30T12:31:00+09:00",
} as const;

export function createEventJsonLd(lang: "ja" | "en", setouchiLogoSrc: string) {
  const isEn = lang === "en";
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    "@id": isEn
      ? "https://hiro-uni.github.io/ggj/en/#event"
      : "https://hiro-uni.github.io/ggj/#event",
    name: isEn
      ? "Global Game Jam 2027 in Hiroshima, Japan (Setouchi Site)"
      : "Global Game Jam 2027 瀬戸内会場 in 広島",
    description: isEn
      ? "An English-friendly 48-hour game-making event in Hiroshima, Japan (Jan 29–31, 2027 at Hiroshima Institute of Technology). International students & residents in Japan, beginners, and solo creators welcome. Free admission, any game engine/tool allowed."
      : "2027年1月29日〜31日に広島工業大学で開催する48時間のゲーム制作イベント「Global Game Jam 2027 瀬戸内会場」。参加無料！初心者・学生・非エンジニア・1人参加も大歓迎。Unity・Godot・Unreal Engineなど使用ツール自由。",
    url: isEn
      ? "https://hiro-uni.github.io/ggj/en/"
      : "https://hiro-uni.github.io/ggj/",
    doorTime: GGJ_EVENT_DATES.doorTime,
    startDate: GGJ_EVENT_DATES.startDate,
    endDate: GGJ_EVENT_DATES.endDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: isEn
        ? "HIT Innovation Lab, Room 418, 4F, New Building 4, Hiroshima Institute of Technology, Itsukaichi Campus"
        : "広島工業大学 五日市キャンパス 新4号館 4階418号室 (HIT Innovation Lab)",
      sameAs: "https://maps.app.goo.gl/nL7KeJcypyKS8SRK9",
      address: {
        "@type": "PostalAddress",
        streetAddress: isEn
          ? "2-1-1 Miyake, New Building 4, 4F Room 418"
          : "三宅2丁目1-1 新4号館 4階418号室",
        addressLocality: isEn ? "Saeki-ku, Hiroshima" : "広島市佐伯区",
        addressRegion: isEn ? "Hiroshima" : "広島県",
        postalCode: "731-5143",
        addressCountry: "JP",
      },
    },
    image: [
      GGJ_OGP_IMAGE_URL,
      GGJ_HERO_IMAGE_URL,
      GGJ_HERO_IMAGE_WEBP_URL,
      new URL(setouchiLogoSrc, GGJ_SITE_URL).href,
    ],
    isAccessibleForFree: true,
    maximumAttendeeCapacity: 30,
    performer: {
      "@type": "Person",
      name: isEn ? "Shinji Yamane" : "山根信二",
    },
    offers: {
      "@type": "Offer",
      price: 0,
      priceCurrency: "JPY",
      url: GGJ_CONNPASS_URL,
      validFrom: GGJ_EVENT_DATES.offerValidFrom,
      validThrough: GGJ_EVENT_DATES.endDate,
      availability: "https://schema.org/InStock",
    },
    organizer: [
      {
        "@type": "Organization",
        name: isEn
          ? "Hiroshima Institute of Technology Center for IoT, AI and Data Science Education and Research"
          : "広島工業大学 IoT・AI・データサイエンス教育研究推進センター",
        url: "https://www.it-hiroshima.ac.jp/about/gp/center/iot.html",
      },
      {
        "@type": "Organization",
        name: isEn ? "Hiroshima Unity Study Group" : "広島Unity勉強会",
        url: "https://hiro-uni.github.io/",
      },
    ],
    inLanguage: isEn ? ["en", "ja"] : "ja",
  };
}
