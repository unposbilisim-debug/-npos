import assert from "node:assert/strict";
import { test } from "node:test";
import { adaptText, charCount, hasLink } from "./adapt";

test("YouTube ilk satırı başlık yapar", () => {
  const text = adaptText("Yeni raf turu\nAtölyede çektim.", "youtube", "gonderi");
  assert.equal(text, "Yeni raf turu");
});

test("Bluesky ilk cümlede kalır ve sınırı keser", () => {
  const text = adaptText(`${"a".repeat(320)}. devam`, "bluesky", "gonderi");
  assert.equal(charCount(text), 300);
  assert.ok(text.endsWith("…"));
});

test("link uyarısı için adres aranır", () => {
  assert.equal(hasLink("bak https://atolye.co/raf"), true);
  assert.equal(hasLink("link yok"), false);
});
