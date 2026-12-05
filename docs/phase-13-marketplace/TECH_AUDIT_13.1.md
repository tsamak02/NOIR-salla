# Phase 13.1 — Technical Audit (re-verified 2026-12-05)

Commands run from project root with existing `package.json` scripts only.

| Gate | Command | Exit |
| --- | --- | --- |
| Install | `pnpm install --frozen-lockfile` | 0 |
| TypeScript | `pnpm typecheck` | 0 |
| Manifest | `pnpm check:manifest -- --strict` | 0 (0 errors, 0 warnings) |
| Unit tests | `pnpm test` | 0 — **9 files / 38 tests** |
| Production build | `pnpm build` | 0 — Client + SSR |
| Theme doctor | `salla theme doctor` | OK (node 26.13.1 · pnpm 12.18.0 · git) |

## Bundle (this run)

- `dist/client/assets` ZIP ≈ **507.83 KiB**
- `dist/client` ZIP ≈ **516.79 KiB**
- Largest client JS: `shared-common-*.js` ≈ **497 KB** raw (under Vite 500 KB warn threshold)

Public theme soft target **1 MB** compressed client assets: **pass** on this measurement.

## Security / audit (`pnpm audit --prod`)

**19 vulnerabilities** reported (1 low · 12 moderate · 6 high).

High findings are **transitive via `@salla.sa/twilight-theme-engine`** (vite 8.2.x path, undici via wrangler/miniflare). Safe handling for this phase:

- Do **not** force major unrelated package upgrades that break Twilight compatibility.
- Track upstream engine releases for patched vite/undici.
- Theme source keeps HTML/CSS sanitization paths already in place; no secrets committed (`.env` gitignored).
- Fake listing contacts removed from `twilight.json` pending real support data.

## Other checks

- React versions pinned `19.2.8` in package.json.
- No local git history of secrets (repository was uninitialized before Phase 13).
- `preview-demo/`, `.env*`, `twilight.preview.json` remain gitignored.
