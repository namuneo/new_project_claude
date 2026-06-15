const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

test("필수 UI 요소가 모두 존재한다", () => {
  const ids = ["wheel", "spinBtn", "result", "chips", "menuInput", "addBtn", "historyList"];
  for (const id of ids) {
    assert.ok(html.includes(`id="${id}"`), `id="${id}" 요소가 누락됨`);
  }
});

test("localStorage 키가 정의되어 있다", () => {
  assert.ok(html.includes("lunch-roulette-menus"), "메뉴 저장 키 누락");
  assert.ok(html.includes("lunch-roulette-history"), "히스토리 저장 키 누락");
});

test("프리셋 메뉴가 2개 이상이다", () => {
  const m = html.match(/const PRESET = \[([^\]]+)\]/);
  assert.ok(m, "PRESET 정의를 찾을 수 없음");
  const items = m[1].split(",").filter(s => s.trim());
  assert.ok(items.length >= 2, "룰렛을 돌리려면 프리셋 메뉴가 2개 이상이어야 함");
});

test("스핀 안전장치가 존재한다", () => {
  assert.ok(html.includes("transitionend"), "transitionend 핸들러 누락");
  assert.ok(html.includes("setTimeout"), "백그라운드 탭 폴백 타이머 누락");
});
