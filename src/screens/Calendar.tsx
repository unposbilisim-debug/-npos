import { useState } from "react";
import { go } from "../router";
import { addDays, formatWhen, istanbulParts, startOfIstanbulWeek, WEEKDAYS } from "../lib/schedule";
import { PLATFORM_MAP } from "../platforms";
import { useStore } from "../store";

const STATUS: Record<string, string> = {
  taslak: "Taslak",
  sirada: "Sırada",
  planlandi: "Plan",
  paylasildi: "Gitti",
  kismi: "Kısmen",
};

export function Calendar() {
  const { posts, accounts } = useStore();
  const [offset, setOffset] = useState(0);
  const start = addDays(startOfIstanbulWeek(new Date()), offset * 7);
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));

  return (
    <section>
      <div className="row-between">
        <div>
          <h1 className="page-title">Takvim</h1>
          <p className="page-sub">Saatler İstanbul’a göre.</p>
        </div>
        <div className="chips">
          <button className="btn" type="button" onClick={() => setOffset((value) => value - 1)}>
            Önceki
          </button>
          <button className="btn" type="button" onClick={() => setOffset(0)}>
            Bu hafta
          </button>
          <button className="btn" type="button" onClick={() => setOffset((value) => value + 1)}>
            Sonraki
          </button>
        </div>
      </div>
      <div className="week">
        {days.map((day) => {
          const parts = istanbulParts(day);
          const items = posts.filter((post) => {
            if (!post.scheduledAt || post.status === "taslak") return false;
            const when = istanbulParts(new Date(post.scheduledAt));
            return when.year === parts.year && when.month === parts.month && when.day === parts.day;
          });
          return (
            <article className="day-col" key={day.toISOString()}>
              <header>
                <span>{WEEKDAYS[parts.weekday]}</span>
                <span>{parts.day}</span>
              </header>
              {items.map((post) => {
                const names = post.variants
                  .filter((variant) => variant.enabled)
                  .map((variant) => accounts.find((account) => account.id === variant.accountId))
                  .filter((account) => account !== undefined)
                  .map((account) => PLATFORM_MAP[account.platform].name);
                return (
                  <div className="post-chip" key={post.id}>
                    <button type="button" onClick={() => go("gonderi", post.id)}>
                      <strong>{post.scheduledAt ? formatWhen(post.scheduledAt) : ""}</strong>
                      <div>{post.baseText || "Metinsiz"}</div>
                      <span className="muted">
                        {names.join(", ") || "Ağ yok"} · {STATUS[post.status]}
                      </span>
                    </button>
                  </div>
                );
              })}
            </article>
          );
        })}
      </div>
    </section>
  );
}
