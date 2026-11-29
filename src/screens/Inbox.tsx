import { useState } from "react";
import { PLATFORM_MAP } from "../platforms";
import { useStore } from "../store";
import type { InboxItem } from "../types";
import { PlatformIcon } from "../ui/icons";

export function Inbox() {
  const store = useStore();
  const [kind, setKind] = useState<"tumu" | "yorum" | "mesaj">("tumu");
  const [selected, setSelected] = useState<string | null>(null);
  const [draftReply, setDraftReply] = useState("");
  const [newReply, setNewReply] = useState("");
  const visible = store.inbox.filter((item) => !item.hidden && (kind === "tumu" || item.kind === kind));
  const current = visible.find((item) => item.id === selected) ?? null;

  return (
    <section>
      <h1 className="page-title">Gelen kutusu</h1>
      <p className="page-sub">Yorum ve mesaj, bağlı ağlar açınca burada toplanır. Hızlı yanıtlar hazır durur.</p>
      <div className="inbox">
        <div>
          <div className="chips">
            {(
              [
                ["tumu", "Tümü"],
                ["yorum", "Yorum"],
                ["mesaj", "Mesaj"],
              ] as const
            ).map(([id, label]) => (
              <button key={id} className={kind === id ? "chip on" : "chip"} type="button" onClick={() => setKind(id)}>
                {label}
              </button>
            ))}
          </div>
          <div style={{ height: 12 }} />
          {visible.length === 0 ? (
            <p className="muted">Bekleyen yorum yok. Bluesky, Mastodon ve Telegram paylaşır; yorum çekme sonraki sürümde.</p>
          ) : (
            visible.map((item) => <InboxRow key={item.id} item={item} on={item.id === current?.id} onPick={() => setSelected(item.id)} />)
          )}
        </div>
        <aside>
          {current ? (
            <div className="card">
              <span className="pill">{current.kind === "yorum" ? "Yorum" : "Mesaj"}</span>
              <h2>{current.author}</h2>
              <p>{current.text}</p>
              <div className="quick">
                {store.replies.map((reply) => (
                  <button key={reply} className="chip" type="button" onClick={() => setDraftReply(reply)}>
                    {reply}
                  </button>
                ))}
              </div>
              <textarea className="textarea" value={draftReply} onChange={(event) => setDraftReply(event.target.value)} placeholder="Yanıtını yaz..." />
              <div className="actions">
                <button
                  className="btn primary"
                  type="button"
                  disabled={!draftReply.trim()}
                  onClick={() => {
                    store.replyTo(current.id, draftReply.trim());
                    setDraftReply("");
                    setSelected(null);
                  }}
                >
                  Yanıtla
                </button>
                <button className="btn" type="button" onClick={() => store.hideInbox(current.id)}>
                  Gizle
                </button>
              </div>
              <p className="help">Yanıt şimdilik bu panelde işaretlenir. Ağa gönderme, yorum arayüzü açılınca bağlanır.</p>
            </div>
          ) : (
            <div className="card">
              <h2>Hızlı yanıtlar</h2>
              <div className="quick">
                {store.replies.map((reply) => (
                  <button key={reply} className="chip" type="button" onClick={() => store.setReplies(store.replies.filter((item) => item !== reply))}>
                    {reply} ×
                  </button>
                ))}
              </div>
              <div className="row-between">
                <input className="input" value={newReply} onChange={(event) => setNewReply(event.target.value)} placeholder="Yeni yanıt" />
                <button
                  className="btn"
                  type="button"
                  onClick={() => {
                    if (!newReply.trim()) return;
                    store.setReplies([...store.replies, newReply.trim()]);
                    setNewReply("");
                  }}
                >
                  Ekle
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

function InboxRow({ item, on, onPick }: { item: InboxItem; on: boolean; onPick: () => void }) {
  const account = useStore().accounts.find((entry) => entry.id === item.accountId);
  return (
    <button className={on ? "inbox-item on" : "inbox-item"} type="button" onClick={onPick}>
      <div className="row-between">
        <span className="row-between" style={{ gap: 8 }}>
          {account ? <PlatformIcon id={account.platform} size={22} /> : null}
          <strong>{item.author}</strong>
        </span>
        <span className="muted">{account ? PLATFORM_MAP[account.platform].name : item.kind}</span>
      </div>
      <div>{item.text}</div>
    </button>
  );
}
