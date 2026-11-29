import { useState } from "react";
import { go } from "../router";
import { formatWhen } from "../lib/schedule";
import { useStore } from "../store";

const STATUS: Record<string, string> = {
  taslak: "Taslak",
  sirada: "Sırada",
  planlandi: "Plan",
  paylasildi: "Paylaşıldı",
  kismi: "Kısmen",
};

export function Library() {
  const store = useStore();
  const [name, setName] = useState("");

  return (
    <section>
      <h1 className="page-title">Kütüphane</h1>
      <p className="page-sub">Taslaklar ve diziler. Bir dizi, aynı konunun gönderilerini bir arada tutar.</p>
      <div className="inbox">
        <div>
          <h2 className="section-label">Gönderiler</h2>
          {store.posts.length === 0 ? <p className="muted">Henüz taslak yok.</p> : null}
          {store.posts.map((post) => (
            <article className="account-line" key={post.id} style={{ gridTemplateColumns: "1fr auto auto" }}>
              <button className="text-btn" type="button" onClick={() => go("gonderi", post.id)} style={{ textAlign: "left" }}>
                <strong>{post.baseText || "Metinsiz"}</strong>
                <span className="muted" style={{ display: "block" }}>
                  {STATUS[post.status]}
                  {post.scheduledAt ? ` · ${formatWhen(post.scheduledAt)}` : ""}
                </span>
              </button>
              <span className="pill">{store.series.find((item) => item.id === post.seriesId)?.name ?? "Dizi yok"}</span>
              <button className="text-btn" type="button" onClick={() => store.removePost(post.id)}>
                Sil
              </button>
            </article>
          ))}
        </div>
        <div>
          <h2 className="section-label">Diziler</h2>
          <div className="row-between">
            <input className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Atölye" />
            <button
              className="btn primary"
              type="button"
              onClick={() => {
                if (!name.trim()) return;
                store.addSeries(name.trim());
                setName("");
              }}
            >
              Ekle
            </button>
          </div>
          <div style={{ height: 12 }} />
          {store.series.map((item) => (
            <article className="series-card" key={item.id} style={{ marginBottom: 8 }}>
              <div className="row-between">
                <b>{item.name}</b>
                <button className="text-btn" type="button" onClick={() => store.removeSeries(item.id)}>
                  Kaldır
                </button>
              </div>
              <span className="muted">{store.posts.filter((post) => post.seriesId === item.id).length} gönderi</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
