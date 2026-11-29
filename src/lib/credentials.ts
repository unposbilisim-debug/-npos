export function cleanHandle(raw: string): string {
  const handle = raw.trim().replace(/^@/, "");
  if (!/^[A-Za-z0-9.-]{3,253}$/.test(handle) || !handle.includes(".")) {
    throw new Error("Tam kullanıcı adını yaz. Örnek: ad.bsky.social");
  }
  return handle;
}

export function cleanAppPassword(raw: string): string {
  const password = raw.trim();
  if (!password || password.length > 200 || /[\r\n]/.test(password)) {
    throw new Error("Uygulama şifresi geçersiz.");
  }
  return password;
}

export function cleanInstance(raw: string): string {
  let host = raw.trim().toLowerCase();
  host = host.replace(/^https?:\/\//, "");
  host = host.split("/")[0]?.split("?")[0] ?? "";
  if (!/^[a-z0-9.-]+(?::\d{2,5})?$/.test(host)) {
    throw new Error("Sunucu adı geçersiz.");
  }
  const name = host.split(":")[0] ?? "";
  if (
    !name.includes(".") ||
    name === "localhost" ||
    name.endsWith(".local") ||
    name.endsWith(".internal") ||
    /^\d/.test(name)
  ) {
    throw new Error("Bu sunucuya bağlanılamaz.");
  }
  return host;
}

export function cleanToken(raw: string): string {
  const token = raw.trim();
  if (!/^[A-Za-z0-9._~-]{20,512}$/.test(token)) {
    throw new Error("Erişim anahtarı geçersiz.");
  }
  return token;
}

export function cleanTelegramToken(raw: string): string {
  const token = raw.trim();
  if (!/^\d{6,}:[A-Za-z0-9_-]{20,}$/.test(token)) {
    throw new Error("Bot anahtarı geçersiz.");
  }
  return token;
}

export function cleanChatId(raw: string): string {
  const chatId = raw.trim();
  if (!/^@[A-Za-z][A-Za-z0-9_]{3,31}$|^-?\d{4,20}$/.test(chatId)) {
    throw new Error("Kanal kimliği @kanal veya sayı olmalı.");
  }
  return chatId;
}

export function cleanLabel(raw: string): string {
  const label = raw.trim().replace(/\s+/g, " ");
  if (!label || label.length > 80) {
    throw new Error("Hesap adı gerekli.");
  }
  return label;
}
