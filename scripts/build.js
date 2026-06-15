// 단일 HTML 앱이라 번들링은 없음 — 필수 요소를 검증한 뒤 dist/로 복사한다.
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const src = path.join(root, "index.html");
const distDir = path.join(root, "dist");

if (!fs.existsSync(src)) {
  console.error("빌드 실패: index.html이 없습니다.");
  process.exit(1);
}

const html = fs.readFileSync(src, "utf8");
const required = ['id="wheel"', 'id="spinBtn"', "</html>"];
for (const marker of required) {
  if (!html.includes(marker)) {
    console.error(`빌드 실패: ${marker} 를 찾을 수 없습니다.`);
    process.exit(1);
  }
}

fs.mkdirSync(distDir, { recursive: true });
fs.copyFileSync(src, path.join(distDir, "index.html"));
console.log("빌드 완료: dist/index.html");
