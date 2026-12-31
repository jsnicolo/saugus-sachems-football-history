# Issue #17 — documented team championships, first implementation

Baseline: main commit `f21a1338a83819a5fb2a04849c1bf4c63914e1cb`. This change implements the reviewed, source-supported team championship inventory using the existing red Sachem head from `logos/sachems-state-championship.png`. No artwork, season records, historical photographs, or source citations are rewritten.

- The shared renderer lives in `season-browser.js` and is called by football's own season popup, the generic sport season browser, and the hockey-specific popup. Styles are shared in `championship-badges.css`.
- An explicit allowlist keyed by sport and year (winter = ending year) avoids interpreting finalist text, individual victories, opponents' titles or unresolved banner announcements as team championships. All earned title levels receive their own caption; the original asset is reused unmodified. Football also retains its existing supported-status gate.
- 57 documented championship seasons, 75 badges, across 11 sports. Other sports receive no winner badge unless a source-supported title is established later. Of 654 documented season entries across 22 pages, 597 are unbadged.
- The 1982–1983 hockey Woodman Cup is labeled as a conference playoff title. The 2004–2005 hockey season receives its verified conference and North titles, with the generic conference caption pending resolution of NEC North versus NEC/CAL Tier 1. The state runner-up distinction remains intact.
- The 1941 cross-country North Shore Invitational and 2010–2011 hockey Newburyport Classic titles remain in the notes: invitational titles are outside the enumerated conference/sectional/state/football bowl categories pending a scope decision.
- Unresolved banner-only seasons (including 1922 football and 1969–1970 hockey) receive no award. The 2002 and 2003 field hockey claims remain excluded. Golf, wrestling and track individual titles stay in their existing individual records. Wrestling badges are identified as Saugus–Peabody co-op titles.

Evidence: December 9 championship-season inventory and championship-pages report; current team season tables and their cited season notes, including the December 29 hockey reconciliation. This is a presentation change for already documented results, not a new historical source review.

## Validation

Run `node --test tests/championship-badges.test.cjs` from the repository root. All three dependency-free regression tests pass: every current season row, exact badge counts, verified multi-title cases, exclusions, shared renderer wiring and the unchanged artwork path. JavaScript syntax and diff whitespace checks pass. Desktop/mobile visual QA and actual browser interaction remain pending: the local browser executable was unavailable, and the local preview could not be reached by the cloud browser. Do not claim those checks have passed before testing the rendered branch.

The issue remains open for visual QA, unresolved championship research and eventual approval/publication. No main-branch change or live deployment is intended in this review branch.
