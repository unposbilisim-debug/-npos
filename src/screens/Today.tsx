import { DEFAULT_SLOTS, PLATFORM_MAP } from "../platforms";
import { addDays, formatDay, formatWhen, istanbulParts, listSlots, startOfIstanbulWeek, WEEKDAYS } from "../lib/schedule";
import { useStore } from "../store";
import { go } from "../router";

function sameSlot(iso: string, when: Date): boolean {
  const left = istanbulParts(new Date(iso));
  const right = istanbulParts(when);
  return left.year === right.year && left.month === right.month && left.day === right.day && left.hour === right.hour;
}

export function Today() {
  const { accounts, posts, series, inbox } = useStore();
  const now = new Date();
  const upcoming = posts
    .filter((post) => (post.status === "sirada" || post.status === "planlandi") && post.scheduledAt)
    .sort((a, b) => (a.scheduledAt ?? "").localeCompare(b.scheduledAt ?? ""))[0];
  const waiting = inbox.filter((item) => !item.hidden && !item.repliedText).length;
  const weekStart = startOfIstanbulWeek(now);
  const shared = posts.filter((post) => {
    if (post.status !== "paylasildi" && post.status !== "kismi") return false;
    const when = new Date(post.scheduledAt ?? post.createdAt);
    return when >= new Date(weekStart.getTime() - 12 * 3600_000) && when < addDays(weekStart, 7);
  });

  const slots = accounts
    .flatMap((account) =>
      listSlots(DEFAULT_SLOTS[account.platform], now, 3).map((when) => ({
        account,
        when,
        post: posts.find(
          (item) =>
            item.scheduledAt &&
            item.status !== "taslak" &&
            item.variants.some((variant) => variant.accountId === account.id && variant.enabled) &&
            sameSlot(item.scheduledAt, when),
        ),
      })),
    )
    .sort((a, b) => a.when.getTime() - b.when.getTime());

  return (
    <section>
      <h1 className="page-title">Bugün</h1>
      <p className="page-sub">{formatDay(now)}</p>
      <div className="cards-3">
        <article className="card">
          <h2>Sıradaki</h2>
          {upcoming?.scheduledAt ? (
            <>
              <strong>{formatWhen(upcoming.scheduledAt)}</strong>
              <p>{upcoming.baseText || "Metinsiz gönderi"}</p>
              <span className="pill">{upcoming.status === "planlandi" ? "Plan" : "Hazır"}</span>
            </>
          ) : (
            <p className="muted">Sırada gönderi yok.</p>
          )}
        </article>
        <article className="card">
          <h2>Yanıt</h2>
          <div className="big">{waiting}</div>
          <p className="muted">bekleyen not</p>
        </article>
        <article className="card">
          <h2>Bu hafta</h2>
          {shared.length ? (
            <strong>{shared.length} paylaşım çıktı</strong>
          ) : (
            <p className="muted">İlk paylaşımından sonra burada görünür.</p>
          )}
        </article>
      </div>

      <h2 className="section-label">Boşluklar</h2>
      {slots.length === 0 ? (
        <button className="btn" type="button" onClick={() => go("hesaplar")}>
          Platform ekle
        </button>
      ) : (
        <div className="slot-row">
          {slots.slice(0, 5).map((slot) => (
            <article key={`${slot.account.id}-${slot.when.toISOString()}`} className={slot.post ? "slot" : "slot empty"}>
              <span className="muted">{formatWhen(slot.when.toISOString())}</span>
              <b>{PLATFORM_MAP[slot.account.platform].name}</b>
              <span className="pill">{slot.post ? "Dolu" : "Boş"}</span>
            </article>
          ))}
        </div>
      )}

      <h2 className="section-label">Diziler</h2>
      {series.length === 0 ? (
        <button className="btn" type="button" onClick={() => go("kutuphane")}>
          Dizi ekle
        </button>
      ) : (
        <div className="series-row" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
          {series.map((item) => (
            <article key={item.id} className="series-card">
              <b>{item.name}</b>
              <span className="muted">{posts.filter((post) => post.seriesId === item.id).length} gönderi</span>
            </article>
          ))}
        </div>
      )}
      <p className="help">{WEEKDAYS.join(" ")} saatleri, eklediğin ağın varsayılan boşluğudur. Sıraya koyunca ilk boş saat dolar.</p>
    </section>
  );
}
