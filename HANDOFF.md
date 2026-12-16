# ChainLink Survey: AI handoff notes

Shared notes for every AI working on this repo (Claude and ChatGPT).
Michael P. Ross owns the project and approves everything that reaches main.

**Read this file before you start. Update it in the same commit or branch as your work.**
When Michael says "Check HANDOFF.md", start here.

## How we work

1. Work happens on a branch, never directly on main, unless Michael approves a push to main.
2. When your work is ready, add a log entry below (newest first) and set "Current state" to match.
3. The other AI reviews the branch: it reads the whole diff, checks the math, and runs every test.
4. Michael approves, and the reviewer fast-forwards main. Cloudflare Pages deploys main to app.chainlinksurvey.com.
5. A branch that is fully merged can be deleted. The Claude session's proxy cannot delete branches, so Michael does it in the GitHub UI (Branches page).

## Michael's rules

- Answer first and keep it concise. Explain findings in plain English: Michael is a surveyor and vibe coder, not a software developer.
- Nothing is built without his explicit direction. Report findings, then ask.
- Read anchors from the live file, never from memory. Dry-run anchor counts before patching.
- Bump the version for every app change, in all three places: `APP_VERSION`, `<meta name="application-name" content="ChainLink-vX.Y.Z">` and `<title>`. A notes-only commit (this file) does not bump the version.
- Every harness must pass before anything ships:
  `node --check sw.js`, then each `tests/*-tests.js` (12 files), then `tests/app-smoke.js`.
  The same run happens in GitHub Actions on every push and PR.
- New regression tests must FAIL on the previous version and PASS on yours. Prove it by running the test file against the old `index.html` (`node tests/cogo-tests.js path/to/old/index.html`).
- Surveying conventions: azimuths rather than quadrant bearings, source-tagged dimensions (p/i/s/est), labels organized by type in non-overlapping bands.

## Current state (2026-12-16)

- **Live:** v4.8.32, main at `e2d1009`. **Next version:** 4.8.33.
- **Open branches:** `fix/v4.8.33-inverse-intersection-warning` (pending review). These are fully merged into main and can be deleted:
  `fix/v4.8.32-geometry-guards`, `fix/offline-and-test-reliability`, `claude/chainlink-app-update-deploy-ayrncv`.
- **In progress:** v4.8.33 on `fix/v4.8.33-inverse-intersection-warning`, approved inverse display and weak-angle warning; awaiting CI and Claude review. Main remains v4.8.32 (notes commit `2eb8543`).

## Waiting on Michael

- **Android spot-check of v4.8.32:** run one distance-distance intersection and one offset point on the phone.
- **International-foot jobs anchored before 4.8.31** get a one-time notice to re-anchor; nothing moves automatically. Michael has not said whether he would prefer an automatic re-anchor.

## Known gaps (not bugs, not scheduled)

- Alaska zone 1 (5001, oblique Mercator) is not in `_SPC_ZONES`.
- The 2-point azimuth + distance resection has not been fuzz-tested. Trig heights (HI/HT, zenith reduction) were last re-derived in v4.8.24.
- Arc point generation uses `Math.round(arcLen/interval)`, so spacing can reach 1.5× the requested interval. Equal start and end bearings generate a full circle whose last point duplicates the first.

## Log (newest first)

Template for a new entry: date, who, version, branch/commit, what changed, tests run, what is waiting.

- **2026-12-16, ChatGPT:** v4.8.33 on `fix/v4.8.33-inverse-intersection-warning` (base `2eb8543`). Approved fixes: `cogoInverse` displays a dash for azimuth and grade at zero horizontal distance; `intFourPoint` warns for acute crossing angles below 5 degrees, preserves coordinates and save option, leaves existing parallel rejection unchanged. Added 10 regression checks. Anchor counts verified; CI and old/new regression execution pending. Claude to review full diff, run all harnesses and old/new tests, then await owner merge approval. International-foot anchoring unchanged.
- **2026-12-16, Claude:** Added this file plus `AGENTS.md` and `CLAUDE.md` (pointers here). `_redirects` sends those three paths to `/` so they are not readable on the live site. No app change, no version bump.
- **2026-12-16, Claude:** Reviewed ChatGPT's v4.8.32 and merged it with Michael's approval (fast-forward to `e2d1009`).
  The full diff was read. 1,325 harness checks reproduced. A 3,600-case fuzz drove the real tools to the save step and compared each result with a 60-digit reference: the correct solution count in every case, Sol 1/Sol 2 order preserved, worst error 1.2e-9 ft. Ordinary crossings are unchanged from 4.8.31. Consolidating into `_circleIntersectionSolutions` was judged sound.
- **2026-12-16, ChatGPT:** v4.8.32 on `fix/v4.8.32-geometry-guards` (`e2d1009`).
  - `cogoOffsetPoint` rejects a zero-length baseline or the same point picked twice.
  - `_resection2ptDistOnly` rejects coincident controls.
  - `zoomToPoints` skips non-finite coordinates.
  - New shared `_circleIntersectionSolutions` with a scale-aware round-off tolerance, used by `intDistDist`, `intArcArc` and distance-only resection. Exact tangency now gives one solution.
  - `intArcLine` uses the perpendicular distance.
  - `cogoDeflection` and `intFourPoint` reject zero-length legs.
  - 18 new cogo-tests checks.
- **2026-12-16, Claude:** v4.8.31 (`9b133f4`).
  - `_m2u()` now honours `footKind`. International-foot jobs had been projected with the US survey foot, about 4.3 ft off at SC false eastings.
  - New `_ftName()` label helper. NGS cards and heights use `_m2u()`.
  - One-time notice in `_anchorAudit` for intl-ft jobs that carry an old US-factor anchor.
  - `_offsetPolyline` drops zero-length segments; a repeated KML vertex had put the corner a full offset distance off.
  - 6 cogo-tests checks.
- **2026-12-16, Claude:** Independent math audit of v4.8.30. Findings were split between Claude (4.8.31) and ChatGPT (4.8.32). SPCS projections for all 122 zones were checked against an independent implementation: worst error 0.41 mm.
- **2026-12-16, Claude + ChatGPT:** v4.8.30 (`7840ad6`). ChatGPT's offline and test-reliability commits were merged, along with field tools, open traverse, DXF circles, lat/lon paste and the stale-copy fix. CI now fails the build when any harness fails.
