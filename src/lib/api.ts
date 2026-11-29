import type { Credentials, PlatformId, PublishResult } from "../types";

export async function callPublish(body: {
  action: "verify" | "post";
  platform: PlatformId;
  credentials?: Credentials;
  text?: string;
}): Promise<PublishResult> {
  const desktop = window.komuta;
  if (desktop) {
    try {
      const data = await desktop.publish(body);
      if (!data || typeof data.detail !== "string") {
        return { ok: false, detail: "Uygulama yanıtı okunamadı." };
      }
      return data;
    } catch {
      return { ok: false, detail: "Paylaşım bu pencereden çıkmadı." };
    }
  }

  try {
    const response = await fetch("/api/publish", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json()) as PublishResult;
    if (!data || typeof data.detail !== "string") {
      return { ok: false, detail: "Sunucu yanıtı okunamadı." };
    }
    return data;
  } catch {
    return { ok: false, detail: "Yerel bağlantı kurulamadı." };
  }
}
