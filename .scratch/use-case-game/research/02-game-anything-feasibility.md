# 02 — Game-Anything (HKUDS) feasibility for a Use Case Diagram classroom game

Researched 2026-12-09 against repo state at commit `449c520057af3b12c2aff948e185b53b5eb824a2` (pushed 2026-12-09 06:08 UTC). Permalinks below use that commit so they don't drift; `B` = `https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2`. No repo code was cloned or executed. Sources were read via `gh api` and raw.githubusercontent.com.

## สรุปภาษาไทย (Thai summary)

- **ไม่แนะนำให้ใช้ Game-Anything สำหรับงานนี้**: กฎของโปรเจกต์เองเขียนไว้ชัดว่า "A real game, never a learning game … No lesson screens, glossary pop-ups, quizzes or edu-app UI" และ skill หลักระบุว่า "Not for quizzes, lesson apps" ตัว AI ที่ทำตาม harness จะพยายามเปลี่ยนเกมจัดประเภท/ฝึกวาดไดอะแกรมให้กลายเป็นเกมจำลองสถานการณ์ (simulation)
- **ไม่มี template ใดที่รองรับการลากวางโหนดหรือการลากเส้นเชื่อมระหว่างโหนด**: มี template แนวเกม 31 แบบกับ engine template 6 แบบ แต่การควบคุมเป็นแบบ "คลิกที่วัตถุเพื่อทำ action" (discrete hotspot) และ `pointermove` ที่เจอในโค้ด template มีไว้เลื่อนกล้องเท่านั้น
- **ใช้กับ Claude Code อย่างเดียวได้ ไม่ต้องมี API key อื่น**: การสร้างภาพ/วิดีโอ/เสียงด้วย AI (OpenAI, Replicate, FAL ฯลฯ) เป็นตัวเลือกเสริม แต่ไม่มีข้อมูลค่าใช้จ่ายหรือจำนวน token อย่างเป็นทางการเลย
- **ผลลัพธ์เป็นเว็บแบบ static (HTML/JS) โฮสต์บนเว็บเซิร์ฟเวอร์ธรรมดาหรือ GitHub Pages ได้**: แต่ไม่มีระบบเก็บคะแนนนักศึกษาให้อาจารย์ เพราะ telemetry ไม่มีการส่งข้อมูลออก, stats-worker นับได้แค่จำนวนครั้งที่เล่น และประวัติ 5 ครั้งล่าสุดเก็บไว้ในเบราว์เซอร์ของแต่ละเครื่องเท่านั้น
- **ภาษาไทย**: schema ยอมรับ locale ใดก็ได้ แต่ runtime ของ template ตายตัวไว้ที่ en/zh-CN (`pick = lang === 'zh-CN' ? 'zh-CN' : 'en'`) ต้องแก้โค้ดเอง และยังไม่มีการตรวจสอบว่าฟอนต์แสดงอักษรไทยได้ (unverified)
- **บน Windows ยังไม่เสถียร**: เอกสาร harness บอกให้ใช้ WSL และระบุว่า "Native Windows installation is unverified", CI รันบน Ubuntu อย่างเดียว, PR #17 ที่แก้บั๊ก EPERM ของ `ga init --style` ยังไม่ merge, และโปรเจกต์เพิ่งเปิดตัวได้ 3 วัน
- **ข้อควรระวังด้านความปลอดภัย**: ใน issue #1 ผู้ดูแลแจ้งว่ามีคนโพสต์คำสั่ง PowerShell `iex (irm …)` ที่เป็นมัลแวร์ และลบไปแล้ว ห้ามคัดลอกคำสั่งติดตั้งจาก issue มารัน
- **ข้อแนะนำ (เป็นความเห็น)**: ให้ Claude Code เขียนเกมเป็น HTML/JS หน้าเดียวโดยตรง (ใช้ไลบรารีไดอะแกรม หรือเขียน SVG/drag เอง) เร็วกว่ามาก (ประมาณ 1–2 สัปดาห์ เทียบกับ 3–5 สัปดาห์ขึ้นไปถ้าใช้ไปป์ไลน์ 9 ขั้นของ GA) และควบคุมเรื่องภาษาไทยกับการเก็บคะแนนได้เอง

