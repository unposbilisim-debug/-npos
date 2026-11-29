import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Account, AppState, InboxItem, Post, Series } from "./types";

const KEY = "komuta.v1";

const EMPTY: AppState = {
  accounts: [],
  posts: [],
  series: [],
  replies: ["Teşekkürler", "Fiyat listesi", "Yarın"],
  inbox: [],
};

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      accounts: parsed.accounts ?? [],
      posts: parsed.posts ?? [],
      series: parsed.series ?? [],
      replies: parsed.replies?.length ? parsed.replies : EMPTY.replies,
      inbox: parsed.inbox ?? [],
    };
  } catch {
    return EMPTY;
  }
}

type Store = AppState & {
  addAccount: (account: Account) => void;
  removeAccount: (id: string) => void;
  savePost: (post: Post) => void;
  removePost: (id: string) => void;
  addSeries: (name: string) => void;
  removeSeries: (id: string) => void;
  setReplies: (replies: string[]) => void;
  replyTo: (id: string, text: string) => void;
  hideInbox: (id: string) => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      const slim: AppState = {
        ...state,
        posts: state.posts.map((post) => ({ ...post, image: undefined })),
      };
      localStorage.setItem(KEY, JSON.stringify(slim));
    }
  }, [state]);

  const store = useMemo<Store>(() => {
    return {
      ...state,
      addAccount(account) {
        setState((current) => ({ ...current, accounts: [...current.accounts, account] }));
      },
      removeAccount(id) {
        setState((current) => ({
          ...current,
          accounts: current.accounts.filter((account) => account.id !== id),
        }));
      },
      savePost(post) {
        setState((current) => {
          const exists = current.posts.some((item) => item.id === post.id);
          return {
            ...current,
            posts: exists ? current.posts.map((item) => (item.id === post.id ? post : item)) : [post, ...current.posts],
          };
        });
      },
      removePost(id) {
        setState((current) => ({ ...current, posts: current.posts.filter((post) => post.id !== id) }));
      },
      addSeries(name) {
        const series: Series = { id: crypto.randomUUID(), name, createdAt: new Date().toISOString() };
        setState((current) => ({ ...current, series: [...current.series, series] }));
      },
      removeSeries(id) {
        setState((current) => ({
          ...current,
          series: current.series.filter((item) => item.id !== id),
          posts: current.posts.map((post) => (post.seriesId === id ? { ...post, seriesId: undefined } : post)),
        }));
      },
      setReplies(replies) {
        setState((current) => ({ ...current, replies: replies.map((reply) => reply.trim()).filter(Boolean).slice(0, 8) }));
      },
      replyTo(id, text) {
        setState((current) => ({
          ...current,
          inbox: current.inbox.map((item) => (item.id === id ? { ...item, repliedText: text } : item)),
        }));
      },
      hideInbox(id) {
        setState((current) => ({
          ...current,
          inbox: current.inbox.map((item) => (item.id === id ? { ...item, hidden: true } : item)),
        }));
      },
    };
  }, [state]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("Store eksik.");
  return store;
}

export function openInbox(items: InboxItem[]): InboxItem[] {
  return items.filter((item) => !item.hidden && !item.repliedText);
}
