# Living résumé · review plan · archive

For current page links, see the [Pier 1 share gallery](share-previews.md) and [site screenshots](cloud-handoff.md#current-review). This document records an earlier release.

[Production](https://jeremyhi.us/) and [the release marker](https://jeremyhi.us/release.txt) matched JeremyHi/JeremyHi at 6178fce. See [all published copy and destinations](published-inventory.md). The direct response and sitemap supersede an older search snapshot that listed a blog.

## Current reading order

- / opens with a status square, role, greeting and blinking cursor, engineering focus, Mural Pay and Propheseer links, then Work, GitHub and Contact. Selected work opens Mural Pay, Propheseer or Gemini in place on Work. All work leads to the index. Elsewhere links to Socials and Crypto.
- All four subpages link back home and to one another, underline the current page and introduce a single column.
- /work/ groups current payments engineering, three independent builds and four older projects. Titles go offsite, summaries expand, share controls copy a URL. The footer returns to the top or Contact.
- /contact/ offers email first, X second and a response estimate. /socials/ lists GitHub, X and Indie Hackers. /crypto/ contains a network warning, ENS and three wallet links with address copy buttons.
- Each /work/slug/ has its own share metadata and redirects to /work/#slug. These eight noindex pages sit outside the five-page sitemap. The feed, robots file and sitemap are supporting resources.

| Slug | Work to surface | Destination |
|---|---|---|
| mural | Cross-border payouts, APIs and ledgers | Mural Pay |
| propheseer | Normalized prediction data, REST and WebSockets | Propheseer |
| propheseer-marketing | Engagement analysis and scheduling | Product X account |
| jhipro | Brooklyn climbing gym capacity trends | jhipro.com |
| gemini | Led event-driven identity verification redesign | Gemini |
| edmunds | Matching algorithms and microservices | Edmunds |
| cryptosym | Simulated trading and tutorial | YouTube demo |
| bcg-dappathon | Hotel payments prototype in 48 hours | BCG article |

The original desktop layout centers a 740px column of left-aligned lowercase monospace on #111. Blue links and drifting pixels echo the cursor. A 32–52px heading leads into 15px body copy, numbered sections and ruled rows. Below 600px gutters shrink to 20px, categories disappear and links wrap. Native disclosures, keyboard navigation and reduced motion survive the redesign.

## Proposed first screen

    JH                  Work   GitHub   Contact          Light / Dark
                              Jeremy Hi
                        role and current work

                         open photo horizon

    Selected work                                        All work
    Mural Pay             Propheseer                     Gemini
    pause / scene                                  Socials   Crypto

A centered introduction leaves both sides open to the camera. Replace the initial idea of frosted cards with a continuous foreground and three project-specific line drawings so the mountains remain visible. Use a single translucent reading surface for longer pages. Keep the public name and the same professional facts in both modes.

- Alpine uses ink #082540 on sky #d6efff, Helvetica Neue and a strong tightly spaced title.
- Canopy uses ivory #fffcf0 and mint #bfe8ce over pine #09271e with a Georgia display face. Body text stays sans serif.
- Keep summaries and detail in _data/projects.yml. Feature the current role, an independent product and past leadership. Add verified dates and measurable outcomes when available. Confirm the market count, current roles and external destinations before release.

## Review and release

Run npm run dev locally. Check both scenes, mobile crops, pause, OS reduced motion, keyboard, copied links, redirects and readability of expanded projects. See [3D scene design and measurements](scene-review.md) for the current renderer, source assets and limitations.

After explicit signoff, regenerate social previews if desired, run typecheck, build and browser tests, then review a branch PR. A master push triggers IONOS publication. Compare release.txt to the merged SHA and verify all routes. See [deployment and rollback](deployment.md).
