import type { PlatformId } from "./types";

export type ConnectMode = "live" | "plan";

export type PlatformInfo = {
  id: PlatformId;
  name: string;
  note: string;
  mode: ConnectMode;
  limit: number;
  warn?: string;
  help: string;
};

export const PLATFORMS: PlatformInfo[] = [
  {
    id: "instagram",
    name: "Instagram",
    note: "İşletme",
    mode: "plan",
    limit: 2200,
    help: "İşletme veya içerik üreticisi hesabı takvime eklenir. Canlı paylaşım bu sürümde yok.",
  },
  {
    id: "youtube",
    name: "YouTube",
    note: "Video",
    mode: "plan",
    limit: 100,
    help: "Buradaki metin video başlığı olarak kalır. Yükleme YouTube’da yapılır.",
  },
  {
    id: "telegram",
    name: "Telegram",
    note: "Kanal",
    mode: "live",
    limit: 4096,
    help: "BotFather ile bir bot aç, kanalda yönetici yap. Kanal herkese açıksa @kanaladi yaz.",
  },
  {
    id: "threads",
    name: "Threads",
    note: "Yazı",
    mode: "plan",
    limit: 500,
    help: "Metin 500 karakter. Gönderi takvime yazılır.",
  },
  {
    id: "tiktok",
    name: "TikTok",
    note: "Video",
    mode: "plan",
    limit: 2200,
    help: "Video metni takvime yazılır. Herkese açık paylaşım TikTok incelemesi ister.",
  },
  {
    id: "facebook",
    name: "Facebook",
    note: "Sayfa",
    mode: "plan",
    limit: 5000,
    help: "Sayfa adı takvime eklenir. Kişisel profil bağlanamaz.",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    note: "Kişisel",
    mode: "plan",
    limit: 3000,
    help: "Kişisel paylaşım metni takvime yazılır.",
  },
  {
    id: "x",
    name: "X",
    note: "Ücretli",
    mode: "plan",
    limit: 280,
    warn: "Düz gönderi yaklaşık 0,015 dolar. İçinde link varsa yaklaşık 0,20 dolar.",
    help: "Hesap planlamaya eklenir. Canlı gönderi X tarafında ücretlidir.",
  },
  {
    id: "bluesky",
    name: "Bluesky",
    note: "Açık",
    mode: "live",
    limit: 300,
    help: "Ayarlar, Gizlilik ve güvenlik, Uygulama şifreleri. Tam ad: ad.bsky.social",
  },
  {
    id: "mastodon",
    name: "Mastodon",
    note: "Açık",
    mode: "live",
    limit: 500,
    help: "Tercihler, Geliştirme, yeni uygulama. İzin: write:statuses. Sunucu örneği: mastodon.social",
  },
  {
    id: "pinterest",
    name: "Pinterest",
    note: "Pano",
    mode: "plan",
    limit: 500,
    help: "Pano notu takvime yazılır.",
  },
];

export const PLATFORM_MAP: Record<PlatformId, PlatformInfo> = Object.fromEntries(
  PLATFORMS.map((platform) => [platform.id, platform]),
) as Record<PlatformId, PlatformInfo>;

export const DEFAULT_SLOTS: Record<PlatformId, { day: number; hour: number }[]> = {
  instagram: [
    { day: 3, hour: 19 },
    { day: 5, hour: 11 },
  ],
  youtube: [{ day: 0, hour: 19 }],
  telegram: [{ day: 1, hour: 12 }],
  threads: [{ day: 2, hour: 18 }],
  tiktok: [{ day: 4, hour: 20 }],
  facebook: [{ day: 3, hour: 19 }],
  linkedin: [{ day: 1, hour: 9 }],
  x: [{ day: 0, hour: 12 }],
  bluesky: [{ day: 2, hour: 18 }],
  mastodon: [{ day: 2, hour: 18 }],
  pinterest: [{ day: 5, hour: 11 }],
};
