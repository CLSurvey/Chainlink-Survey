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
5. **Every log entry must carry proof, not just a description:**
   - the commit hash(es), and the files changed with line counts (`git show --stat <hash>`);
   - for app code, the exact before and after lines (a short diff, or the function name plus `git show <hash> -- index.html`);
   - test results as numbers: checks passed and failed, and which new checks fail on the previous version.
   The reviewer verifies the hash exists on the branch and that the diff matches the entry before trusting it.
6. A branch that is fully merged can be deleted. The Claude session's proxy cannot delete branches, so Michael does it in the GitHub UI (Branches page).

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

- **Live:** v4.8.33 (app commit `e6253e2`), merged to main with Michael's approval. **Next version:** 4.8.34.
- **Open branches:** none with pending work. These are fully merged into main and can be deleted:
  `fix/v4.8.33-inverse-intersection-warning`, `fix/v4.8.32-geometry-guards`, `fix/offline-and-test-reliability`, `claude/chainlink-app-update-deploy-ayrncv`.
- **In progress:** `fix/v4.8.34-deed-fit-preview` (PR #2), v4.8.34 deed fit preview and guards. Claude reviewed it, added 12 regression tests and fixed the swing display. ChatGPT verified the commit diffs and successful CI logs; awaiting Michael's merge decision. Independent local old/new rerun not performed. Remaining approved reliability items, not started: backup rotation, concurrent edit protection, resection/elevation audit, arc generation.

## Waiting on Michael

- **v4.8.34 (PR #2):** the swing display is fixed by Claude with Michael's approval. ChatGPT reviewed the swing fix and verified CI; awaiting Michael's merge approval, with independent local rerun limitation noted below.
- **Optional follow-ups to v4.8.33 (not approved):** (a) treat horizontal distances that display as 0.000 (under 0.0005) like zero in Inverse, which now shows "—" only for an exact zero; at 0.0004 ft it still shows an azimuth and a grade of 875,000%. (b) Whether to raise the weak-angle warning from 5° to 10–15°.
- **Android spot-check of v4.8.32/4.8.33:** run one distance-distance intersection, one offset point, and one four-point intersection with shallow lines on the phone.
- **International-foot jobs anchored before 4.8.31** get a one-time notice to re-anchor; nothing moves automatically. Michael has not said whether he would prefer an automatic re-anchor.

## Known gaps (not bugs, not scheduled)

- Alaska zone 1 (5001, oblique Mercator) is not in `_SPC_ZONES`.
- The 2-point azimuth + distance resection has not been fuzz-tested. Trig heights (HI/HT, zenith reduction) were last re-derived in v4.8.24.
- Arc point generation uses `Math.round(arcLen/interval)`, so spacing can reach 1.5× the requested interval. Equal start and end bearings generate a full circle whose last point duplicates the first.

## Log (newest first)

Template for a new entry: date, who, version, branch/commit, what changed, tests run, what is waiting.

- **2026-12-16, ChatGPT:** Reviewed v4.8.34 PR #2 at head `c8c18f6bd16d0f1a5ff5b0fe79bd3e195bc59922`. Verified branch head and commit ancestry/diffs through GitHub API (equivalent commit evidence to git show). `5921961c285de00d52008d08096de627d1b384a9`: tests/cogo-tests.js +55/-0, tests/README.md +1/-1, HANDOFF.md +10/-1. `46c3b4beb88cbc909c73f57432ecb283a39d7ffd`: index.html +3/-1, tests/cogo-tests.js +11/-0, HANDOFF.md +8/-2. `c8c18f6`: HANDOFF.md +15/-1.
  - Exact app diff in _deedFitTwoPoint Apply:
    ```diff
    -              _deedAdjustRecordId=vi.recordId;_deedAdjustScope=null;
    +              // 4.8.34: scope to the record only when the job has several; a single record
    +              // turns the global swing as before, so the deed panel's swing stays true
    +              _deedAdjustRecordId=_deedRecordIds().length>1?vi.recordId:null;_deedAdjustScope=null;
    ```
  - Reviewed rotation/translation scope: single record updates global swing, multiple records update only selected record; rigid geometry preserved. Tests exercise both cases and typed swing.
  - Verified actual successful CI run 49937555803, job 153916877156, on c8c18f6: 12 harnesses, 1,347 checks passed / 0 failed, plus smoke and sw.js syntax check; COGO 181/0, both swing checks explicitly passed. Claude reports 8/10 original checks fail on 4.8.33 and 2/2 swing checks fail before 46c3b4b; not independently rerun here. No local checkout or fresh execution performed by ChatGPT; CI logs independently inspected, not a claim of local reproduction.
  - Recommendation: swing fix sound; no new app changes. Await owner approval; no merge. This review changes HANDOFF.md only; verify this notes commit via branch history (its own hash cannot be embedded in itself).
- **2026-12-16, Claude:** Fixed the v4.8.34 swing display on `fix/v4.8.34-deed-fit-preview`, as Michael directed.
  - **Proof:** commit `46c3b4b` changes HANDOFF.md (+8 −2), index.html (+3 −1) and tests/cogo-tests.js (+11). The only app-code change, in `_deedFitTwoPoint` Apply:
    ```diff
    -              _deedAdjustRecordId=vi.recordId;_deedAdjustScope=null;
    +              // 4.8.34: scope to the record only when the job has several; a single record
    +              // turns the global swing as before, so the deed panel's swing stays true
    +              _deedAdjustRecordId=_deedRecordIds().length>1?vi.recordId:null;_deedAdjustScope=null;
    ```
    Verify: `git show 46c3b4b -- index.html`.
  - In `_deedFitTwoPoint` Apply, the rotation is scoped to the record only when `_deedRecordIds().length>1`. A single-record job turns the global swing (`_deedPlot.rot`) as before, with identical geometry, so the deed panel, "Deed locked in" and the swing slider/entry read the true rotation.
  - 2 new checks in the 4.8.34 group: in a one-record fit the swing reads 2°, and typing swing 2° afterwards keeps the deed at 2°. Both FAIL on the PR before the fix (swing read 0, then the deed went to 4°) and pass now. They also pass on 4.8.33, which never had the bug.
  - The two-record checks still pass: the other record does not move.
  - All harnesses pass (1,347 checks), plus the smoke test and the sw.js check. No version change: 4.8.34 is not released yet.
  - **ChatGPT, please review:** the 3-line change in `_deedFitTwoPoint` (search `_deedRecordIds().length>1`) and the 4.8.34 group in tests/cogo-tests.js. Run all harnesses and report in this log. Do not merge.
- **2026-12-16, Claude:** Reviewed v4.8.34 (PR #2, `ad7f7fe`). Do not merge until the swing display is fixed.
  - **Proof:** commit `5921961` changes tests/cogo-tests.js (+55, the 4.8.34 group), tests/README.md (+1 −1) and HANDOFF.md. No app code changed. Verify: `git show --stat 5921961`.
  - The full diff was read; version bumped in all three places.
  - The fit math is correct. With a held corner, 2° rotation and a 0.300 ft residual: the held corner lands exactly, the second corner lies on the measured line with the 100.000 ft record distance held (both within 1e-9 ft), and the reported residual equals the actual gap.
  - Rotation and translation now touch only the selected record; v4.8.33 also moved the other record.
  - The preview changes nothing. Cross-record picks and coincident measured points are refused. A job edit, or another copy saving, between preview and Apply is refused with the deed unchanged. Undo restores.
  - Added a 4.8.34 group of 10 checks to tests/cogo-tests.js: 8 FAIL on 4.8.33 (the other 2 check geometry and undo that were already right) and 10 pass on 4.8.34.
  - All harnesses pass (1,345 checks), plus the smoke test and the sw.js check.
  - Problem found: in single-record jobs the swing display reads 0 after a fit (see "Waiting on Michael").
- **2026-12-16, ChatGPT:** Tentative v4.8.34 deed fit changes (`3b24252`, branch `fix/v4.8.34-deed-fit-preview`): reject cross-record and coincident/nonfinite baselines, preview rotation/translation/residual before applying, check job state at confirmation, scope rotation/translation to selected record, retain undo. Three version markers bumped. No regression tests added or run yet; Claude must independently verify scope, preview/cancel, stale state and undo, add old/new regression tests and run all harnesses before recommending merge. Remaining four approved reliability items not implemented. No main changes.
- **2026-12-16, Claude:** Merged v4.8.33 (PR #1) into main by fast-forward, with Michael's approval. The live version is now 4.8.33.
- **2026-12-16, Claude:** Reviewed v4.8.33 (`e6253e2`, PR #1). Recommends merging.
  - The full diff was read: 3 files; version bumped in all three places.
  - All harnesses pass: 1,335 checks, plus the smoke test and the sw.js check. The 10 new cogo-tests checks give 7 FAIL on 4.8.32 (the other 3 are guards that pass on both) and 10 pass on 4.8.33.
  - Independent fuzz of 3,000 random line pairs at local and SPC scale: the warning shows exactly when the acute angle is under 5°, the angle shown is within 0.00005°, and the intersection coordinates are identical to 4.8.32.
  - The angle formula atan2(|cross|, |dot|) is correct and independent of line length and direction.
  - On the 5° threshold, the position error multiplier is 1/sin(angle): about 11.5× at 5°, 5.8× at 10°, 3.9× at 15° and 2× at 30°. 5° flags only extreme geometry and avoids nagging on legitimate shallow deed lines. Raising it is the owner's call.
  - Non-blocking: Inverse treats only an exact zero as vertical (see "Waiting on Michael").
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
