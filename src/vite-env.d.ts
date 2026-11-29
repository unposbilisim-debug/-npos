/// <reference types="vite/client" />

interface KomutaBridge {
  publish: (body: {
    action: "verify" | "post";
    platform: string;
    credentials?: {
      handle?: string;
      appPassword?: string;
      instance?: string;
      token?: string;
      botToken?: string;
      chatId?: string;
    };
    text?: string;
  }) => Promise<{ ok: boolean; detail: string; label?: string }>;
}

interface Window {
  komuta?: KomutaBridge;
}
