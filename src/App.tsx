import { useEffect, useState } from "react";
import { go, isRoute, type RouteName } from "./router";
import { Accounts } from "./screens/Accounts";
import { Calendar } from "./screens/Calendar";
import { Composer } from "./screens/Composer";
import { Inbox } from "./screens/Inbox";
import { Library } from "./screens/Library";
import { Today } from "./screens/Today";
import { openInbox, useStore } from "./store";
import { IconBook, IconCalendar, IconHome, IconInbox, IconPen, IconUser, Mark } from "./ui/icons";

const NAV = [
  { id: "bugun", label: "Bugün", icon: IconHome },
  { id: "gonderi", label: "Gönderi", icon: IconPen },
  { id: "takvim", label: "Takvim", icon: IconCalendar },
  { id: "gelen", label: "Gelen kutusu", icon: IconInbox },
  { id: "kutuphane", label: "Kütüphane", icon: IconBook },
  { id: "hesaplar", label: "Hesaplar", icon: IconUser },
] as const;

function parseHash(): { name: RouteName; postId?: string } {
  const raw = location.hash.replace(/^#\/?/, "");
  const [name, postId] = raw.split("/");
  return { name: name && isRoute(name) ? name : "bugun", postId };
}

export function App() {
  const { accounts, inbox } = useStore();
  const [route, setRoute] = useState(() => {
    if (location.hash) return parseHash();
    return { name: (accounts.length ? "bugun" : "hesaplar") as RouteName };
  });

  useEffect(() => {
    if (!location.hash) {
      location.hash = accounts.length ? "/bugun" : "/hesaplar";
    }
    const onHash = () => setRoute(parseHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [accounts.length]);

  const waiting = openInbox(inbox).length;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <Mark />
          Komuta
        </div>
        <nav className="nav">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = route.name === item.id;
            return (
              <button key={item.id} className={active ? "nav-btn active" : "nav-btn"} onClick={() => go(item.id)} type="button">
                <Icon />
                <span>{item.label}</span>
                {item.id === "gelen" && waiting > 0 ? <span className="badge">{waiting}</span> : null}
              </button>
            );
          })}
        </nav>
      </aside>
      <main className="main">
        {route.name === "bugun" ? <Today /> : null}
        {route.name === "gonderi" ? <Composer key={route.postId ?? "yeni"} postId={route.postId} /> : null}
        {route.name === "takvim" ? <Calendar /> : null}
        {route.name === "gelen" ? <Inbox /> : null}
        {route.name === "kutuphane" ? <Library /> : null}
        {route.name === "hesaplar" ? <Accounts /> : null}
      </main>
    </div>
  );
}
