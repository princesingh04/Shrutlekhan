# Suno Likho (सुनो लिखो) — v0.8

Free Hindi and English dictation practice for children, parents and tutors. Listen to a word, write it in a notebook, and review it together.

## Stack

- Next.js App Router, React, TypeScript, Tailwind CSS (utilities plus the existing responsive design system)
- Zustand for local learning state; Web Speech API in browsers
- Capacitor 8 and the native Text-to-Speech plugin for Android
- Static HTML export: Cloudflare Pages, Vercel or any static host. No backend, database, sign-in or paid audio API.

## Run locally

Requirements: Node.js 22 or newer, npm, Python 3 (only for the local static preview and browser tests).

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npm run preview
```

The development server is on http://localhost:3000; the static preview is on http://localhost:8000. The production build is in `out/`.

Browser tests (speech is mocked so results are deterministic; actual device voices require a physical-device test):

```sh
npx playwright install chromium
npm run build
npm run test:e2e
```

Set `CHROMIUM_PATH` if using an already installed Chromium executable.

## Cloudflare Pages deployment

1. In Cloudflare **Workers & Pages**, create a Pages project using **Connect to Git**. Connect the existing `princesingh04/Shrutlekhan` repository.
2. Use the `nextjs-migration` branch for testing before moving the production branch to main. The original deployment remains available until you confirm the new build.
3. Use these settings:

| Setting | Value |
| --- | --- |
| Framework preset | Next.js (Static HTML Export), or None with the exact build settings below |
| Build command | `npm run build` |
| Build output directory | `out` |
| Root directory | repository root |
| Node version | 22 or newer (`NODE_VERSION=22` if required) |

4. Set `NEXT_PUBLIC_SITE_URL` to the canonical production origin (e.g. `https://your-project.pages.dev` or your custom domain), without a path. Rebuild when changing it. Until set, canonical URLs point at the existing Vercel domain to avoid inadvertently declaring a second canonical site.
5. Deploy. Confirm the root, `/hindi-dictation/`, `/english-dictation/`, `/sitemap.xml`, and `/robots.txt` load. Submit the sitemap in Google Search Console after choosing your production domain.

The static export requires no Pages Functions, Workers adapter or server runtime.
Existing Vercel project: if moving main to the new stack there too, change its old **Other** preset to **Next.js**, build with `npm run build`, and use `out` as the static export output if an override is needed.

## Android development

Install Android Studio, the Android SDK and supported JDK for Capacitor 8. Before creating a Play Store listing, confirm the application ID in `capacitor.config.ts` (currently a provisional `com.sunolikho.app`). The platform project is generated locally:

```sh
npm ci
npm run build
npm run android:add    # one time
npm run android:sync   # after web changes
npm run android:open
```

Run the app on an actual Android device and verify Hindi and English native speech, playback cancellation, voice selection, app backgrounding, Android back navigation, accessibility and local storage. Native device voices may need a language pack or an internet connection. A Play Store-ready signed AAB and store-policy review are separate steps; this repository does not include signing credentials.

## SEO

The home page and two language-specific practice pages are pre-rendered at build time, with unique titles/descriptions, canonical URLs and visible starter vocabulary. Sitemap and robots files are generated during the build. Class-specific and syllabus-specific original practice packs can be added later, without generating thin keyword-only pages.

## Data and compatibility

The existing `shrutlekhan.v1` browser storage key and data shape, and `shrutlekhan.guide.v3` guide preference are unchanged. Same-origin upgrades retain lists, history, difficult words and voice/timing settings. Old hash links are supported. The tutorial uses temporary React state: demo lists/results never enter persisted learning history.

**A change of domain (for example, Vercel to pages.dev) or a native app install uses a different local-storage origin. Data cannot automatically follow across origins.** Keep the old site accessible during migration. Cross-device accounts or explicit user-controlled backup/import are future work.

The application has no analytics, server-side collection or advertising. The browser/OS speech service can process the supplied words; audio support varies by platform. Avoid entering sensitive information. Before publicly distributing a child-directed app, conduct the required privacy and store-policy review.

## Architecture

- `app/`: static Next.js pages, layout, sitemap, robots and theme
- `components/`: actual interactive app screens and bilingual in-app guide
- `lib/model.ts`: typed vocabulary, session, score, revision and migration logic
- `lib/store.ts`: Zustand persistence using legacy data format
- `lib/use-speech.ts`: browser speech and lazy-loaded native TTS adapter
- `tests/`: deterministic model and browser regression checks

No legacy DOM-rendering scripts are used in the new application. The original version remains available in Git history.

## v0.8 — child-first UI

Mithu the parrot, language-first home screen, bright topic cards, simplified listening action, progress trail and celebratory result screen. Real completed sessions earn a practice star (derived from existing local history), with milestones at 1, 5 and 10 practices. The tutorial remains isolated from saved learning data. No new API, network dependency or data collection; the mascot is bundled locally. Animations respect reduced-motion preferences.

## Reliable audio fallback

Built-in Hindi and English lessons and the interactive guide ship with 80 locally hosted MP3 clips. The app prefers a compatible device voice, automatically falls back to the clip if the voice is unavailable or fails, and avoids sending custom lists to a new cloud service. Unrecognized custom words still need a compatible device text-to-speech voice. The fallback is synthetic, not a human voice recording.

To regenerate the clips, install `espeak-ng@1.0.2` separately in a temporary directory, install FFmpeg, then run `node --experimental-strip-types scripts/generate-fallback-audio.mjs /path/to/node_modules/espeak-ng`. Only generated MP3s are distributed in the app; the synthesis engine is not a runtime dependency.
