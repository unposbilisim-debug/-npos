import {
  cleanAppPassword,
  cleanChatId,
  cleanHandle,
  cleanInstance,
  cleanTelegramToken,
  cleanToken,
} from "../src/lib/credentials";

export type PublishBody = {
  action?: "verify" | "post";
  platform?: string;
  credentials?: {
    handle?: string;
    appPassword?: string;
    instance?: string;
    token?: string;
    botToken?: string;
    chatId?: string;
  };
  text?: string;
};

export type PublishResponse = {
  ok: boolean;
  detail: string;
  label?: string;
};

const encoder = new TextEncoder();

function byteOffset(text: string, index: number): number {
  return encoder.encode(text.slice(0, index)).length;
}

function linkFacets(text: string) {
  const facets = [];
  const pattern = /https?:\/\/\S+/gi;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    const url = match[0];
    facets.push({
      index: { byteStart: byteOffset(text, index), byteEnd: byteOffset(text, index + url.length) },
      features: [{ $type: "app.bsky.richtext.facet#link", uri: url }],
    });
  }
  return facets;
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

async function bluesky(action: "verify" | "post", handleRaw: string, passwordRaw: string, text?: string): Promise<PublishResponse> {
  const identifier = cleanHandle(handleRaw);
  const password = cleanAppPassword(passwordRaw);
  const sessionRes = await fetch("https://bsky.social/xrpc/com.atproto.server.createSession", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ identifier, password }),
  });
  const session = await readJson(sessionRes);
  if (!sessionRes.ok || typeof session.accessJwt !== "string" || typeof session.did !== "string") {
    return { ok: false, detail: "Bluesky girişi olmadı. Kullanıcı adı ve uygulama şifresini kontrol et." };
  }
  const label = typeof session.handle === "string" ? session.handle : identifier;
  if (action === "verify") return { ok: true, detail: "Bağlandı.", label };

  const post = (text ?? "").trim();
  if (!post) return { ok: false, detail: "Metin boş." };
  if ([...post].length > 300) return { ok: false, detail: "Bluesky metni 300 karakteri aşıyor." };

  const record: Record<string, unknown> = {
    $type: "app.bsky.feed.post",
    text: post,
    createdAt: new Date().toISOString(),
  };
  const facets = linkFacets(post);
  if (facets.length) record.facets = facets;

  const createRes = await fetch("https://bsky.social/xrpc/com.atproto.repo.createRecord", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${session.accessJwt}`,
    },
    body: JSON.stringify({
      repo: session.did,
      collection: "app.bsky.feed.post",
      record,
    }),
  });
  if (!createRes.ok) return { ok: false, detail: "Bluesky gönderiyi kabul etmedi." };
  return { ok: true, detail: "Bluesky’de paylaşıldı.", label };
}

async function mastodon(action: "verify" | "post", instanceRaw: string, tokenRaw: string, text?: string): Promise<PublishResponse> {
  const instance = cleanInstance(instanceRaw);
  const token = cleanToken(tokenRaw);
  const verifyRes = await fetch(`https://${instance}/api/v1/accounts/verify_credentials`, {
    headers: { authorization: `Bearer ${token}` },
  });
  const profile = await readJson(verifyRes);
  if (!verifyRes.ok) return { ok: false, detail: "Mastodon girişi olmadı. Sunucu ve anahtarı kontrol et." };
  const label =
    typeof profile.display_name === "string" && profile.display_name
      ? profile.display_name
      : typeof profile.username === "string"
        ? profile.username
        : instance;
  if (action === "verify") return { ok: true, detail: "Bağlandı.", label };

  const status = (text ?? "").trim();
  if (!status) return { ok: false, detail: "Metin boş." };
  if ([...status].length > 500) return { ok: false, detail: "Mastodon metni 500 karakteri aşıyor." };
  const postRes = await fetch(`https://${instance}/api/v1/statuses`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ status }),
  });
  if (!postRes.ok) return { ok: false, detail: "Mastodon gönderiyi kabul etmedi." };
  return { ok: true, detail: "Mastodon’da paylaşıldı.", label };
}

async function telegram(action: "verify" | "post", tokenRaw: string, chatRaw: string, text?: string): Promise<PublishResponse> {
  const token = cleanTelegramToken(tokenRaw);
  const chatId = cleanChatId(chatRaw);
  const meRes = await fetch(`https://api.telegram.org/bot${token}/getMe`);
  const me = await readJson(meRes);
  if (!me.ok) return { ok: false, detail: "Bot anahtarı geçersiz." };
  const chatRes = await fetch(`https://api.telegram.org/bot${token}/getChat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId }),
  });
  const chat = await readJson(chatRes);
  if (!chat.ok) return { ok: false, detail: "Kanal bulunamadı. Bot kanalda yönetici olmalı." };
  const result = (chat.result ?? {}) as Record<string, unknown>;
  const label =
    typeof result.title === "string"
      ? result.title
      : typeof result.username === "string"
        ? `@${result.username}`
        : chatId;
  if (action === "verify") return { ok: true, detail: "Bağlandı.", label };

  const message = (text ?? "").trim();
  if (!message) return { ok: false, detail: "Metin boş." };
  if ([...message].length > 4096) return { ok: false, detail: "Telegram metni çok uzun." };
  const sendRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: message }),
  });
  const sent = await readJson(sendRes);
  if (!sent.ok) return { ok: false, detail: "Telegram mesajı iletmedi. Botun yazma izni olmalı." };
  return { ok: true, detail: "Telegram kanalına gitti.", label };
}

export async function publish(body: PublishBody): Promise<PublishResponse> {
  const action = body.action === "post" ? "post" : "verify";
  const credentials = body.credentials ?? {};
  try {
    if (body.platform === "bluesky") {
      return await bluesky(action, credentials.handle ?? "", credentials.appPassword ?? "", body.text);
    }
    if (body.platform === "mastodon") {
      return await mastodon(action, credentials.instance ?? "", credentials.token ?? "", body.text);
    }
    if (body.platform === "telegram") {
      return await telegram(action, credentials.botToken ?? "", credentials.chatId ?? "", body.text);
    }
    return { ok: false, detail: "Bu ağ bu sürümde takvimde kalır, canlı paylaşılmaz." };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Bağlantı kurulamadı.";
    return { ok: false, detail: message };
  }
}
