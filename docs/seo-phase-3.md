# SEO Phase 3 runbook

Phase 3 is the measurement, pruning and refresh loop. Code and data checks can run locally; Search Console and Bing require account access.

## Weekly

1. Run `bun run seo:audit` and review `docs/seo-audit.md`.
2. Run `bun run seo:check` before any SEO data change.
3. Check Search Console **Pages** for new “Crawled — currently not indexed” clusters.
4. Check Bing Webmaster Tools for crawl errors.

## First setup (manual)

1. Add the property in Google Search Console.
2. Submit `https://utils.sbs/sitemap.xml`.
3. Submit the same sitemap index in Bing Webmaster Tools.
4. Confirm the child sitemaps are discovered:
   - `/site/sitemap.xml`
   - `/category/sitemap.xml`
   - `/tools/sitemap.xml`
   - `/compare/sitemap.xml`
   - `/alternatives/sitemap.xml`
   - `/best/sitemap.xml`
5. Request indexing for the three hubs and the five highest-value pages.

## KPIs

Track by page family:

| KPI                    | Target                                      |
| ---------------------- | ------------------------------------------- |
| Indexed / submitted    | > 80% for complete pages                    |
| Impressions            | Growing month over month                    |
| Clicks                 | Growing month over month                    |
| Average position       | Improving on target queries                 |
| CTR                    | Compare by template; rewrite low-CTR titles |
| Tool opens from guides | Track via Vercel Analytics or link events   |

Do not judge new pages in the first two weeks. Use 60–90 days before pruning.

## Pruning rules

A page is a prune candidate when all are true:

- Zero impressions after 90 days.
- No internal links pointing to it.
- No external links or meaningful search demand.
- The topic is covered better by another page.

Actions, in order:

1. Improve the page if the intent is valuable.
2. Merge it into a stronger page.
3. Add a permanent redirect to the surviving page.
4. Remove it from the sitemap and internal links.

Never delete a page that has backlinks or traffic without a redirect.

## Refresh cadence

- Comparisons: annual, or when a format changes.
- Alternatives: quarterly, or when a competitor changes pricing.
- Roundups: quarterly, or when a tool ships a major change.
- `lastVerified` on competitor records must stay within 6 months.

Use `docs/seo-refresh-queue.md` for the current schedule.

## Title and meta rewrites

Rewrite when a page has meaningful impressions but low CTR:

- Keep the primary intent in the first 60 characters.
- Put the differentiator in the title: free, no upload, no account, tested.
- Do not change the URL; update the title and description only.
- Re-check canonical and `robots` after the change.

## Competitor-vs-competitor pages

Do not start Phase 4 until:

- Alternatives pages are indexed.
- At least one alternatives page earns impressions.
- We have recent, verifiable competitor facts.

## Commands

```bash
bun run seo:check    # data + schema validation
bun run seo:audit    # full report + refresh queue
bun run build        # route and metadata verification
```