---

## Part A — Facts (cited)

### 1. Templates and engines; fit for diagram building or classification

**What exists**

- **31 genre templates** (directories under `harness/kits/genre-templates/`, each with a README table row): room-management, card-roguelite, builder-sandbox, action-rpg, auto-battler, balance-3d, branching-story, breeding-sim, card-duel, city-builder, conveyor-action, courtroom-reaction, fishing, forecast-duel, grid-tactics, investigation, logic-puzzle, orbital-puzzle, platformer, policy-turns, production-chain, racing, rts-lite, soaring-race, sports, story-rpg, survival-crafting, timing-arcade, tower-defense, traffic-3d, truss-bridge. Source: [B/harness/kits/genre-templates/README.md#L5-L41](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/kits/genre-templates/README.md#L5-L41) and the repo tree at [api.github.com/repos/HKUDS/Game-Anything/git/trees/main?recursive=1](https://api.github.com/repos/HKUDS/Game-Anything/git/trees/main?recursive=1).
- **Engine templates** for `ga init --engine`: `plain` (→ `browser`, a canvas plus DOM-hotspot starter), `realtime`, `scene` (Phaser-based), `3d` (Three.js), and the `unity` and `godot` web-export starters. Sources: [B/harness/cli/lib/init.mjs#L8](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/cli/lib/init.mjs#L8), [#L129-L130](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/cli/lib/init.mjs#L129-L130), [B/harness/kits/engine-templates/README.md](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/kits/engine-templates/README.md). The scene template imports `./life/phaser.js` ([scene/game/main.js#L3](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/kits/engine-templates/scene/game/main.js#L3)) and the 3d template imports `three.module.js` ([3d/game/scene.js#L1](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/kits/engine-templates/3d/game/scene.js#L1)).
- **13 style packs, all marked "preview"**: [B/CHANGELOG.md](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/CHANGELOG.md) (0.1.1 section).

**Interaction model**

- The browser starter's rules header says: "Every non-idle action names the world object it acts on (`at`), so the view can put its hotspot on that object." Actions are a discrete list returned by `actions(S)` and applied by `apply(S, a)`. Sources: [B/harness/kits/engine-templates/browser/game/rules.js#L1-L30](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/kits/engine-templates/browser/game/rules.js#L1-L30).
- I grepped all template `.js/.mjs/.html` files (344 files) for `dragstart|pointermove|draggable|'drag'|onDrag|dragover`. There were only two hits:
  - Camera panning in the scene template ([B/harness/kits/engine-templates/scene/game/main.js#L376-L391](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/kits/engine-templates/scene/game/main.js#L376-L391)).
  - A generic input helper in the 3d template ([3d/game/three/input.js#L51](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/kits/engine-templates/3d/game/three/input.js#L51)).
  - No template implements node drag-and-drop or drawing edges between nodes.
- Changing the action space needs new code: "A new rules module is needed when the domain changes the action space or the transition model." ([B/harness/kits/genre-templates/README.md#L88](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/kits/genre-templates/README.md#L88))
- Agent support is on by default. It requires headless determinism, observations, legal actions, reward, a terminal verifier, difficulty tiers, train and held-out seeds, baselines and a run card ([B/harness/skills/game-anything/references/product-rules.md](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/skills/game-anything/references/product-rules.md), rule 9). It can be turned off with `claims.agents: false`, and rule-fidelity checks with `claims.knowledge: false` ([B/harness/README.md#L174-L177](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/README.md#L174-L177); schema defaults in [B/harness/kits/schemas/ga.schema.json#L29-L30](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/kits/schemas/ga.schema.json#L29-L30)).

**Design bias (the decisive point)**

- Product rule 1: "**A real game, never a learning game.** … No lesson screens, glossary pop-ups, quizzes or edu-app UI inside the game." ([B/harness/skills/game-anything/references/product-rules.md#L7-L9](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/skills/game-anything/references/product-rules.md#L7-L9)). That file also says "Where another file disagrees, this page wins."
- The entry skill description says: "Make an original browser game whose outcomes follow the real rules of its domain … **Not for quizzes, lesson apps** or copies of existing games." ([B/harness/skills/game-anything/SKILL.md#L3](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/skills/game-anything/SKILL.md#L3))
- The README markets "No passive quizzes: The knowledge is embedded in the rules of the game" ([B/README.md#L34](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/README.md#L34)). It describes games "whose rules encode the key ideas".
- "Activity first … fish → a fishing game" (product rule 3, same file).
- Closest analogs among the launch games:
  - **Piece by Piece** (hanzi) teaches classification-like knowledge (meaning and sound components) wrapped as an "order-rush shop sim": "snap a meaning part onto a sound part … before the queue walks off" ([B/games/hanzi/ga.json](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/games/hanzi/ga.json)).
  - **Objection!** is about identifying hearsay and similar grounds ([B/README.md](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/README.md), "Learn by Playing").
  - The `conveyor-action` template is a realtime threshold sort, and `logic-puzzle` routes signals through plugs ([genre-templates README](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/kits/genre-templates/README.md#L19-L25); [logic-puzzle README](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/kits/genre-templates/logic-puzzle/README.md)).
- The roadmap says "Today Big-O Warehouse is the only game on computing" ([B/README.md#L450](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/README.md#L450)).

### 2. API keys, Claude Code alone, cost

- **Supported coding hosts.** Codex, Claude Code, WorkBuddy, Gemini CLI, Cursor, OpenCode, GitHub Copilot and nanobot are supported. Only Codex and Claude Code have both "Automated review" and "Model host" ([B/integrations/HOSTS.md](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/integrations/HOSTS.md), hosts:support table; [B/harness/cli/lib/hosts.json](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/cli/lib/hosts.json)).
- **Claude Code needs only its own login.** The review host detection looks for `ANTHROPIC_API_KEY`, `CLAUDE_CODE_OAUTH_TOKEN` or `CLAUDE_CONFIG_DIR` ([B/harness/cli/lib/review-host.mjs#L16](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/cli/lib/review-host.mjs#L16)).
- **Generated media is optional.** Product rule 5 says: "Code-drawn art plus open-licence assets is the default; image, video or music generation is optional and no step may require it." ([product-rules.md#L21-L26](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/skills/game-anything/references/product-rules.md#L21-L26)). HOSTS.md says "Generated media is optional and depends on the tools available to your agent" ([HOSTS.md#L46](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/integrations/HOSTS.md#L46)).
- **Optional provider env vars** detected for generation ([B/harness/cli/lib/capabilities.mjs#L16-L18](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/cli/lib/capabilities.mjs#L16-L18)):
  - image: `OPENAI_API_KEY`, `REPLICATE_API_TOKEN`, `FAL_KEY`
  - video: `RUNWAYML_API_SECRET`, `OPENAI_API_KEY`, `REPLICATE_API_TOKEN`, `FAL_KEY`
  - mesh: `MESHY_API_KEY`, `TRIPO_API_KEY`, `REPLICATE_API_TOKEN`, `FAL_KEY`
  - `ga assets gen` calls OpenAI with `OPENAI_API_KEY` ([B/harness/cli/lib/assets.mjs#L228-L232](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/cli/lib/assets.mjs#L228-L232)).
  - Audio defaults to a bundled synthesis kit. Generated audio needs "an available, verified tool and approved rights and budget" ([B/harness/skills/ga-audio/SKILL.md#L39](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/skills/ga-audio/SKILL.md#L39)).
- **Model calls in `ga verify` are opt-in.**
  - First-look: "A deterministic match passes immediately. With `--firstlook-provider <host>`, an unmatched answer goes to the selected `codex`, `claude` or `command:<argv>` host" ([B/harness/README.md#L237-L240](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/README.md#L237-L240)).
  - Without a provider, a local human newcomer answers instead (L244-L256).
  - Independent reviews run either in a fresh agent session (`ga session … --host claude --run`) or as a manual ticket ([HOSTS.md](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/integrations/HOSTS.md), "Same-host independent review").
- **Cost and token figures.** There are no official cost, token or time estimates anywhere in README, harness README, CONTRIBUTING, CHANGELOG or the skills I read. The only figure is from a **third-party user report on nanobot** (issue #1): the 35 skill descriptions inject about 2.6k tokens per session ([issue #1](https://github.com/HKUDS/Game-Anything/issues/1)).
- **Model-heavy steps the pipeline mandates.** The workflow requires a clarify interview, style mock-ups per platform and locale, greybox, slice, and "two or three feedback rounds". Every visible change must be screenshotted with `ga shots` and looked at, and reviews must run in fresh sessions ([B/harness/skills/game-anything/SKILL.md](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/skills/game-anything/SKILL.md); product rules 14-15).

### 3. Output, hosting, teacher data, Thai

**Static output and hosting**

- Games are plain browser packages (`ga.json` plus `game/index.html`, `rules.js`, `main.js`, `i18n/*.json`), for example [B/games/hanzi/ga.json](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/games/hanzi/ga.json) (`"entry": "game/index.html"`).
- The GameHub static release builds offline ZIPs: "Extract the full ZIP and double-click `index.html`" ([B/gamehub/README.md#L27](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/gamehub/README.md#L27)).
- The hub supports GitHub Pages via `deploy-hub.yml` with `HUB_PAGES=true`. It recommends serving each game on its own HTTPS origin for isolation ([gamehub/README.md#L25](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/gamehub/README.md#L25), [#L44-L48](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/gamehub/README.md#L44-L48)). (Inferred from the package layout, not stated by the repo: per-origin isolation is a hub concern, and a single game is just static files.)

**Teacher-usable score collection: none built in**

- `telemetry.mjs` is described as "Optional browser recorder and shared first-play diagnostics. No dependencies or transport." ([B/harness/cli/lib/telemetry.mjs#L1](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/cli/lib/telemetry.mjs#L1)). It is a playtest recorder for QA, not a gradebook.
- The GameHub stats worker (Cloudflare Worker + KV) accepts only `play`, `download` and `agent-run` events. It returns aggregate counts and stores per-day hashed-IP keys. It holds no per-student scores or results ([B/gamehub/stats-worker/README.md#L13-L15](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/gamehub/stats-worker/README.md#L13-L15)).
- The "last five results" feature (merged PR #16, 2026-12-08) is per-browser: "The browser saves each result separately" ([PR #16](https://github.com/HKUDS/Game-Anything/pull/16)).

**Thai language**

- The schema accepts any BCP-47 locale list ([ga.schema.json#L327-L333](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/kits/schemas/ga.schema.json#L327-L333)). The localization toolkit documents "Add a third release locale" while keeping zh-CN and en ([B/harness/skills/ga-localization/references/toolkit.md#L96-L117](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/skills/ga-localization/references/toolkit.md#L96-L117)).
- Runtime locale choice is hard-coded: `const pick = (lang) => (lang === 'zh-CN' ? 'zh-CN' : 'en');` ([B/games/bridge/game/i18n.js#L4](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/games/bridge/game/i18n.js#L4)). Issue #10 confirms "Locale choice is fixed to `en` and `zh-CN` in each game's `i18n.js`", and also notes the hub font ships only a Latin subset ([issue #10](https://github.com/HKUDS/Game-Anything/issues/10), open, no maintainer decision yet).
- The localization skill is written for "native Simplified Chinese and English game copy" ([B/harness/skills/ga-localization/SKILL.md#L3](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/skills/ga-localization/SKILL.md#L3)).
- Thai glyph coverage of the style-pack display fonts is **unverified**. I did not check every bundled `display.woff2`.
- The GameHub catalogue requires en and zh-CN ([README.md#L214](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/README.md#L214)). That matters only if publishing to GameHub.

### 4. Windows reality and stability

**Install guidance conflicts across docs**

- The harness README says: "Use WSL … Run the Bash installer and the harness from the WSL Linux filesystem. The workspace installer and host-session scripts use Unix shell commands and symlinks. Native Windows installation is unverified." ([B/harness/README.md#L18-L23](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/harness/README.md#L18-L23))
- The top README says: "On Windows, run it from Git Bash or WSL" ([README.md#L256](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/README.md#L256)).

**CI and Windows bugs**

- CI runs only on `ubuntu-24.04` ([B/.github/workflows/test.yml#L14](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/.github/workflows/test.yml#L14)). Several PR authors note that Windows bugs slipped through for this reason.
- Windows bugs found in the first three days (all reported by users):
  - [#1](https://github.com/HKUDS/Game-Anything/issues/1): `ga init` EPERM on directory rename. Fixed for template materializers.
  - [#6](https://github.com/HKUDS/Game-Anything/issues/6) / [PR #8](https://github.com/HKUDS/Game-Anything/pull/8): CRLF checkouts break sync checks. Merged.
  - [#7](https://github.com/HKUDS/Game-Anything/issues/7) / [PR #9](https://github.com/HKUDS/Game-Anything/pull/9): `npm` spawned without a shell gives ENOENT. Merged.
  - [PR #14](https://github.com/HKUDS/Game-Anything/pull/14): Git Bash's GNU tar broke `install.sh`. Merged 2026-12-08.
  - **[PR #17](https://github.com/HKUDS/Game-Anything/pull/17), still OPEN**: `ga init` with a style pack "fail[s] there with `EPERM`" on Windows 11. The same PR reports that `session --run` fails on Windows with `host exited -4058` because "`/bin/sh` does not exist on Windows". That affects the automated-review path.
- Installer: it downloads Playwright Chromium, about 150 MB per issue #1. It warns if that fails and suggests `npx --no-install playwright install chromium` ([README.md#L260](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/README.md#L260); [B/scripts/install.sh#L56-L60](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/scripts/install.sh#L56-L60)).

**Security signal**

- In issue #1 the maintainer wrote that an earlier reply asking users to paste `iex (irm ...)` into PowerShell "was malicious code, deleted", and advised anyone who ran it to check their machine and change passwords ([issue #1](https://github.com/HKUDS/Game-Anything/issues/1), maintainer comment, translated from Chinese).

**Maturity**

- The repo was created 2026-12-06. It has about 3,717 stars, version 0.1.1, 8 open issues/PRs, and daily pushes ([api.github.com/repos/HKUDS/Game-Anything](https://api.github.com/repos/HKUDS/Game-Anything); [B/package.json](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/package.json)).
- The installer changed incompatibly on day 2: the host flag was removed and plugin manifests were dropped ([CHANGELOG.md](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/CHANGELOG.md), Unreleased).

### 5. Pipeline facts relevant to effort

- The nine steps are: clarify (`requirements.json`, `design/knowledge.json`, `spec-check`), style approval checkpoint on every device and locale, `ga init` from a template, greybox checkpoint, playable slice, 2-3 revision rounds with people, `ga verify` (six checks), `ga pack`, and `ga publish` ([B/README.md#L183-L199](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/README.md#L183-L199)).
- Pack and publish exist for store media and the GameHub registry.
- "Acceptance is a session, not one shot" (product rule 14).

---

## Part B — Judgment (my assessment, not from the repo)

### Fit for the use-case-diagram game

- **"Build a use case diagram from a scenario"** fits poorly.
  - It needs free placement of actors and use cases, drawing association, include, extend and generalization edges, and checking a graph against an answer key.
  - None of the 31 templates or 6 engines provides node drag or edge drawing. The action model is discrete "act on object X" hotspots.
  - You would write a new rules module and view anyway, which removes most of what a template saves you.
  - The harness's own skill would push back on a quiz-like or "edu-app UI" design, by its explicit rule 1.
- **"Classify candidate items"** (actor vs. use case vs. noise; include vs. extend) could be forced into GA as a sim, Piece-by-Piece style. An example: a "requirements desk" where stakeholder requests arrive and you route them before the queue walks off.
  - That adds design and art work and timer pressure that first-years don't need.
  - It distorts the instructor's goal, which is explicit diagram skill plus feedback.
  - Quiz-like feedback is what the instructor wants, and GA explicitly forbids it inside the game.
- **The harness's value is elsewhere.** Its strengths are domain-rule simulations, RL-trainable environments, bilingual zh/en polish and GameHub publishing. None of these is a requirement here. The things this project does need are Thai, score collection for 120 students, and diagram editing. GA supplies none of them.

### Effort comparison (rough ranges, judgment)

Assumptions: one instructor plus Claude Code, Windows 11, students on notebooks, a 3-4 week window. Human time for playtesting and revisions is needed in both options. GA formalizes it but doesn't remove it.

| Item | GA full 9-step pipeline | GA minimal (claims.agents/knowledge = false, no pack/publish) | Plain HTML/JS SPA via Claude Code |
| --- | --- | --- | --- |
| Setup on Windows | WSL + Node + Chromium inside WSL. Move the project off the OneDrive path into the WSL filesystem. Risk from the open EPERM / `/bin/sh` bugs: 0.5-2 days | Same | Node optional. Any editor plus a browser: under 0.5 day |
| Fitting the mechanic | New rules module, view and input layer for drag and connect, fighting template assumptions and rule 1: 4-8 days | 3-6 days | Diagram canvas with drag and connect (e.g. JointJS/joint core, React Flow, or custom SVG) plus answer-key checker: 3-6 days |
| Thai | Patch `i18n.js` per game, add a `th` table, check fonts and the locale verifier, and keep zh-CN/en if any check or portfolio requires them: 1-2 days | 1 day | Write Thai copy directly with a Thai web font (e.g. Sarabun/Noto Sans Thai): about 0.5 day |
| Ceremony | Interview, requirements, knowledge.json with sources, style and greybox checkpoints, 6-check verify, reviews in fresh sessions, pack: 4-8 days plus heavy model usage | Checkpoints plus a reduced verify: 2-3 days | None required. Do 1-2 informal playtests: 1-2 days |
| Score collection for the teacher | Not provided. Build it yourself. Same cost as the right-hand column, plus integration with the GA structure | Same | Google Sheets via Apps Script, Firebase, or CSV/JSON export plus a code students submit: 1-2 days |
| **Total** | **About 3-5+ weeks. High schedule risk.** | **About 2-3 weeks. Still medium-high risk.** | **About 1-2 weeks. Low risk. Leaves time to write scenarios.** |

The largest cost in the GA columns is fitting a diagram-editing activity into a harness built for discrete-action simulations. That cost is not the scaffolding.

### Recommendation

**Do not use Game-Anything for this course in this timeframe.** Have Claude Code build a plain static single-page app directly. Host it on GitHub Pages or the university web server, and pick a dedicated diagram library or plain SVG for drag and connect.

Reasons:

1. GA's own product rules reject quiz and lesson-style designs, which is exactly the feedback loop needed.
2. No template supports node or edge diagram editing.
3. Thai needs code changes, and font coverage is unverified.
4. There is no per-student score collection.
5. Native Windows support is officially unverified, a known Windows bug is still unmerged, and the project is 3 days old and changing daily.
6. The full pipeline's checkpoint and verification ceremony, model-hosted reviews and agent-training requirements add weeks without serving the learning goal.

**Optional and low cost.** It is worth borrowing ideas, not code:

- The "start / pause / retry" flow.
- Immediate consequence feedback.
- The "last five results" history.
- Seeded scenarios for replay.

The MIT licence would also allow reading their code for patterns ([B/LICENSE](https://github.com/HKUDS/Game-Anything/blob/449c520057af3b12c2aff948e185b53b5eb824a2/LICENSE)). If the instructor still wants to try GA, use WSL only. Never paste install commands from issues or comments (see issue #1). Treat it as a side experiment, not the delivery path.

### Open questions / not verified

- Whether any bundled display font contains Thai glyphs. I did not inspect the `.woff2` files.
- The real token spend of a full GA run with Claude Code. Nothing is published, and I did not run it.
- Whether PR #17 merges soon, and whether the `/bin/sh` session issue gets a fix.
