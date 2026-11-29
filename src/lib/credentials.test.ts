import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanChatId, cleanInstance, cleanTelegramToken } from "./credentials";

test("mastodon sunucusunu temizler", () => {
  assert.equal(cleanInstance("https://Mastodon.social/home"), "mastodon.social");
});

test("iç adresleri reddeder", () => {
  assert.throws(() => cleanInstance("http://169.254.169.254"), /bağlanılamaz|geçersiz/);
  assert.throws(() => cleanInstance("localhost"), /bağlanılamaz|geçersiz/);
});

test("telegram anahtarı ve kanalı doğrular", () => {
  const token = `123456:${"A".repeat(30)}`;
  assert.equal(cleanTelegramToken(token), token);
  assert.equal(cleanChatId("@atolye"), "@atolye");
  assert.throws(() => cleanTelegramToken("not-a-token"), /geçersiz/);
});
