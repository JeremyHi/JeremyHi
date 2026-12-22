# Jeremy's personal website

A deliberately minimal Jekyll site, with TypeScript/Vite progressive enhancement, hosted on GitHub Pages at [jeremyhi.us](https://jeremyhi.us).

## Development

- Node version: `.node-version` (Vite 8 requires Node 22.12+ or 20.19+).
- Ruby version: `.ruby-version`; install Bundler matching `Gemfile.lock`.
- Native canvas dependencies may be required by `npm ci` or OG generation (Cairo, Pango and image headers).

```bash
npm ci
bundle config set --local path vendor/bundle
bundle install
npm run typecheck
npm run build
bundle exec jekyll serve
# Open http://localhost:4000/
```

`npm run build` writes browser-ready output into `assets/js/dist/`. Commit generated bundles together with the TypeScript source so GitHub Pages can serve them. Never edit minified output by hand.

## Content and structure

- `index.html`: headline, intro and selected-work links
- `_data/projects.yml`: visible project summaries, links, groups and detailed descriptions
- `_includes/`: project card, featured-work card, shared favicon paths
- `_layouts/`: shared metadata and project share/redirect layout
- `work/<slug>/index.html`: stable OG share URLs; retain all existing slug/anchor IDs
- `assets/css/style.css`: dark monospace design, focus, contrast, responsive layout
- `src/`: native disclosure/share enhancement and optional ambient background
- `assets/favicon/`, `site.webmanifest`, `assets/og/`: actual served assets
- `scripts/generate-og-image.cjs`: after changing OG card copy, run `npm run og:generate`, inspect updated PNGs (1200×630, <100 KB), and commit them.

Private `Documentation/`, credentials, dependencies, bundles' build cache and `_site/` stay excluded.

## Verify in a clean checkout

```bash
npm run typecheck
npm run build
JEKYLL_ENV=production bundle exec jekyll build
CHROME_BIN=/path/to/chrome npm test
git diff --check
```

Browser tests exercise the built site, internal links, project share metadata, initial/hash-change deep links, mobile/desktop layout, keyboard, no-JS and blocked-module behavior. Screen captures are in `test-results/` (gitignored). Test real clipboard behavior and social share previews manually.

## Pull requests and deployment

Use a topic branch from `master`. Open a draft PR against `master`; attach test results and before/after screenshots, record the PR head and actual CI checkout SHA, complete an independent diff audit, and review the result before approval. Validation CI builds Jekyll and Vite and checks that the committed browser bundles match. It never deploys pull requests.

Current automatic GitHub Pages publishing is from the configured source branch; confirm Settings → Pages before merge. The repository's default branch is `master`; keep existing CNAME/domain/TLS. After an approved merge verify the Pages build/deploy, deployed SHA, and live routes/assets. Record the previous known-good commit and revert the merge with a reviewed rollback PR if needed. Rerunning a historic branch-publishing workflow may rebuild the current branch, so it is not a rollback.

MIT license.
