# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

점심 메뉴 룰렛 — 빌드 없이 동작하는 단일 파일 바닐라 웹 앱. 모든 앱 코드(HTML + CSS + JS)가 `index.html` 하나에 인라인으로 들어 있다. 외부 런타임 의존성은 없고, devDependencies는 ESLint뿐이다. UI와 코드 주석, 커뮤니케이션은 한국어를 사용한다.

## 명령어

```powershell
npm run lint    # eslint-plugin-html로 index.html의 인라인 JS 검사
npm run build   # 필수 마커 검증 후 dist/index.html로 복사 (번들링 없음)
npm test        # node --test tests/ (Node 내장 테스트 러너, 의존성 없음)
node --test tests/smoke.test.js   # 단일 테스트 파일 실행
```

앱 실행은 `Start-Process .\index.html` (브라우저에서 열기)로 충분하다.

## 아키텍처에서 주의할 불변식

- **룰렛 각도 체계**: 세그먼트 i는 캔버스에서 상단(-90°)부터 시계 방향으로 `[-90° + i·seg, -90° + (i+1)·seg)`에 그려진다. 스핀은 "결과 먼저" 방식 — 당첨 인덱스를 먼저 뽑고, `rotation mod 360 == (360 - (winner·segDeg + offset)) mod 360`이 되도록 목표 각도를 계산해 CSS transition으로 회전시킨다. 휠 그리기(`drawWheel`)와 각도 계산(`spin`)의 시작 각도 규약이 어긋나면 포인터와 결과가 불일치하므로 한쪽만 수정하면 안 된다.
- **스핀 시간 결합**: CSS `transition: transform 4s`와 JS 폴백 `setTimeout(done, 4300)`은 함께 움직여야 한다. 폴백이 transition보다 먼저 발화하면 회전 중에 결과가 표시된다.
- **테스트가 문자열 마커에 의존**: `tests/smoke.test.js`와 `scripts/build.js`는 `id="wheel"`, `id="spinBtn"`, `const PRESET = [...]`, localStorage 키(`lunch-roulette-menus`, `lunch-roulette-history`) 같은 문자열을 index.html에서 직접 검사한다. 요소 id나 상수 이름을 바꾸면 테스트/빌드도 같이 고쳐야 한다.
- DOM 삽입은 `textContent`만 사용한다 (사용자 입력이 그대로 화면에 들어가므로 `innerHTML` 조립 금지).

## Claude Code 커스터마이징

- **프리커밋 훅**: `.claude/settings.json`의 PreToolUse 훅이 `git commit`이 포함된 셸 명령 전에 `.claude/hooks/pre-commit.js`를 실행해 lint → build → test를 돌리고, 실패하면 커밋을 차단한다. 커밋이 막히면 해당 검사부터 고칠 것.
- **코드 리뷰**: 리뷰 요청 시 `code-reviewer` 서브에이전트(`.claude/agents/`)를 사용한다. 이 에이전트는 `project-code-review` 스킬(`.claude/skills/`)의 절차(버그/정확성 → 가독성 → 성능, 보고 전 자기 반박 검증)를 따른다.
