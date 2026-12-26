# Comfrey

Dose, then Healstack, Intake, Machaon, and since 3.0 (2026-12-23) Comfrey. Repo nulljosh/comfrey, web at comfrey.jaybulb.com.

Still Machaon until their next version: the iPhone, Watch and Mac apps, the App Store listing, Machaon Pro. machaon.jaybulb.com and intake.jaybulb.com keep serving.

Old names kept on purpose, never rename: Pages project `healstack`, bundle id, App Group and URL scheme `dose`, the `Healstack` Xcode project and scheme, `/pro/machaon` on the shared API, every `dose:` storage key.

Docs live in `docs/`, open work in `roadmap.md`, `SECURITY.md` in `.github/`, old notes in `docs/roadmap-archive.md`. Keep the root to what tools need.

## Rules
- Web: Comfrey Sans, clrs.cc blue `#0074D9`. Native apps: system font. Brand kit: `brand/BRAND.md`
- Mobile-first, bottom nav, safe-area-inset support
- Supabase auth: login, register, password reset (PASSWORD_RECOVERY event flow)
- Interaction checker must warn when logging substance that interacts with active stack
- No emojis

## Run
```bash
npm run dev       # Dev server
npm test          # Run tests
npm run build     # Production build
./deploy.sh       # Deploy to Cloudflare Pages (direct-upload)
uv run --with playwright python3 scripts/shots.py face.mjpeg   # README GIF
gh workflow run apps.yml   # iPhone pictures, in the `shots` artifact
```

## Deploy
Migrated from Vercel to Cloudflare Pages 2026-08-06. Direct-upload via `wrangler pages deploy` (not git-connected, to avoid staleness). Serverless functions ported to Cloudflare Pages Functions (`functions/api/sync.js`). KV namespace binding for sync data (`DOSE_KV`, id `933180aeff6b45e58e39b258b2fbe25b`). Secrets managed via `wrangler pages secret put`; run locally via `wrangler pages dev dist`. Custom domain must be explicitly attached via Pages API (`POST .../pages/projects/healstack/domains`), a DNS CNAME alone is not enough, causes 522 until the domain is registered on the Pages project itself. `DOSE_SYNC_TOKEN` secret set fresh 2026-08-06 (Cloudflare KV was empty pre-migration, Vercel used a separate `@vercel/kv` store, no data migration needed); real app users need this token in their browser's `dose:sync_token` localStorage key. Cloudflare secret updates take ~1-2 min to propagate across all edge PoPs, expect transient 401s on `/api/sync` right after a `wrangler pages secret put`, not a bug.

## Key Files
- src/App.jsx: App shell with routing, OS-aware theme (auto dark/light + manual toggle), nav.
- src/main.jsx: React entry point.
- src/pages/Dashboard.jsx: Active stack and recent dose entries.
- src/data/interactions.js: Interaction checker logic. The drug groups are in src/data/drugClasses.js; after changing either, or substances.js, run `node scripts/drug-classes.mjs` to copy them to the iPhone and Android apps.
- src/components/InteractionChecker.jsx: Its page.
- src/data/substances.js: Substance dataset with harm reduction notes and interactions.
- src/index.css: Full design system (portfolio vibe tokens).
- src/design-tokens.css: Token reference (vibed from heyitsmejosh.com).

## iOS
- ios/: SwiftUI iOS app. xcodegen (project.yml). iOS 17+.
- xcodegen generate && xcodebuild build -scheme Healstack -project Healstack.xcodeproj -destination "platform=iOS Simulator,name=iPhone 17 Pro"

## Pending
- `.env.local` (`VITE_SUPABASE_*`, `HEALSTACK_EMAIL`/`HEALSTACK_PASSWORD`) is gitignored and keeps going missing; recreate it before running locally.
- Account recovery: the real account is on Joshua's Gmail, not iCloud. Reset the password there rather than chasing the iCloud reset email.
- Machaon Pro goes through jaybulb-api (`/pro/machaon`) and Epiphany's billing route; no Stripe key here. Safety features and the CSV export are never gated.

## project.yml generates files, never edit the generated file

Where a `project.yml` declares an `entitlements:` or `info:` block with `properties:`,
xcodegen **regenerates** that file on every `xcodegen generate`. Editing
`Info.plist` or `*.entitlements` directly there is silently reverted on the next
generate, the build still succeeds, so nothing tells you. This is the mechanism
behind Sign in with Apple repeatedly "disappearing". Put the key in `project.yml`,
then verify against the built artifact, not the source:
`codesign -d --entitlements - <app>` and the app's `Contents/Info.plist`.

Also: a duplicate `entitlements:` key in one target silently drops the first block's
keys (last wins in YAML).

## Ingested 2026-10-21
- [ ] [P1] Stale App Store description. It still says Healstack, not Machaon. (notes/attachments/2026-10-21/machaeon-2.png)
- [ ] [P1] App Store screenshots show the "What's New in v2.3.2" modal. Retake without it. (notes/attachments/2026-10-21/machaeon-1.png)
- [ ] [P2] Splash screen should show the new logo, animate as it loads, and show the onboarding process to new users.

## Stashed 2026-11-07
- [ ] Next App Store version: the Mac 2.3.5 and iPhone 2.4.0 support and marketing URLs still point at heyitsmejosh.com and healstack.heyitsmejosh.com (lapsed, dead; App Review can reject on it). Set both to https://machaon.jaybulb.com in the new version's localizations. Live versions cannot be edited.
