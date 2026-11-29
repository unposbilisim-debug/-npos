const NAMES = ["bugun", "gonderi", "takvim", "gelen", "kutuphane", "hesaplar"] as const;

export type RouteName = (typeof NAMES)[number];

export function isRoute(value: string): value is RouteName {
  return NAMES.some((name) => name === value);
}

export function go(name: RouteName, postId?: string) {
  location.hash = postId ? `/${name}/${postId}` : `/${name}`;
}
