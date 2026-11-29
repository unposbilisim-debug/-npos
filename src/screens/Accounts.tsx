import { useState } from "react";
import { callPublish } from "../lib/api";
import { cleanAppPassword, cleanChatId, cleanHandle, cleanInstance, cleanLabel, cleanTelegramToken, cleanToken } from "../lib/credentials";
import { PLATFORM_MAP, PLATFORMS } from "../platforms";
import { useStore } from "../store";
import type { Credentials, PlatformId } from "../types";
import { PlatformIcon } from "../ui/icons";

export function Accounts() {
  const { accounts, addAccount, removeAccount } = useStore();
  const [open, setOpen] = useState<PlatformId | null>(null);

  return (
    <section>
      <h1 className="page-title">Hesaplar</h1>
      <p className="page-sub">Eklediklerin her ekrana girer. Bilgiler yalnız bu tarayıcıda durur.</p>

      <h2 className="section-label">Bağlı</h2>
      {accounts.length === 0 ? <p className="muted">Henüz hesap yok. Aşağıdan ekle.</p> : null}
      {accounts.map((account) => {
        const info = PLATFORM_MAP[account.platform];
        return (
          <div className="account-line" key={account.id}>
            <PlatformIcon id={account.platform} />
            <div className="stack">
              <strong>{info.name}</strong>
              <span className="muted">{account.label}</span>
            </div>
            <div className="stack" style={{ alignItems: "flex-end" }}>
              <span className={info.mode === "live" ? "pill live" : "pill"}>{info.mode === "live" ? "Canlı" : "Plan"}</span>
              <button className="text-btn" type="button" onClick={() => removeAccount(account.id)}>
                Kaldır
              </button>
            </div>
          </div>
        );
      })}

      <h2 className="section-label">Ekle</h2>
      <div className="catalog">
        {PLATFORMS.map((platform) => (
          <button key={platform.id} className="platform-card" type="button" onClick={() => setOpen(platform.id)}>
            <PlatformIcon id={platform.id} />
            <b>{platform.name}</b>
            <span className={platform.note === "Ücretli" ? "pill amber" : "muted"}>{platform.note}</span>
            <span className="add">+ Ekle</span>
          </button>
        ))}
      </div>

      {open ? (
        <ConnectDialog
          platform={open}
          onClose={() => setOpen(null)}
          onSave={(label, credentials) => {
            addAccount({
              id: crypto.randomUUID(),
              platform: open,
              label,
              credentials,
              connectedAt: new Date().toISOString(),
            });
            setOpen(null);
          }}
        />
      ) : null}
    </section>
  );
}

function ConnectDialog({
  platform,
  onClose,
  onSave,
}: {
  platform: PlatformId;
  onClose: () => void;
  onSave: (label: string, credentials?: Credentials) => void;
}) {
  const info = PLATFORM_MAP[platform];
  const [label, setLabel] = useState("");
  const [handle, setHandle] = useState("");
  const [secret, setSecret] = useState("");
  const [extra, setExtra] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError("");
    setBusy(true);
    try {
      if (platform === "bluesky") {
        const credentials = { handle: cleanHandle(handle), appPassword: cleanAppPassword(secret) };
        const result = await callPublish({ action: "verify", platform, credentials });
        if (!result.ok) {
          setError(result.detail);
          return;
        }
        onSave(result.label || credentials.handle, credentials);
        return;
      }
      if (platform === "mastodon") {
        const credentials = { instance: cleanInstance(handle), token: cleanToken(secret) };
        const result = await callPublish({ action: "verify", platform, credentials });
        if (!result.ok) {
          setError(result.detail);
          return;
        }
        onSave(result.label || credentials.instance, credentials);
        return;
      }
      if (platform === "telegram") {
        const credentials = { botToken: cleanTelegramToken(secret), chatId: cleanChatId(extra) };
        const result = await callPublish({ action: "verify", platform, credentials });
        if (!result.ok) {
          setError(result.detail);
          return;
        }
        onSave(result.label || credentials.chatId, credentials);
        return;
      }
      onSave(cleanLabel(label));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Eklenemedi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-back" role="presentation" onMouseDown={onClose}>
      <div className="modal" role="dialog" aria-labelledby="connect-title" onMouseDown={(event) => event.stopPropagation()}>
        <h2 id="connect-title">{info.name} ekle</h2>
        <p className="help">{info.help}</p>
        {info.warn ? <p className="warn">{info.warn}</p> : null}
        {platform === "bluesky" ? (
          <>
            <label className="field">
              Kullanıcı adı
              <input className="input" value={handle} onChange={(event) => setHandle(event.target.value)} placeholder="ad.bsky.social" />
            </label>
            <label className="field">
              Uygulama şifresi
              <input className="input" type="password" value={secret} onChange={(event) => setSecret(event.target.value)} />
            </label>
          </>
        ) : null}
        {platform === "mastodon" ? (
          <>
            <label className="field">
              Sunucu
              <input className="input" value={handle} onChange={(event) => setHandle(event.target.value)} placeholder="mastodon.social" />
            </label>
            <label className="field">
              Erişim anahtarı
              <input className="input" type="password" value={secret} onChange={(event) => setSecret(event.target.value)} />
            </label>
          </>
        ) : null}
        {platform === "telegram" ? (
          <>
            <label className="field">
              Bot anahtarı
              <input className="input" type="password" value={secret} onChange={(event) => setSecret(event.target.value)} />
            </label>
            <label className="field">
              Kanal
              <input className="input" value={extra} onChange={(event) => setExtra(event.target.value)} placeholder="@kanal" />
            </label>
          </>
        ) : null}
        {info.mode === "plan" ? (
          <label className="field">
            Hesap adı
            <input className="input" value={label} onChange={(event) => setLabel(event.target.value)} placeholder="@atolye" />
          </label>
        ) : null}
        {error ? <p className="error">{error}</p> : null}
        <div className="actions">
          <button className="btn" type="button" onClick={onClose}>
            Vazgeç
          </button>
          <button className="btn primary" type="button" disabled={busy} onClick={() => void submit()}>
            {busy ? "Bakılıyor" : info.mode === "live" ? "Bağla" : "Planlamaya ekle"}
          </button>
        </div>
      </div>
    </div>
  );
}
