import assert from "node:assert/strict";
import { test } from "node:test";
import { formatWhen, listSlots, nextOpening } from "./schedule";

test("aynı günün boş saatini seçer", () => {
  const from = new Date("2026-11-30T10:00:00+03:00");
  const when = nextOpening([{ day: 0, hour: 19 }], [], from);
  assert.equal(when?.toISOString(), "2026-11-30T16:00:00.000Z");
  assert.equal(when && formatWhen(when.toISOString()), "Pzt 19:00");
});

test("geçmiş saati atlayıp ertesi slota gider", () => {
  const from = new Date("2026-11-30T20:00:00+03:00");
  const when = nextOpening(
    [
      { day: 0, hour: 19 },
      { day: 1, hour: 12 },
    ],
    [],
    from,
  );
  assert.equal(when?.toISOString(), "2026-12-01T09:00:00.000Z");
});

test("sıradaki saatler dolu olanı da listeler", () => {
  const from = new Date("2026-11-30T10:00:00+03:00");
  const slots = listSlots([{ day: 0, hour: 19 }], from, 2);
  assert.equal(slots[0]?.toISOString(), "2026-11-30T16:00:00.000Z");
  assert.equal(slots[1]?.toISOString(), "2026-12-07T16:00:00.000Z");
});

test("dolu slotu atlar", () => {
  const from = new Date("2026-11-30T20:00:00+03:00");
  const when = nextOpening([{ day: 1, hour: 12 }], ["2026-12-01T09:00:00.000Z"], from);
  assert.equal(when?.toISOString(), "2026-12-08T09:00:00.000Z");
});
