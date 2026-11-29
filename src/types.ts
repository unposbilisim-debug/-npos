export type PlatformId =
  | "instagram"
  | "youtube"
  | "telegram"
  | "threads"
  | "tiktok"
  | "facebook"
  | "linkedin"
  | "x"
  | "bluesky"
  | "mastodon"
  | "pinterest";

export type Format = "gonderi" | "reel" | "hikaye";

export type PostStatus = "taslak" | "sirada" | "planlandi" | "paylasildi" | "kismi";

export type Credentials = {
  handle?: string;
  appPassword?: string;
  instance?: string;
  token?: string;
  botToken?: string;
  chatId?: string;
};

export type Account = {
  id: string;
  platform: PlatformId;
  label: string;
  credentials?: Credentials;
  connectedAt: string;
};

export type Variant = {
  accountId: string;
  text: string;
  enabled: boolean;
  custom: boolean;
};

export type PostResult = {
  accountId: string;
  ok: boolean;
  detail: string;
};

export type Post = {
  id: string;
  baseText: string;
  format: Format;
  variants: Variant[];
  image?: string;
  seriesId?: string;
  status: PostStatus;
  scheduledAt?: string;
  createdAt: string;
  results?: PostResult[];
};

export type Series = {
  id: string;
  name: string;
  createdAt: string;
};

export type InboxItem = {
  id: string;
  accountId: string;
  kind: "yorum" | "mesaj";
  author: string;
  text: string;
  createdAt: string;
  hidden: boolean;
  repliedText?: string;
};

export type AppState = {
  accounts: Account[];
  posts: Post[];
  series: Series[];
  replies: string[];
  inbox: InboxItem[];
};

export type PublishResult = {
  ok: boolean;
  detail: string;
  label?: string;
};
