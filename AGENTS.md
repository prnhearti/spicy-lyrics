# AGENTS.md

Spicetify extension (not a standalone app) — "Spicy Lyrics" runs inside the Spotify desktop client and depends on `window.Spicetify` / `Spicetify.Platform.*` globals that exist only at runtime inside Spotify. Types are in `src/types/spicetify.d.ts` (hand-maintained, no package). See `src/app.tsx` for the boot sequence; `project/config.ts` holds name/version.

## Commands

```bash
bun install          # deps (bun.lock; .npmrc adds the @jsr registry)
bun run dev          # watch mode: builds, copies to Spicetify Extensions dir, runs `spicetify apply`
bun run build        # oxfmt + build → dist/spicy-lyrics.js, then copy + `spicetify apply`
bun run lint         # oxlint (passes; many pre-existing warnings are normal)
bun run lint:fix     # oxlint --fix
bun run fmt          # oxfmt (auto-runs on `build`)
```

- No test suite. There is no `typecheck` script; `bunx tsc --noEmit` currently reports ~12 pre-existing errors in `src/components/CreateTTMLs/**` and `src/edited_packages/**` — don't treat a red tsc as a regression you introduced.
- `build`/`dev` require Spicetify installed and the Spotify client open to verify changes. The `build` script's `cp` target is a **hardcoded author path** (`C:/Users/unatried/AppData/Roaming/spicetify/Extensions/`) — won't work on other machines; `dev` uses spicetify-creator's own detection and is the portable option.
- `manifest.json` (Marketplace) points at `builds/spicy-lyrics.mjs`, a tiny CDN stub that imports the extension from the GitHub `main` branch. Local `dist/` output is `spicy-lyrics.js`; Marketplace installs are a separate publish, so local changes never affect installed users.

## Conventions

- Imports use explicit file extensions (`import { Query } from "../../utils/API/Query.ts"`) — `allowImportingTsExtensions` + `verbatimModuleSyntax` are on; follow the existing style.
- All settings are atoms persisted through `persistAtom` in `src/utils/stores.ts`, serialized into one `SL:settings` blob in `Spicetify.LocalStorage`. Feature modules register their own keys via `persistAtom` — do not hand-add lines to `stores.ts` for new settings.
- Do not reformat or lint-fix the vendored files listed in `.oxlintrc.json` / `.oxfmtrc.json` ignore patterns (`src/utils/Lyrics/Aromanize.ts`, `Kuromoji.js`, `GreekRomanization.js`). `src/utils/SpicyHasher.ts` is also ignored but is untracked and not in the tree.
- `.gitignore` is stale — `src/packages/`, `src/components/PopupModal/` (moved to `src/components/Modal.ts`), `src/utils/SpicyHasher.ts`, and `.github/` don't exist in the working tree; don't chase imports to them.

## Experiments (feature flags, Settings → Experiments)

Adding one = append an entry to `EXPERIMENTS` in `src/utils/experiments.ts`. That is the entire registration — persisted store, settings row, and search are all derived from it; do not touch `stores.ts`, the settings panel, or migration lists.

```ts
{
  id: "myExperiment",            // stable; persisted as "experiment:myExperiment"
  label: "My Experiment",
  description: "What it changes, and what turning it off restores.",
  default: true,
  pageClass: "Exp_MyExperiment", // optional
  rebuildsNowBar: true,          // optional
}
```

Implement with CSS by preference: `pageClass` is toggled on `#SpicyLyricsPage`; write the new look under `#SpicyLyricsPage.Exp_Foo` and the old under `#SpicyLyricsPage:not(.Exp_Foo)`. Only read the flag in TS (`isExperimentEnabled("myExperiment")`, id is type-checked) when markup differs; if you do, set `rebuildsNowBar: true` so the fullscreen overlay rebuilds on toggle. In React use `useStore($experiment("myExperiment"))`. `id` is permanent once shipped. Reference implementation: `newProgressBarStyling` (pure `pageClass` switch).

## Backend dependency

Lyrics and TTML parsing go through a private hosted API (`src/utils/API/Query.ts` → `https://api.spicylyrics.org/query`; `src/utils/Lyrics/manager/parseTTML.ts`). The client never parses TTML locally — it's a server-side operation. The backend is closed-source (see `SECURITY.md`), so the extension can't be fully exercised standalone; requests send the Spotify access token in a `SpicyLyrics-WebAuth` header. The API host is chosen by a hardcoded `isDev` in `src/components/Global/Defaults.ts` (currently `false` → prod), separate from the `__SLdev__m` build-time dev flag used by `App.isDev()`. HTTP 503 from the lyrics API means "queued" — handled by `LyricsQueueRetry`, not a failure.

## Other instruction sources

- `CLAUDE.md` — same content as this file's Experiments section; keep in sync.
- `.cursor/rules/use-bun-instead-of-node-vite-npm-pnpm.mdc` — use `bun`/`bunx` everywhere, never `npm`/`npx`/`node`.
