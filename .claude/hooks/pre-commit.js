// Claude Code PreToolUse 훅: git commit 실행 전에 lint → build → test를 돌리고,
// 하나라도 실패하면 커밋을 차단한다. git commit이 아닌 명령은 즉시 통과시킨다.
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");

let raw = "";
try {
  raw = fs.readFileSync(0, "utf8");
} catch {
  process.exit(0); // stdin이 없으면 판단 불가 — 차단하지 않는다
}

let command = "";
try {
  // PowerShell 파이프 등이 붙이는 BOM 제거
  command = JSON.parse(raw.replace(/^\uFEFF/, "").trim()).tool_input?.command || "";
} catch {
  process.exit(0);
}

// "git commit"이 포함된 명령에만 반응 (체이닝된 "git add; git commit"도 잡는다)
if (!/\bgit\b[^\n;|&]*\bcommit\b/.test(command)) {
  process.exit(0);
}

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const failed = [];
const logs = [];

for (const step of ["lint", "build", "test"]) {
  const r = spawnSync("npm", ["run", step], {
    shell: true,
    encoding: "utf8",
    cwd: projectDir,
    timeout: 90000
  });
  if (r.status !== 0) {
    failed.push(step);
    logs.push(`--- ${step} ---\n${(r.stdout || "") + (r.stderr || "")}`.trim());
  }
}

if (failed.length > 0) {
  // process.exit()는 파이프된 stdout이 플러시되기 전에 프로세스를 죽일 수 있으므로
  // 출력 후에는 자연 종료에 맡긴다.
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason:
        `프리커밋 검사 실패: ${failed.join(", ")} — 아래 출력을 보고 문제를 고친 뒤 다시 커밋하세요.\n` +
        logs.join("\n").slice(0, 4000)
    }
  }) + "\n");
}
