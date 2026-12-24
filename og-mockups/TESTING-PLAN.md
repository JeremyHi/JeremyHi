# Checking the Pier 1 share previews

The [gallery](../docs/share-previews.md) displays the actual cards and links for all 13 pages.

## Local checks

1. After changing card copy or skyline stills, run `npm run og:generate`. Review the gallery at full and message size. Include the JPEGs, icons and gallery in the change.
2. Run `npm run typecheck`, `npm run build` and `npm test`. The tests parse the initial HTML without following redirects, compare both sets of metadata and decode every 1200 × 630 JPEG. They check the 100 KB limit, unique card bytes, former JPEG paths, icon links, copied URLs and open project disclosures.
3. Run `npm run preview` and open [Work](http://127.0.0.1:4000/work/). Open a copied link in a fresh tab. Check that the title, address and expanded project agree. Verify the [old Gemini bookmark](http://127.0.0.1:4000/work/#gemini) too.

## After publication

Compare the [release marker](https://jeremyhi.us/release.txt) with the merged commit. Run `node scripts/check-share-links.mjs` from the built checkout to fetch both kinds of document URLs and compare the live cards with local files. Check the [share gallery](../docs/share-previews.md) on a device that displays rich links.

A messaging service may retain an earlier preview for a URL it has already seen. The versioned links in the gallery and on the site give it a fresh URL. The canonical addresses and sitemap stay stable. Previously delivered messages can keep their original attachments.

See [deployment and recovery](../docs/deployment.md) if a fresh request returns the wrong release.
