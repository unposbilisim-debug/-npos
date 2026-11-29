import { useEffect, useMemo, useState } from "react";
import { go } from "../router";
import { callPublish } from "../lib/api";
import { adaptText, charCount, hasLink } from "../lib/adapt";
import { resizeImage } from "../lib/image";
import { formatSlotLabel, nextOpening } from "../lib/schedule";
import { DEFAULT_SLOTS, PLATFORM_MAP } from "../platforms";
import { useStore } from "../store";
import type { Account, Format, Post, PostResult, Variant } from "../types";
import { PlatformIcon } from "../ui/icons";

const FORMATS: { id: Format; label: string }[] = [
  { id: "gonderi", label: "Gönderi" },
  { id: "reel", label: "Reel" },
  { id: "hikaye", label: "Hikaye" },
];

function buildVariants(accounts: Account[], base: string, format: Format, previous: Variant[]): Variant[] {
  return accounts.map((account) => {
    const old = previous.find((variant) => variant.accountId === account.id);
    if (old?.custom) return { ...old, enabled: old.enabled };
    return {
      accountId: account.id,
      text: adaptText(base, account.platform, format),
      enabled: old ? old.enabled : true,
      custom: false,
    };
  });
}

export function Composer({ postId }: { postId?: string }) {
  const store = useStore();
  const existing = store.posts.find((post) => post.id === postId);
  const [draftId] = useState(existing?.id ?? crypto.randomUUID());
  const [base, setBase] = useState(existing?.baseText ?? "");
  const [format, setFormat] = useState<Format>(existing?.format ?? "gonderi");
  const [variants, setVariants] = useState<Variant[]>(() =>
    buildVariants(store.accounts, existing?.baseText ?? "", existing?.format ?? "gonderi", existing?.variants ?? []),
  );
  const [image, setImage] = useState(existing?.image);
  const [seriesId, setSeriesId] = useState(existing?.seriesId ?? "");
  const [override, setOverride] = useState<string | null>(existing?.scheduledAt ?? null);
  const [notice, setNotice] = useState<PostResult[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const accountKey = store.accounts.map((account) => account.id).join(",");

  useEffect(() => {
    setVariants((current) => buildVariants(store.accounts, base, format, current));
    // Hesap listesi değişince satırlar yenilenir; metin yazarken çalışmasın.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountKey]);

  const openings = useMemo(() => {
    const enabledAccounts = store.accounts.filter((account) => variants.find((variant) => variant.accountId === account.id && variant.enabled));
    const found: Date[] = [];
    let cursor = new Date();
    const occupied = store.posts
      .filter((post) => post.id !== draftId && post.scheduledAt && post.status !== "taslak")
      .map((post) => post.scheduledAt as string);
    for (let index = 0; index < 4; index += 1) {
      const slots = enabledAccounts.flatMap((account) => DEFAULT_SLOTS[account.platform]);
      const next = nextOpening(slots, [...occupied, ...found.map((item) => item.toISOString())], cursor);
      if (!next) break;
      found.push(next);
      cursor = next;
    }
    return found;
  }, [store.accounts, store.posts, variants, draftId]);

  const chosen = override && openings.some((item) => item.toISOString() === override) ? override : (openings[0]?.toISOString() ?? "");
  const enabled = variants.filter((variant) => variant.enabled);

  function changeBase(value: string) {
    setBase(value);
    setVariants((current) =>
      store.accounts.map((account) => {
        const old = current.find((variant) => variant.accountId === account.id);
        if (old?.custom) return old;
        return {
          accountId: account.id,
          text: adaptText(value, account.platform, format),
          enabled: old?.enabled ?? true,
          custom: false,
        };
      }),
    );
  }

  function changeFormat(next: Format) {
    setFormat(next);
    setVariants((current) =>
      current.map((variant) => {
        if (variant.custom) return variant;
        const account = store.accounts.find((item) => item.id === variant.accountId);
        if (!account) return variant;
        return { ...variant, text: adaptText(base, account.platform, next) };
      }),
    );
  }

  function snapshot(status: Post["status"], scheduledAt?: string, results?: PostResult[]): Post {
    return {
      id: draftId,
      baseText: base.trim(),
      format,
      variants,
      image,
      seriesId: seriesId || undefined,
      status,
      scheduledAt,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      results,
    };
  }

  async function onImage(file: File | undefined) {
    if (!file) return;
    try {
      setImage(await resizeImage(file));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Görsel okunamadı.");
    }
  }

  async function publishNow() {
    setError("");
    if (!base.trim()) {
      setError("Önce bir metin yaz.");
      return;
    }
    if (enabled.length === 0) {
      setError("En az bir platform açık olsun.");
      return;
    }
    setBusy(true);
    const results: PostResult[] = [];
    for (const variant of enabled) {
      const account = store.accounts.find((item) => item.id === variant.accountId);
      if (!account) continue;
      const info = PLATFORM_MAP[account.platform];
      if (info.mode === "live") {
        const result = await callPublish({
          action: "post",
          platform: account.platform,
          credentials: account.credentials,
          text: variant.text,
        });
        results.push({ accountId: account.id, ok: result.ok, detail: result.detail });
      } else {
        results.push({
          accountId: account.id,
          ok: true,
          detail: "Takvime yazıldı. Paylaşım bu ağın kendi uygulamasında.",
        });
      }
    }
    const anyFail = results.some((result) => !result.ok);
    const anyLiveOk = results.some((result) => {
      const account = store.accounts.find((item) => item.id === result.accountId);
      return account && PLATFORM_MAP[account.platform].mode === "live" && result.ok;
    });
    const onlyPlan = results.every((result) => {
      const account = store.accounts.find((item) => item.id === result.accountId);
      return account && PLATFORM_MAP[account.platform].mode === "plan";
    });
    if (results.some((result) => result.ok)) {
      const status = anyFail ? "kismi" : anyLiveOk && !onlyPlan ? "paylasildi" : onlyPlan ? "planlandi" : "kismi";
      store.savePost(snapshot(status, new Date().toISOString(), results));
    }
    setNotice(results);
    setBusy(false);
  }

  return (
    <section className="composer">
      <div>
        <h1 className="page-title">Yeni gönderi</h1>
        <p className="page-sub">Bir fikir yaz. Her ağ kendi cümlesini alır, istersen değiştirirsin.</p>
        <textarea className="textarea" value={base} onChange={(event) => changeBase(event.target.value)} placeholder="Atölyede yeni raf." />
        <div className="field">
          <span>Biçim</span>
          <div className="chips">
            {FORMATS.map((item) => (
              <button key={item.id} className={format === item.id ? "chip on" : "chip"} type="button" onClick={() => changeFormat(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span>Görsel</span>
          <div className="chips">
            <label className="btn">
              Görsel seç
              <input hidden type="file" accept="image/*" onChange={(event) => void onImage(event.target.files?.[0])} />
            </label>
            {image ? (
              <button className="btn" type="button" onClick={() => setImage(undefined)}>
                Kaldır
              </button>
            ) : null}
          </div>
        </div>
        {store.series.length ? (
          <label className="field">
            Dizi
            <select className="select" value={seriesId} onChange={(event) => setSeriesId(event.target.value)}>
              <option value="">Yok</option>
              {store.series.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <h2 className="section-label">Platformlar</h2>
        {store.accounts.length === 0 ? <p className="muted">Önce bir platform ekle.</p> : null}
        {store.accounts.map((account) => {
          const variant = variants.find((item) => item.accountId === account.id);
          const info = PLATFORM_MAP[account.platform];
          const text = variant?.text ?? "";
          return (
            <div className="account-row" key={account.id} style={{ gridTemplateColumns: "auto 1fr auto" }}>
              <PlatformIcon id={account.platform} />
              <div className="stack">
                <strong>
                  {info.name} <span className="muted">{account.label}</span>
                </strong>
                <input
                  className="input"
                  value={text}
                  onChange={(event) =>
                    setVariants((current) =>
                      current.map((item) => (item.accountId === account.id ? { ...item, text: event.target.value, custom: true } : item)),
                    )
                  }
                />
                <span className="limit">
                  {charCount(text)}/{info.limit}
                </span>
                {account.platform === "x" && variant?.enabled && hasLink(text) ? <span className="warn">{info.warn}</span> : null}
              </div>
              <button
                className={variant?.enabled ? "toggle on" : "toggle"}
                type="button"
                aria-pressed={variant?.enabled ?? false}
                onClick={() =>
                  setVariants((current) => current.map((item) => (item.accountId === account.id ? { ...item, enabled: !item.enabled } : item)))
                }
              >
                <i />
              </button>
            </div>
          );
        })}
        <button className="text-btn" type="button" onClick={() => go("hesaplar")}>
          + Platform ekle
        </button>
        {chosen ? (
          <label className="field">
            En iyi saat
            <select className="select" value={chosen} onChange={(event) => setOverride(event.target.value)}>
              {openings.map((item) => (
                <option key={item.toISOString()} value={item.toISOString()}>
                  {formatSlotLabel(item.toISOString())}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {error ? <p className="error">{error}</p> : null}
        <div className="actions">
          <button
            className="btn"
            type="button"
            onClick={() => {
              if (!base.trim()) {
                setError("Önce bir metin yaz.");
                return;
              }
              store.savePost(snapshot("taslak"));
              setNotice([{ accountId: "", ok: true, detail: "Taslak duruyor." }]);
            }}
          >
            Taslak
          </button>
          <button
            className="btn"
            type="button"
            disabled={!chosen}
            onClick={() => {
              if (!base.trim()) {
                setError("Önce bir metin yaz.");
                return;
              }
              store.savePost(snapshot("sirada", chosen));
              setNotice([{ accountId: "", ok: true, detail: `${formatSlotLabel(chosen)} sırasına kondu.` }]);
            }}
          >
            Sıraya koy
          </button>
          <button className="btn primary" type="button" disabled={busy} onClick={() => void publishNow()}>
            {busy ? "Gidiyor" : "Paylaş"}
          </button>
        </div>
        {notice.length ? (
          <div className="ok-note">
            {notice.map((item) => {
              const account = store.accounts.find((entry) => entry.id === item.accountId);
              const name = account ? PLATFORM_MAP[account.platform].name : "Komuta";
              return (
                <p key={`${item.accountId}-${item.detail}`} className={item.ok ? "help" : "error"}>
                  {name}: {item.detail}
                </p>
              );
            })}
          </div>
        ) : null}
      </div>
      <div>
        <h2 className="page-title" style={{ fontSize: 22 }}>
          Önizleme
        </h2>
        <div className="previews">
          {enabled.map((variant) => {
            const account = store.accounts.find((item) => item.id === variant.accountId);
            if (!account) return null;
            const info = PLATFORM_MAP[account.platform];
            return (
              <article className="phone" key={account.id}>
                <header>
                  <PlatformIcon id={account.platform} size={22} />
                  {info.name}
                </header>
                {image ? <img src={image} alt="" /> : <div className="phone-photo" />}
                <p>{variant.text || "Metin burada görünür."}</p>
                <footer>
                  {format === "reel" && account.platform === "youtube" ? "Shorts" : FORMATS.find((item) => item.id === format)?.label} · {info.mode === "live" ? "Canlı" : "Plan"}
                </footer>
              </article>
            );
          })}
        </div>
        <p className="help">Görsel önizlemede kalır. Canlı paylaşım yazıyı gönderir: Bluesky, Mastodon ve Telegram.</p>
      </div>
    </section>
  );
}
