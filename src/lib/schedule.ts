export const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] as const;

export type Slot = { day: number; hour: number; minute?: number };

const WEEKDAY_INDEX: Record<string, number> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6,
};

export type IstanbulParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  weekday: number;
};

export function istanbulParts(date: Date): IstanbulParts {
  const formatted = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    weekday: "short",
  }).formatToParts(date);
  const parts = Object.fromEntries(formatted.map((part) => [part.type, part.value]));
  let hour = Number(parts.hour);
  if (hour === 24) hour = 0;
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour,
    minute: Number(parts.minute),
    weekday: WEEKDAY_INDEX[parts.weekday] ?? 0,
  };
}

export function atIstanbul(year: number, month: number, day: number, hour: number, minute = 0): Date {
  const pad = (value: number) => String(value).padStart(2, "0");
  return new Date(`${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00+03:00`);
}

export function formatDay(date: Date): string {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "numeric",
    month: "long",
  }).format(date);
}

export function formatWhen(iso: string): string {
  const parts = istanbulParts(new Date(iso));
  const hh = String(parts.hour).padStart(2, "0");
  const mm = String(parts.minute).padStart(2, "0");
  return `${WEEKDAYS[parts.weekday]} ${hh}:${mm}`;
}

export function formatSlotLabel(iso: string): string {
  const parts = istanbulParts(new Date(iso));
  const date = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
  return `${WEEKDAYS[parts.weekday]} ${date} ${formatClock(parts.hour, parts.minute)}`;
}

export function formatClock(hour: number, minute = 0): string {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function slotKey(year: number, month: number, day: number, hour: number): string {
  return `${year}-${month}-${day}-${hour}`;
}

export function listSlots(slots: Slot[], from: Date, count: number): Date[] {
  const found: Date[] = [];
  let cursor = from;
  while (found.length < count) {
    const next = nextOpening(
      slots,
      found.map((item) => item.toISOString()),
      cursor,
    );
    if (!next) break;
    found.push(next);
    cursor = next;
  }
  return found;
}

export function nextOpening(slots: Slot[], occupiedIso: string[], from: Date): Date | null {
  if (slots.length === 0) return null;
  const occupied = new Set(
    occupiedIso.map((iso) => {
      const parts = istanbulParts(new Date(iso));
      return slotKey(parts.year, parts.month, parts.day, parts.hour);
    }),
  );
  const origin = istanbulParts(from);
  const noon = atIstanbul(origin.year, origin.month, origin.day, 12);
  const ordered = [...slots].sort(
    (a, b) => a.day - b.day || a.hour - b.hour || (a.minute ?? 0) - (b.minute ?? 0),
  );

  for (let offset = 0; offset < 21; offset += 1) {
    const cursor = istanbulParts(new Date(noon.getTime() + offset * 86_400_000));
    for (const slot of ordered) {
      if (slot.day !== cursor.weekday) continue;
      const when = atIstanbul(cursor.year, cursor.month, cursor.day, slot.hour, slot.minute ?? 0);
      if (when.getTime() <= from.getTime() + 30_000) continue;
      const key = slotKey(cursor.year, cursor.month, cursor.day, slot.hour);
      if (occupied.has(key)) continue;
      return when;
    }
  }
  return null;
}

export function startOfIstanbulWeek(date: Date): Date {
  const parts = istanbulParts(date);
  const noon = atIstanbul(parts.year, parts.month, parts.day, 12);
  return new Date(noon.getTime() - parts.weekday * 86_400_000);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000);
}
