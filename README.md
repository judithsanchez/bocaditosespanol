## Bocaditos de Español

Bocaditos is an unmaintained, historical Spanish-learning project that grew out of my teaching work. I started making classroom games in 2019; this repository contains a later Next.js application, not the original collection of local games.

The current application includes a song catalogue and activities combining video, sentence translations and listening practice. Learners can show or hide translations, select words for more detail, and enter the Spanish sentence they hear.

### Project structure

AI instructions, skills, and shared project knowledge are maintained in [`.ai/`](.ai/README.md). Root instruction files and tool skill directories use symlinks to that canonical source; see the setup guide before editing them.

- `app/songs`: song catalogue and individual activities.

- `app/api`: routes for songs, content and tokens.

- `components/Sentence.tsx`: sentence display, translations and answer checking.

- `lib`: shared types, services, providers and processing code.

The app uses Next.js, React and TypeScript. Answer checking normalizes case, whitespace, accents and some punctuation before comparing text; it is not a complete assessment of Spanish spelling or comprehension.

### Development

The repository specifies Node 20.19.0 in `.nvmrc` and includes an npm lockfile. Installation succeeded during the check below, but this revision does not pass its full validation. Start by installing dependencies:

```bash
nvm use
npm ci
```

Before attempting `npm run dev`, review `.env.example` and `lib/config/DatabaseConfig.ts`. Local reads are controlled by `NEXT_PUBLIC_READ_LOCAL_FILES`; the configuration currently points to an absolute development-machine path rather than the checkout’s `docs/data` directory, so local-file mode requires correcting that path. Remote mode reads the configured public GitHub Pages data. AI enrichment uses `GOOGLE_GENERATIVE_AI_KEY`; it was not exercised in this check. No credentials are needed to reproduce the existing mocked test failures. A working end-to-end local song route has not been verified.

### Existing checks

```bash
npm test
npm run lint
npm run build
```

Checked at revision `1992cb98b74d8eb0324f3882d8b597ac39397272` on 31 October 2026. Installation from the lockfile succeeded with Node 26.0.0 and npm 11.12.1. Tests, lint and build failed on Node 26.0.0 and were rerun with the specified Node 20.19.0, with the same outcomes: 26 tests passed and 7 failed across 8 suites (5 passed, 3 failed); lint opened an ESLint setup prompt and exited without linting; build failed because `app/api/content/route.ts` imports `contentRequestSchema`, which is not exported by `lib/types/content`. Build configuration skips lint, so a build alone would not establish lint success.

### Current status

Bocaditos is a historical project and is no longer maintained. The public homepage remains at [bocaditosespanol.com](https://www.bocaditosespanol.com/), but the Songs page failed during a check on 31 October 2026. Use this repository to explore the source rather than relying on the hosted app as a working demo.
