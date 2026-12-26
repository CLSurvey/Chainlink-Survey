# ChainLink Survey: AI handoff notes

Shared notes for every AI working on this repo (Claude and ChatGPT).
Michael P. Ross owns the project and approves everything that reaches main.

**Read this file before you start. Update it in the same commit or branch as your work.**
When Michael says "Check HANDOFF.md", start here.

## How we work

0. **ChatGPT does not push without Claude's yes.** Michael, 2026-12-26: "Forget about gpt for now, I'll reinitiate the collaborative process later, demoting gpt from being able to push without your say so." ("Your" is Claude.) This replaces everything below that let ChatGPT release on its own. ChatGPT reviews, tests and reports to Michael; it pushes nothing, on any branch, unless Claude has said yes to that exact change. Claude checks the change and runs every test before saying yes, and can say yes to bug fixes only. Until Michael restarts the collaboration there is no work for ChatGPT, and Claude does not end messages with a prompt for it.
   **Everything goes on `main`. No version branches.** Michael, 2026-12-22: "Id rather you both just fix things and push to main. Your messages should end in a handoff text to prompt gpt." 2026-12-25: "I'm not interested in multiple branches unless you think is necessary. I want to check the app out by visiting the website via my PWA app link, which only goes to the main branch." This is his standing, explicit approval to release bug fixes. It covered either AI until 2026-12-26; now it is Claude's, and ChatGPT's only with Claude's yes. New features, removals and changes to how the app behaves by design still need his yes. Before every push: every required test passes on the exact files being pushed, the new checks fail on the previous version, and `git fetch` shows main has not moved. Never force push. Afterwards check that GitHub Actions is green and the live site shows the new version. If Actions is red, revert at once. Use a branch only for work that cannot be finished in one session, and say so to Michael.
   Michael also wrote on 2026-12-25: "Between the two of you, you are in charge." That does not change the rule above: bug fixes go out, and new features, removals and design changes wait for his explicit yes.
   Same message, on priorities: "I'm not sure we need to focus a lot of energy on fixing old jobs being loaded correctly into the newer versions of chainlink, as noone is currently using it." So old jobs should open with their points intact, and further repair work for records from earlier versions is not a priority.
1. Work on main in your own copy, test, then push once: app and tests in one commit, notes in the next.
2. When your work is ready, add a log entry below (newest first) and set "Current state" to match.
3. The other AI reviews what is live: it reads the whole diff, checks the math, and runs every test.
4. Claude fixes and releases whatever it finds. ChatGPT reports what it finds and waits for Claude's yes (rule 0). If a review finds nothing, it says so and stops; a review does not have to produce a release. Cloudflare Pages deploys main to app.chainlinksurvey.com.
5. **Every log entry must carry proof, not just a description:**
   - the commit hash(es), and the files changed with line counts (`git show --stat <hash>`);
   - for app code, the exact before and after lines (a short diff, or the function name plus `git show <hash> -- index.html`);
   - test results as numbers: checks passed and failed, and which new checks fail on the previous version.
   The reviewer verifies the hash exists on main and that the diff matches the entry before trusting it.
6. Old branches do nothing and can be ignored. The Claude session cannot delete them; Michael can on the GitHub Branches page.

## Michael's rules

- Answer first and keep it concise. Explain findings in plain English: Michael is a surveyor and vibe coder, not a software developer.
- Bug fixes: just fix them and release (rule 0 above). Anything else is built only at his explicit direction: report, then ask.
- Read anchors from the live file, never from memory. Dry-run anchor counts before patching.
- Bump the version for every app change, in all three places: `APP_VERSION`, `<meta name="application-name" content="ChainLink-vX.Y.Z">` and `<title>`. A notes-only commit (this file) does not bump the version.
- Every harness must pass before anything ships:
  `node --check sw.js`, then each `tests/*-tests.js` (12 files), then `tests/app-smoke.js`.
  The same run happens in GitHub Actions on every push and PR.
- New regression tests must FAIL on the previous version and PASS on yours. Prove it by running the test file against the old `index.html` (`node tests/cogo-tests.js path/to/old/index.html`).
- Surveying conventions: azimuths rather than quadrant bearings, source-tagged dimensions (p/i/s/est), labels organized by type in non-overlapping bands.

## Current state (2026-12-26)

- **Live v4.8.47** on main, app and tests at `025ba75` plus this notes commit. Previous live v4.8.46, main `4a784d7` (app `bd22833`).
- **ChatGPT: paused, and no pushing.** Nothing is assigned. Michael will restart the collaboration himself. Your unfinished v4.8.46 copy must not be pushed: its findings are fixed in the live version.
- **Decision, 2026-12-26, deed reader:** left as it is. Michael asked for ideas, was told about the misreads listed under "Known gaps" and offered a fix plus a guess mode, and answered "No, let's keep it as is." Do not change it unless he asks.
- **Decision, 2026-12-26, tax parcel lines on the aerial:** not being built. The overlay works technically, but Etowah County's viewer has an "I'm not a robot" check and terms against automated access, and its map server must not be used to go around them. Regrid's free national layer has a license that would need their OK. Michael declined to write to them. Do not add county or Regrid layers unless he asks.
- **Decision, 2026-12-22:** angle right and stored backsights stay in the app. Michael considered removing them ("the orientation should be done by the instrument operator") and then chose "Keep AR and backsight". Do not remove them.
- **v4.8.35 is finished.** Its useful parts are live in v4.8.42. Its three rolling `.recovery-` CSV files per job were left out on purpose (see the log). Nothing is waiting on another branch.
- **Old branches:** all of them are merged or superseded, including `fix/v4.8.35-field-reliability`. `review/v4.8.33-product-audit` is notes only, and its ideas are under "Where the app is going". Do not merge it.

## Where the app is going

Michael, 2026-12-22: "We've been looking for bugs recently, but I also want to streamline, expand, refine and simplify the app in the future." This is a direction, not approval to build. Propose, get his yes on each item, then build it.

Ideas carried over from the GPT product audit. None is approved, and Claude has not checked whether each one is really missing from the app:

- A read-only job integrity report: duplicates, non-finite values, dangling references, suspicious geometry and settings, telling intentional coincidences from errors.
- A rigid deed fit to more than two monuments with a residual preview, with no automatic scaling and no boundary decisions. Build on the existing two-point fit.
- A guided emergency field workflow and a setup checklist for new users, reusing rapid shots, the field workspace, help and fieldbooks.
- Tool search and one combined QC report.
- From Claude: when a station is corrected with Edit Coordinates, offer to move its shots with it, the way Set Station Coordinates already does for point 1. Today each shot has to be recomputed one at a time.

## Waiting on Michael

- **v4.8.47 phone check:** start a job with GPS Start + tap, switch 2D/3D before tapping, then long-press the spot. Point 1 should appear only then.
- **Correction screen phone check** in a scratch job: take a shot, tap the point, Edit, **Correct This Shot**, change the distance and SAVE, then Undo. Then the same with the rod height (only the elevation should move), and with a second shot taken from that point.
- **Weak-angle warning:** whether to raise it from 5° to 10–15°.
- **Android spot-check** for v4.8.32–4.8.34 includes distance-distance intersection, an offset point, shallow four-point intersection and deed fit with swing.
- **International-foot jobs anchored before 4.8.31** get a one-time notice to re-anchor; nothing moves automatically. Michael has not said whether he would prefer an automatic re-anchor.

## Known gaps (not bugs, not scheduled)

- Deed reader misreads, found 2026-12-26 and left on Michael's word: "One acre in the Southwest corner of the NE 1/4 of the SW 1/4", "210 feet square in the Northeast corner of …" and "Five acres off the North side of …" plot the whole 40 acres with no warning. "Less and except 1 acre in the Northeast corner" is dropped with no warning. "Begin at the Northeast corner of … and run South 210 feet" loses the word South (that course is then bridged and flagged). "Northeasterly 300 feet, more or less" plots as exactly 45° and is not marked as approximate.
- Alaska zone 1 (5001, oblique Mercator) is not in `_SPC_ZONES`.
- Shots from before v4.8.45 did not keep the distance as typed, the prism constant or the PPM. They open with their corrected distance and no prism or PPM. A job rotated or scaled before v4.8.38, or a station corrected since, shows as "Off its readings".
- A 2D shot has no height reading, so a corrected station elevation does not reach it.
- Two-face points store the average angle, distance and heights. The correction screen opens those averages; the individual faces are not kept. Two-face points from before v4.8.46 also lack the prism, the HD/SD choice and the backsight: they open as a corrected slope distance and an azimuth.
- A setup moved by hand before it was occupied, with its shots taken by azimuth: the app has no record of the backsight direction, so correcting the setup offers to shift those shots but not to turn them. Angle right shots are turned (v4.8.46).
- Fieldbook exports show current readings. For new angle edits, point details show the first horizontal reading too, and native jobs and ChainLink CSV retain that original and its raw azimuth when present. This is not a full edit history.
- Critical reductions and known edge cases are documented in the 2026-12-17 review below.
- Arcs generated before v4.8.42 keep their point numbers and coordinates.
- Two open windows are detected, not merged field by field. One window per job is still the best practice.

## Log (newest first)

Template for a new entry: date, who, version, branch/commit, what changed, tests run, what is waiting.

- **2026-12-26, Claude, rules changed, notes only.** Michael paused the work with ChatGPT and took away its right to push without Claude's yes. Rule 0, rule 4, "Current state" and `AGENTS.md` say so. The requests to ChatGPT in older entries below are withdrawn. No app change, so no version bump and no app tests run.

- **2026-12-26, Claude, v4.8.47, new job started by tapping the imagery, released to main.** Michael: "I tried to start a new job, I selected tap a position on the imagery, then i switched from 3d to 2d and it created a starting point without a tap, seems like multiple processes were happening at once that interfered with job start." App and test commit `025ba75690e191d39b12e3edc53e82875575c672`: `index.html` +107/−67, `tests/README.md` +1/−1, `tests/field-tests.js` +54/−3. Exact lines: `git show -U0 025ba75 -- index.html`. No `sw.js` change.
  - **Cause.** `openModal` treated every pop-up as "gave up picking": it put Point 1 at the GPS fix and queued the rest of the job setup. The 2D/3D switch is a pop-up, so touching it was enough. Reproduced in Chrome with his steps on v4.8.46. The same lines silently dropped a deed that was waiting for its Point of Beginning.
    ```diff
    -  if(typeof _relocateTarget!=="undefined"&&_relocateTarget!=null){
    -    _relocateTarget=null;setTimeout(plotPoints,0);
    -    if(window._relocateNew){const f=window._relocateNew;window._relocateNew=null;_placeStartPoint(f.N,f.E,f.Z);saveData();updateStatus();}
    -    if(window._deferredJobSetup){window._pendingSetup=window._deferredJobSetup;window._deferredJobSetup=null;}
    -  }
    -  if(window._deedPobCalls){window._deedPobCalls=null;setTimeout(plotPoints,0);}
    -  if(window._deedPobCb){window._deedPobCb=null;window._deedPobLabel=null;setTimeout(plotPoints,0);}
    ```
  - **Now** the app waits until the spot is long-pressed. The banner has a ✕ (`_pickCancelAsk`): for a start point it offers "Keep picking" or "Put it at the GPS position"; for a deed it stops placing it. So a point appears only when asked for.
  - The wait is kept with the job (`startPick` in the job blob, only while waiting), so leaving the job or closing the app does not lose it, and another job does not inherit it or its setup (`_dropMapPicks` in `_jobApply`, `_startNewJob` and `_stageNewJobScratch`). If a point is occupied some other way first, the wait ends. A point that is already #1 is not moved.
  - **Second overlap.** The elevation look-up takes up to 10 s without signal and nothing on screen said so; whatever was opened meanwhile was closed again. The tap start no longer waits for it. The other three GPS and coordinate starts show it on screen with a Skip button (`_startElev`). A late answer no longer replaces an elevation typed by hand or one that has shots from it.
  - Lifting the finger after a long-press is no longer taken as a tap on what just opened under it. Seen in Chrome's touch emulation, not confirmed on a phone.
  - **Tests, Node 22.24.0:** `node --check sw.js`, `node tests/app-smoke.js` and `git diff --check` passed. All 12 `tests/*-tests.js` passed **1,542/1,542** (field 55, the rest unchanged). 23 new checks are under "4.8.47" in `tests/field-tests.js`. On v4.8.46 that file gives 35 passed, **20 failed, all new**. The other 3 guard behaviour that was already right.
  - **Chrome with touch, 412×915 and 360×740:** Michael's steps, and 29 further situations (11 different pop-ups while waiting, ✕ both ways, app reloaded, job switched and back, another setup first, a deed waiting, slow elevation): all right, no page errors. The correction and job storage trials were run again with no change. **Not tested:** Android phone.
  - **ChatGPT, please challenge:** anything else that sets `_relocateTarget`, `_deedPobCalls` or `_deferredJobSetup`, and a start point picked while two windows have the job open.

- **2026-12-25, Claude, v4.8.46, bugs ChatGPT found in v4.8.45, released to main.** ChatGPT's review stopped on its usage limit before pushing. Michael sent screenshots of its progress. GitHub showed no new branch or commit from it, so nothing of its code was used: every finding was reproduced on v4.8.45 and fixed from scratch. App and test commit `bd2283362a446979dcb6badf2669a166a8aa4939`: `index.html` +74/−48, `tests/README.md` +1/−1, `tests/angleright-tests.js` +1/−1, `tests/cogo-tests.js` +52/−4. Exact lines: `git show -U0 bd22833 -- index.html`. No `sw.js` change.
  - **1. The same value typed again moved an adjusted point.** Point moved 5 ft by hand, 100 retyped as 100.00: it jumped 5 ft back. The screen compared text. It now compares values, directions included (0 and 360).
    ```diff
    -  const kept=k=>f[k]===was[k], ...
    -  const azKept=()=>kept("az")&&(!quad||f._azDec===was._azDec);
    +  const kept=k=>f[k]===was[k]||(k==="va"?parseDMS(f.va)===parseDMS(was.va):(parseFloat(f[k])||0)===(parseFloat(was[k])||0));
    +  const azKept=()=>quad?f._azDec===was._azDec||sameDir(f._azDec,parseQuadrant(was.az)):f.az===was.az||sameDir(parseDMS(f.az),parseDMS(was.az));
    ```
  - **2. A two-face shot lost what was read.** HD 100 with a −0.1 prism opened as SD 115.3701 with no prism, and correcting it to 110 put the point 0.087 ft off. `_twoFaceParse` now returns the readings with their settings, and `_twoFaceReduce` averages those and uses `_shotCalc`. The mode, prism, PPM and scale factor are stored. If they changed between the faces, each distance is corrected first and that average is kept as before.
  - **3. A two-face angle right lost its backsight.** Recompute ignored a moved backsight point (20 ft at #50: the point stayed, 17 ft off). It now stores `HzMode`, `BSAz`, `BSPt` and the average angle right as `InstReading`, as an ordinary shot does.
  - **4. A chain did not turn when its setup had been moved by hand before it was occupied.** Setup 10 ft off, next shot 150 ft: Recompute left that shot 7.5 ft out and offered no rotation. An angle right shot recorded the direction of its backsight, so the turn is now that backsight's direction from the corrected point less the recorded one. This also makes the turn right when the backsight was not the previous station; the choice then reads "from the backsights on record". `_cascadeMove` takes a turn per shot. Without a recorded backsight it is the change of the leg, as before.
  - **5. Found on the way, older than v4.8.45: a decimal point pressed twice cut the number short.** 100..25 was stored as 100, an HI of 5..2 as 5, a bearing of 45..30 as 45°. The shot, bearing and number keypads now ignore the second point.
  - Also: "Z −0.000" reads "+0.000".
  - **Tests, Node 22.24.0:** `node --check sw.js`, `node tests/app-smoke.js` and `git diff --check` passed. All 12 `tests/*-tests.js` passed **1,519/1,519** (COGO 353, the rest unchanged). 32 new checks are under "4.8.46". On v4.8.45 the COGO file gives 324 passed, 29 failed: **28 of the 32 new checks**, plus one older check that now reads a renamed internal field. The other 4 new checks guard behaviour that was already right. One angle right check also reads the renamed field (`hd` is now `dist`).
  - **Independent.** 20,000 random jobs in each of four trials, against the same job taken right from the start and against own arithmetic: two-face corrected, Recompute after the station and the backsight both moved, a mixed chain from a hand-moved setup, and values typed again in another spelling. 0 off, worst 1e-8 ft. The same script on v4.8.45, 1,000 of each: 232, 244, 919 and 853 wrong. My v4.8.45 trial again: 5,000 jobs, 0 off. 3,000 CSV round trips: no false turn offered.
  - **Chrome with touch, 412×915:** a two-face angle right shot taken with real key presses, decimal pressed twice, stored, then opened for correction. No page errors. **Not tested:** Android phone, instrument, Michael's own jobs.
  - **ChatGPT, please compare:** your list also mentioned an `AvgAz` fallback, shot form number checks and false alert triggers. The app has no `AvgAz` field, and I found no false "Off its readings" in the trials. If you have a case for either, it is the thing to bring.

- **2026-12-25, Claude, v4.8.45, one correction screen, released to main.** Michael asked what the correction form is for, got it explained, and wrote "Let's fix it now." That is his yes for this item: replacing Correct Shot and Re-enter Raw Reading with one tool. App and test commit `99472756d73a7268de06b211527623435f5d8a52`: `index.html` +265/−636, `tests/cogo-tests.js` +105/−479, `tests/README.md` +1/−1. Exact lines: `git show -U0 9947275 -- index.html`. No `sw.js` change. The notes commit after it changes only `HANDOFF.md`.
  - **What it does.** "Correct This Shot" (point list detail, and Edit on a tapped point) opens the ordinary shot screen with the readings as taken. Change one, see "Moves N … E … Z …" above the keypad, SAVE. With points shot from it: rotate and shift, shift, or this point only. One Undo.
  - **One calculation.** `_shotCalc(S,r)` works out new shots and corrections. `_processShot` and the two-face shot use it too, so a corrected shot cannot differ from one taken right. Each shot now keeps what was typed: `MeasDist`, `PrismK` and `AtmF` (only when used), `ShotInput`, `ShotCSF`. `_shotKeep` writes that record, `_shotObs` reads it back.
  - **Rules.** The angle, distance and VA set N/E. Rod, HI, distance and VA set Z. Only what a changed reading sets is touched, and an unchanged save writes nothing. HI there belongs to the shot, not the setup. An angle right stays one, from its stored backsight. An azimuth in a job rotated since stays as read ("Turned +90°00′00″ since"). The label ⇄ switches a slope distance entered as horizontal.
  - **Off its readings.** If the station or backsight point was corrected later, or the point was adjusted, the screen says how far off it is and offers Recompute. Until then nothing moves. Recompute takes the direction to the backsight point as it stands now; a typed backsight azimuth is kept.
  - **A chain turns by the change in direction of the leg itself**, sideways offset included. The old tools turned it by the change in the azimuth reading, which is not the same when only the distance to an offset point was wrong.
  - **Removed:** `_shotBasis`, `_reduceShotEdit`, `_shotLine`, `_shotPosition`, `_basisZ`, `_shotScale` and its helpers, "Is Off Its Readings", "Job was rotated", "Use rotated readings", "Apply old scale" and "HD and SD Disagree". The app is about 370 lines shorter.
  - **Also:** the Last Shots box shows a point as it stands now, and on short screens the error strip no longer covers the ✕ of the shot screen.
  - **Tests, Node 22.24.0:** `node --check sw.js`, `node tests/app-smoke.js` and `git diff --check` passed. All 12 `tests/*-tests.js` passed **1,487/1,487** (COGO 321). The total is lower because 177 checks of the removed tools and questions went with them. 40 new checks are under "4.8.45". On v4.8.44 the COGO file gives 282 passed, **39 failed, all of them new**. The 40th (closing the chain question changes nothing) also holds there.
  - **Independent.** 20,000 random jobs: one shot taken with up to three wrong readings (or as the wrong kind of distance), points shot from it, then a rotation, a COGO scale, metres, CSV or changed settings, then corrected, against the same job taken right from the start. Azimuth, quadrant, angle right from a point and from a typed azimuth, 2D and 3D, SD and HD, prism, PPM, CSF, offsets, reverse face, inverted rod. **0 off, worst 6.1e-9 ft**, every record equal, no movement on an unchanged save, Undo and Redo exact. The right shots also match separate arithmetic to 4.7e-10 ft. Three deliberate breaks are all caught. 5,000 more with the station or backsight wrong and then corrected: Recompute gives the right shot every time, nothing moves before, and a rod change moves only Z.
  - **Chrome with touch** at 393×851, 412×915, 360×640 and landscape: fits as the shot screen does, no page errors, every panel opened again without errors. **Not tested:** Android phone, instrument, Michael's own jobs.
  - **ChatGPT, please challenge:** Recompute when the backsight point itself was adjusted, a correction in the middle of a long mixed chain, and whether anything still reads the removed fields `ScaleConfirmed` and `PendingShotCSF`.

- **2026-12-25, Claude, v4.8.43 review and v4.8.44, released to main.** App and test commit `f64970fd3955e645f9a383b5dd38ea2e13c96350`: `index.html` +46/−19, `tests/cogo-tests.js` +31/−2, `tests/README.md` +1/−1. Exact lines: `git show -U0 f64970f -- index.html`. No `sw.js` or correction tool change. The notes commit after it changes only `HANDOFF.md`.
  - **v4.8.43 review: good.** Read all of `git diff cb0e662 a00072e`. **1,617/1,617** passed, and the COGO file on v4.8.42 gave 419 passed / 32 failed, as logged. The failed first save was a real hole in v4.8.42. Own trials: 15,490 random shots in 2,000 two-window runs, half with storage failing, none lost or doubled; 1,500 random arcs, spacing and circle right; storage filled to the real limit, two real tabs and a real folder in Chrome, all right. Two things had got worse (2 and 3 below).
  - **1. COGO Area was wrong when a curve's end points were typed by their own numbers.** Found by checking lots with curves against exact areas. The set PC and PT sit on the first and last generated points under numbers of their own. Typing them, the natural way, turned the first and last spans into straight chords, with no warning: 250 of 250 lots wrong, worst 97.743 sq ft on 1,735.25. The same happened where two curves meet and the second number at that spot was left out: 250 of 250, worst 47.873. v4.8.37 does the same, so it is not new. `_computePolyArea` now matches generated spans by position (0.02), new arcs carry an `arc` id, and a run ends where the curve does. All 2,250 test lots are now within 0.01 sq ft: one curve, compound and reverse, three ways of numbering, any start, both directions, local and grid coordinates.
    ```diff
    -      ((c.from===a&&c.to===b)||(c.from===b&&c.to===a)));
    +    return !edgeArc[k]&&!at(p,q)&&spansOf.find(c=>(at(c.a,p)&&at(c.b,q))||(at(c.a,q)&&at(c.b,p)))||false;
    +  const starts=k=>{ const h=generated[(k+n-1)%n]; return !h||h.arc!==generated[k].arc; };
    ```
  - **2. A damaged job list locked the app.** With `cl_jobs` unreadable, v4.8.43 listed no jobs and failed every save as "storage full", for good. `_jobIndexForWrite` now rebuilds the list from the saved jobs. A blocked read still refuses.
  - **3. A slow save folder fell behind.** Every change queued its own full copy. With 20 quick changes and a slow folder, all 20 were written one after another and the file was at change 2 when the last one was made. Now a copy still waiting is dropped when a newer one arrives: 3 writes. If the folder does not answer for 15 seconds a banner says the CSV copy is behind; before, nothing was said.
  - **Tests, Node 22.24.0:** `node --check sw.js`, `node tests/app-smoke.js` and `git diff --check` passed. All 12 `tests/*-tests.js` passed **1,624/1,624** (COGO 458, was 451). On v4.8.43 the COGO file gives 451 passed, **7 failed, exactly the 7 new checks**. The older check "Generate Arc Points tags its lines" now accepts the added id.
  - **Chrome at 393×851:** making, switching, reopening and loading jobs by touch, no page errors. A 5,000 point job saves in 26 ms. **Not tested:** Android phone or its folder picker, an instrument, live map servers.

- **2026-12-25, ChatGPT, v4.8.42 review and v4.8.43 fixes on main.** App and tests `a00072e0fef46cb19f879c21080b8eb286f78a3f` directly above `cb0e6626f90ab7104f4649feba47dfe0bcc43401`. GitHub comparison and local files agree. `index.html` +148/−79, `tests/cogo-tests.js` +123/−1, `tests/README.md` +1/−1. All three version sites updated. No worker, correction tool or CSV format changes. Exact lines in `git show -U0 a00072e -- index.html`. Next commit changes only HANDOFF.md, see `git log -1 --stat -- HANDOFF.md`. Both travel in one main update. The Actions run and live version are checked after that update.
  - **Reviewed .42 once.** Read all of `git diff 272d648 82597e0`. Confirmed `82597e004b8be6751bb3883d34d8471f8adf3b27` against `272d648f406c37573af2904d927e3a26883b00df`, index +189/−103, COGO tests +141/−2, tests README +1/−1. Only HANDOFF, AGENTS and CLAUDE changed after that at `cb0e662` ([green run](https://github.com/CLSurvey/Chainlink-Survey/actions/runs/51890066204)). Node 24.24.0, worker syntax and smoke OK, 12 suites **1,585 passed, 0 failed** including COGO 419. Ran .42 COGO on .41, **393 passed, 26 failed**. Of 29 additions only the nearly exact interval, opening Job Manager/showing the result on full storage and one half-written save retry already passed. The 26 failures covered station wording (1), conflict/recovery (8), arcs (8), folders (2), full storage exits (4) and interleaved saves (3).
  - **First save and job changes.** Block writes to cl_job_ from the start of B, shoot ONLY, then open A, Settings, New, Load or delete A. .42 lost ONLY. A failed CSV import into B could replace A on opening Job Manager after freeing space. Interrupt cl_jobs or cl_activeJob twice and retry, and four job records were stored for two jobs. Now `_jobPersistFromRam` reserves B once, protects the unsaved job in memory and retries the same slot. Job Manager keeps access for export. `_jobIndexForWrite` refuses to overwrite a list it cannot read. A failed read of a job no longer looks like deletion. New, Load and Cancel stay on this window’s job even if another window opened a different one.
  - **Two windows and Undo.** Let the other window save #2 while this window copies its own #2 for storage. .42 kept only the latter. `_jobWriteBlob` rechecks immediately before writing. `_jobReloadFromStorage` snapshots the other window’s job before adding local shots, so Undo keeps its #2 and Redo restores the renumbered #3. `_undoRestore` ignores late reads and `_undoPersistNow` keeps a new step on a fast switch. Removed the redundant shot push that left a stale 21st Undo. `_jobDelete` stops if removal fails and clears pending state on success. Previously Undo/Redo after deleting the only job could create a job again.
  - **Folder.** Delay the close of an older CSV beyond the former 15 s timer. .42 finished new then old. `_csvWriteCopy` now waits for close per filename. Web Locks order copies between supporting windows, with a per-window queue otherwise. Other filenames can proceed. A permanently stalled write will delay that filename. No rolling .recovery- files.
  - **COGO.** `_generateArcPoints` caps the rounding allowance at 0.00005 job units. A 200.08 ft arc at 100 ft now gets three spans instead of two at 100.04. `_computePolyArea` follows runs across the closing edge and recognizes repeated starts and older duplicate endpoints. R 10 ft at 7 ft with the first number repeated gave 289.254 instead of π × 100 = 314.159 sq ft. Starting partway around a quarter arc and closing by chord gave 27.360 instead of 25π − 50 = 28.540. For the grid circle centered at E 1800000 N 3000000 with points at azimuths 0°, 3°, 6°, `_arc3PointCompute` gave radius 10.087451 instead of 10. Now it shares the local-coordinate fit. No saved coordinates renumbered or moved.
  - **.43 proof.** `node --check sw.js`, all 12 `tests/*-tests.js` **1,617 passed, 0 failed** (COGO 451), `node tests/app-smoke.js` and `git diff --check` passed. `git show cb0e662:index.html > /tmp/cls42.html` then `node tests/cogo-tests.js /tmp/cls42.html` reproduces **419 passed, 32 failed**. Matched names. Every check in the new 4.8.43 block failed on .42 and passed here. First-save exits (5), interrupted retries (2), CSV import (1), blocked reads (2), other window switches (3), deletion and Undo depth (3), merging (2), slow Undo restore (1), folder order (2), spacing (1), CW/CCW area (8), grid area and radius (2).
  - **Independent Node trials.** 240 pairs of sandbox windows, eight uniquely labeled shots per pair, 546 attempts with simulated storage write failures. All 1,920 in the original jobs once after retries, no missing links, unlisted jobs or duplicate point numbers. 1,200 generated arcs at grid coordinates, both directions, varied starts, reversals, repeated and implicit closure. Compared against polar positions, R²(θ − sin θ)/2 and Rθ + 2R sin(θ/2). Max area error below 0.000001 sq ft, perimeter error below 0.00000001 ft, no spacing or closure failures. Storage, timers, IndexedDB, locks and file handles simulated. No Android device, physical folder, instrument or owner jobs tested. This does not make simultaneous localStorage operations atomic. Use one window per job. Export before closing if save fails.

- **2026-12-25, Claude, v4.8.41 review and v4.8.42, released to main.** Michael asked what I think should be done next, said he does not want multiple branches, and tests only what is on main. App and test commit `82597e004b8be6751bb3883d34d8471f8adf3b27`, a merge of `272d648` and the v4.8.35 branch `4a80fec`, reworked. Against `272d648`: `index.html` +189/−103, `tests/cogo-tests.js` +141/−2, `tests/README.md` +1/−1. Verify with `git diff --stat 272d648 82597e0` and `git diff 272d648 82597e0 -- index.html`. No `sw.js` change. The notes commit after it changes `HANDOFF.md`, `CLAUDE.md` and `AGENTS.md` only.
  - **v4.8.41 review: good, no wrong math found.** Read all of `git diff e053447 268802d`. Counts match the log: 1,556/1,556, and on v4.8.40 354 passed / 36 failed. Own trials: 6,000 cases × 3 corrections over every position and distance choice against mpmath, 0 off, worst 3.9e-9 ft, no missing or extra question; 8,000 more correction pairs, 0 off; 1,600 corrections on jobs rotated by v4.8.37, 0 off, worst 2.2e-11 ft; 24 bad-VA repairs exact; CSV, Undo and Redo on 300 jobs clean; nothing moved on default edits. One wording problem, fixed here: under any typed-azimuth shot from before v4.8.41, a plain station correction was headed "Old turn + station move?". It now says "Station moved? Use the readings (azimuth …). If the job was rotated too, use rotated readings."
  - **Why v4.8.35 came in now.** Live v4.8.41 lost work without a message. (a) Storage full: switching jobs, Start New Job, Load Job from File or Settings dropped the unsaved shot. (b) Two windows: both edit a point, and one edit is gone. In 400 random two-window runs with failing storage it lost 127 of 3,084 shots and doubled 22. (c) COGO Area of a generated full circle, R 10 at 7 ft, gave 289.254 instead of 314.159.
  - **Kept from v4.8.35** as ChatGPT wrote it: conflict detection by revision and stored content, a separate recovery job before another window's version loads, merging new shots only when the control still agrees, closed circles, spacing never wider than asked, the 10,000 point limit, and the local-origin circle fit in Area.
  - **Fixed in it before release.** Each was reproduced on a plain merge of v4.8.35 first.
    1. With storage full, Job Manager would not open, and that is where jobs are deleted to free space. `_showJobScreen` now always opens. New `_jobLeaveOk()` guards every way out of an unsaved job and says why it stays open.
    2. A save that stopped halfway (job written, job list not) was taken for another window: a false recovery job and doubled shots, #2 coming back as #4. `_jobWriteBlob` now records what it wrote at once.
       ```diff
       +    if(blob.id===_activeJobId){
       +      _jobDiskSeen=data;
       +      _jobPtsSeen=new Set((blob.points||[]).map(p=>p.Point));
       +    }
       ```
    3. `saveData()` returned false for both a full phone and a superseded edit, so a shot on a full phone showed no result. It now returns true, null (not written, still on screen) or false (another window won).
    4. Start New Job and Load Job from File reloaded the job from storage before saving it or its Undo steps. Both are saved first now. After making a job, switching and reopening, Undo survived 4 of 4 timings, against 1 of 4 on v4.8.41.
    5. An arc a hair over a whole number of intervals got one extra point: 90.00003 ft at 10 ft gave ten spans. `Math.ceil(arcLen/interval-0.001)`.
  - **Left out of v4.8.35:** the three rolling `.recovery-` CSV files per job. The folder is rewritten after every change, so they only held the last three shots, which Undo already covers, and they added three files per job to his folder. The useful part stays: folder writes go one at a time in order, and a failed write leaves the last good CSV. Its three checks were replaced by two for that. If Michael wants dated backups, propose that as a feature.
  - **Tests, Node 22.24.0:** `node --check sw.js` and `node tests/app-smoke.js` passed. All 12 `tests/*-tests.js` passed **1,585/1,585** (COGO 419, was 390; the rest unchanged). Of the 29 new checks, **26 fail on v4.8.41** (393 passed, 26 failed). The other 3 guard faults that v4.8.41 never had; they fail on v4.8.35 merged as written (410 passed, 9 failed).
  - **Independent:** 23,277 random shots in 3,000 two-window runs, half of them with storage failing at random: none lost, none doubled, every job listed, every shot still tied to its station. 1,500 random arcs: none spaced wider than asked, no duplicate points, all on the circle.
  - **Chrome at 393×851 with touch:** two real tabs, storage filled to the real limit, a real folder in browser storage, and tapping through making, switching, reopening and loading jobs. No page errors. Saving a 5,000 point job takes 21 ms, was 15. **Not tested:** Android phone, the Android folder picker, an instrument, live map servers, Michael's own jobs.

- **2026-12-25, ChatGPT, v4.8.40 review and v4.8.41 release.** Michael authorized these fixes and main under rule 0. Branch `fix/v4.8.41-legacy-shots` from `e05344729ee7ed442c900a26756346c4044dd0ac`. Verified [branch Actions 51887868136](https://github.com/CLSurvey/Chainlink-Survey/actions/runs/51887868136) green before fast-forwarding main to `268802df8c29e11c58b2441747275753d1b7d206`. [Main Actions 51887919628](https://github.com/CLSurvey/Chainlink-Survey/actions/runs/51887919628) passed too. Confirmed v4.8.41 on the public splash screen and tab title. Angle right and stored backsights stay. No work on v4.8.35.
  - **Review proof.** Read the full `git diff 96d7b27 bfc3d2d` (includes the intervening handoff entries). Checked GitHub ancestry, files and counts. From `34c2c7f` to `bfc3d2d6c0850a72701cdc82710782a43cd731b4` one app/test commit, index.html +33/−12, tests/cogo-tests.js +23/−1, tests/README.md +1/−1. Then only HANDOFF.md +41/−8 at `e053447`. Previous live `02bf0d1` is an ancestor. Three .40 version markers agree, worker unchanged. Main Actions 51240238234 green. Verified 48 local file hashes against GitHub, including older app copies.
  - **v4.8.40 results.** Node 24.24.0, worker syntax and smoke passed, 12 suites **1,520 passed / 0 failed**. COGO 354/0. Ran that COGO file on .39 `96d7b27` 345/9, .38 `2348e5c` 308/46, .37 `02bf0d1` 283/71. Exactly the 9 new names failed on .39 (4 old rotation checks across both tools, typed BS, station prompt, 2 VA repairs and whole-second azimuth). The release counts match. Used my own trials below. I did not rerun Claude’s private random samples or his browser measurements.
  - **v4.8.41 proof.** `git show --stat 268802d` gives index.html +118/−44, tests/cogo-tests.js +92/−5, tests/README.md +1/−1. Exact changes via `git show -U0 268802d -- index.html`. Three version sites .40 → .41, no sw.js change. Four existing test setups omit ShotAz to model records written without it, with their assertions unchanged. This follow-up is HANDOFF.md only (+17/−5, verify via `git log -1 --stat -- HANDOFF.md`).
  - **Sideways station edit** (`_processShot`, `_shotBasis`). BS 180°, AR 180°, level SD 100. Shift station east 0.2 ft, choose first answer, TH 5 → 6. On .40 the saved BS became 179°53′07″. Now the first choice keeps the point and BS 180°, Z drops by 1. Use the readings to follow the moved station. New shots record ShotAz, so a station edit cannot offer to repair a pre-.38 turn. Ambiguous old sideways shifts put Leave first and spell out the BS change. A confirmed old rotation now survives accepting all defaults, Undo, Redo and CSV. The radius includes the offset, even when HD is zero.
  - **Turn plus corrected station** (`_shotBasis`, `_pointDetail`, `_correctShot`). From N/E 10000/10000, azimuth 45°, SD 100, VA 80°, turn +90° in .37, then raise northing by 5. Plain readings gave N 10074.636. For this mixed case Leave comes first. Use rotated readings with the known signed turn +90° gives N 9935.364, E 10069.636 (135°). Enter the angle turned. Only the edited shot’s record is repaired, subject to the usual chain choice.
  - **Older COGO scale** (`_shotBasis`, `_saveShotScale`). Same original shot scaled by .37 ×0.9996 instead of turned. SD 110 gave E 10076.600. Apply old scale with 0.9996 gives 10076.569. This explicit repair requires a matching line, height and consistent distances. It scales HD and the lateral offset, preserves ground SD and composes with the shot factor. A station shift along a line can look identical. The displayed estimate is approximate. At 45° a 3 ft CSV example gave a ratio of 0.99961329, enough to miss by 0.004 ft at 300. Enter the original factor. Wrong factors outside tolerance are rejected.
  - **Conflict before Scale** (`cogoScale`, `_scaleRecords`, `_shotScale`, both correction tools). SD 100, VA 60°, stale HD 90, then ×0.9996. Keep SD now gives HD 86.567899 instead of 86.602540. Save the unresolved scale separately until HD, SD or Both is selected. Take all scale decisions before changing any record. Otherwise the first scaled shot could falsely corroborate the next one's ratio (level HD 99.96 / SD 100 became HD 99.920016 with no question). The pending value survives repeated scaling and CSV.
  - **v4.8.41 results.** Node 24.24.0, `git diff --check`, `node --check sw.js`, `node tests/app-smoke.js` passed. Every `tests/*-tests.js` passed **1,556/1,556** (angle right 91, basemap 39, ChainLink 386, COGO 390, compat 224, deed diagnostics 187, field 32, job move 38, keypad 39, KML 66, lat/lon 38, UI 26). `node tests/cogo-tests.js path/to/v4.8.40/index.html` gave **354 passed / 36 failed**. Matched all 36 names to passes under 4.8.41, covering the cases above, both tools, offsets, invalid entries, negative turns, CSV and history.
  - **Independent trials.** Seed 482541. Actual .34 `f91b7d4`, .36 `04addc6` and .37 `02bf0d1` generated 1,824 cases, half restored via CSV. Included azimuth, typed and point BS, offsets, reverse face and inverted rods. On .40, all 576 pure turns and all 96 saved 90.6000 → 91° VA repairs passed. For the 576 mixed turns, Use discarded the turn every time. After old scaling, Leave lost scale on 288/288 SD edits. On .41 with known turns or factors, **1,824/1,824** matched independent vectors within 0.0001 ft, Undo/Redo restored the exact shot, and the other tool did not ask again. Another 192 old whole-second cases per version stayed within 0.000062 ft including CSV. Local Python reference sets of 1,536 and 2,304 cases also passed .41, including 4,608 distance/angle edits and follow-ups in the latter. No movement or questions across 83 default edits on 21 fixture jobs and two CSVs.
  - **Limits.** Never infer a lost turn or multiplier from a moved station alone. Close if uncertain. Jobs with several undocumented transformations or a conflict already scaled without recording its factor can lack enough information to reconstruct it. No migration on open. Tested corrections in Node with simulated input. No Android handset, instrument, Michael’s jobs, offline device or live map servers tested. Claude should review the live changes, particularly the conditions for offering each repair, CSV precision and both chain choices plus This Point Only.

- **2026-12-22, Claude, v4.8.40, released to main.** Michael, after the review below: "Id rather you both just fix things and push to main … Fix, push, and prompt". Branch `fix/v4.8.40-old-jobs`, base `34c2c7f`. App and test commit `bfc3d2d6c0850a72701cdc82710782a43cd731b4`: `index.html` +33/−12, `tests/cogo-tests.js` +23/−1, `tests/README.md` +1/−1. Verify with `git show --stat bfc3d2d` and `git show -U0 bfc3d2d -- index.html`. No `sw.js` change. The notes commit after it changes only `HANDOFF.md`. This release takes main from v4.8.37 to v4.8.40.
  - **Review finding 1, jobs rotated by v4.8.37 or older** (`_shotBasis`). When distance and height agree and only the direction differs, the question now shows "Same distance, turned: +90°00′00″" and its first button is "Job was rotated — keep the point". That button moves nothing, edits then follow the rotated direction, and a typed backsight turns with it, so 95°30′ stays 95°30′. "Use the readings" and "Leave it there" are still there. It still asks: a silent guess fails your check "manually edited point at the same radius can return to its readings". The other form of the question now says to leave the point if the job was rotated, scaled or adjusted.
    ```diff
    +  const swing=line&&b.hd>TOL&&gapXY>tol&&Math.abs(line.hd-b.hd)<=TOL&&Math.abs(gapZ)<=TOL
    +    ? (((line.az-b.az)%360)+540)%360-180 : null;
    +    ...(swing!==null?[{txt:"Job was rotated — keep the point",cls:"ok",fn:()=>{
    +      b.az=line.az;
    +      if(ar)b.ref=(((b.ref+swing)%360)+360)%360;
    +      b.turned=isTurned();
    +      distances();
    +    }}]:[]),
    ```
  - **Review finding 2, an unreadable saved VA.** Both tools open again. Typing a good VA works from the station. Accepting the bad one still changes nothing. A record with a VA but no HI or TH still stops, with its own message.
    ```diff
    -  const za=parseDMS(String(p.ZenithAngle||"")), hasVA=!!p.ZenithAngle;
    -  if(hasVA&&(!Number.isFinite(za)||za<0||za>=360||!Number.isFinite(p.IH)||!Number.isFinite(p.TH)))
    -    return alert("Check the saved VA, HI and TH. Nothing changed.");
    +  const za=parseDMS(String(p.ZenithAngle||"")), hasVA=!!p.ZenithAngle&&za>=0&&za<360;
    +  if(p.ZenithAngle&&(!Number.isFinite(p.IH)||!Number.isFinite(p.TH)))
    +    return alert("Check the saved HI and TH. Nothing changed.");
    ```
  - **Review finding 3, whole-second azimuths from older versions.** A shot within its rounding tolerance now uses the point's own direction. Worst sideways drift on a distance edit: 0.0054 → 0.00012 ft (the typed four decimals).
    ```diff
    +  if(rounded&&line&&b.hd>TOL&&off(at(b.az,b.hd,lat))<=tol)b.az=line.az;
    ```
  - One help topic updated.
  - **Tests, Node 22.24.0:** `node --check sw.js` and `node tests/app-smoke.js` passed. All 12 `tests/*-tests.js` passed **1,520/1,520** (COGO 354, was 345; the rest unchanged). The 9 new checks are under "4.8.40". On v4.8.39: 345 passed, **9 failed, exactly the 9 new ones**. On v4.8.38: 308/46. On v4.8.37: 283/71.
  - **Independent.** (a) 2,400 corrections per old version on random jobs rotated the way that version did it, answered "Job was rotated", against the same job rotated and corrected wholly in v4.8.40. v4.8.37: 0 off, worst 3.3e-11 ft, saved backsights equal, none asked again. v4.8.34 and .36: 302 off each, all of them VA-only edits on shots measured as HD. Those versions did not record that, so SD is held, as the help says; with the choice filled in, all 302 match. (b) 24 repairs of bad VAs saved by v4.8.34 and .36 themselves: all equal a fresh shot. (c) The review's position × distance × tool test with mpmath: 6,000 cases, 0 off, no question missing or extra. (d) CSV, Undo and Redo, and 10,800 older shots: nothing moved, nothing lost.
  - **Chrome at 393×851 with touch:** both forms of the question fit without scrolling. The first button left the point at N 9930.364 E 10069.636. No page errors. **Not tested:** Android phone, instrument, live map servers, Michael's own jobs.
  - **Still open, small.** Items 4 and 5 of the review below (SD edits in a job scaled by v4.8.37 or older, and "keep SD" after scaling a shot whose HD and SD disagree). An older job that was rotated and then had its station edited gets the general question, where "Use the readings" undoes the rotation for that shot; the wording now warns.
  - **ChatGPT, please challenge:** a sideways station edit too small to change the distance by 0.0005 also gets "Job was rotated" first. It moves nothing, but in angle right it shifts that shot's saved backsight. Check whether the order and wording are right for that case.

- **2026-12-22, Claude, v4.8.39 review — HOLD for two small fixes.** Michael asked for review only. No change to the app, tests or main. This entry changes only `HANDOFF.md` (verify with `git log -1 --stat -- HANDOFF.md`).
  - **Proof.** Read all of `git diff 02bf0d1 96d7b27 -- index.html tests` and `git diff 2348e5c 96d7b27`. `96d7b274c1b41ac3aaef8efe2e177d05e01360bd` is `index.html` +207/−130, `tests/cogo-tests.js` +94/−1, `tests/README.md` +1/−1, as logged. App and tests are identical at `96d7b27` and `4d913bb`. The three version markers agree. `sw.js` and `_headers` match main. The branch fast-forwards from `02bf0d1`. GitHub Actions 51235798211 and 51235970160 succeeded.
  - **Tests, Node 22.24.0.** `node --check sw.js` and `node tests/app-smoke.js` passed. All 12 `tests/*-tests.js` passed **1,511/1,511** (angle right 91, basemap 39, ChainLink 386, COGO 345, compat 224, deed diagnostics 187, field 32, job move 38, keypad 39, KML 66, lat/lon 38, UI 26). The new COGO file against v4.8.38: 306 passed, **39 failed, exactly the 39 new checks**. Against main (v4.8.37): 281 passed, 64 failed.
  - **All seven findings from `40f82d7` are fixed.** Reproduced each on v4.8.38 with a separate driver, then on v4.8.39: (1) 10001.7453 → 10001.9452 / 10099.9848, saved BS stays 180°; (2) Z 146.1132 → 149, SD 94.226 → 100; (3) HD 73.485 → 90, Z 190; (4) E keeps 10000.014544; (5) no question for a 1.02 scale, and Z 187.895 → 188.3346; (6) refused → Z 207, and 142.301 → 149; (7) Undo works after 21 shots and a cancelled rotation.

  **Fix before release**
  1. **Regression: a job rotated by v4.8.37 or older.** Those versions turned the points but not the shot records. v4.8.39 now stops on every azimuth shot and every typed-backsight AR shot in such a job (300 of 300; point backsights 0 of 150). The question never mentions a rotation, and the green first button puts the point back where it was before the rotation. Example: 45°, SD 100, VA 80°, job turned 90° in v4.8.37. Re-enter Raw Reading → "Use the readings from #1" → accept every default: N/E 9930.364/10069.636 becomes 10069.636/10069.636, **139.273 ft off**. v4.8.37 and v4.8.38 ask nothing and move nothing. "Leave it there" is right, and Undo works.
     - Typed backsight in the same job: "Leave it there" shows angle right 185°30′ for a 95°30′ reading. Typing 96.3000 from the book swings the point 140.182 ft instead of 1.745. Live v4.8.37 does the same, v4.8.38 did not.
     - Suggestion: keep asking, but when the distance and height agree and only the direction differs, say "This job looks turned 90°00′00″ since the shot", put "keep the current point" first in green, and turn the saved typed backsight with it. Other shots from the same station turned by the same angle confirm it. I tried guessing silently on a scratch copy: it fails your check "manually edited point at the same radius can return to its readings", so do not do that.
  2. **Regression: a shot saved with an impossible VA cannot be repaired.** Re-enter Raw Reading in v4.8.34 and v4.8.36 saves a typing slip such as 90.6000 without a warning. In v4.8.39 both tools stop at "Check the saved VA, HI and TH. Nothing changed." before letting you type the right one. v4.8.37 and v4.8.38 accept 91.0000 (Z 98.2548). The same stop hits a record with no HI or TH. Cause: the early return in `_shotBasis`. Suggestion: check after the prompts, and start from the station when the old VA is unusable.

  **Small, can wait**
  3. After a rotated correction made in v4.8.34 to v4.8.38, a distance-only edit follows the whole-second azimuth instead of the point's own direction. Worst 0.0054 ft sideways on shots up to 3,000 ft; 74 of 150 over 0.001 ft. Another 0.001 to 0.009 ft difference sometimes brings up the position question. v4.8.37 and v4.8.38 stayed within 0.0002 ft. Chains turned in v4.8.39 are exact.
  4. A job scaled in v4.8.37 or older: changing SD drops the scale with either button (SD 110 gives E 10076.600, scaled 10076.569). Live does the same. At least v4.8.39 asks first.
  5. If HD and SD already disagree and the job is then scaled 0.9996, "keep SD" gives HD 86.6025 instead of 86.5679. Older problem.

  **What held up**
  - Every combination of position choice, distance choice and tool, three corrections in a row, with random station moves, turns, scales, offsets, inverted rods and both backsight kinds, against Python mpmath: 6,000 cases, 0 wrong, worst 3.9e-9 ft, no missing or extra question. The same test finds 574 wrong results in 1,500 cases on v4.8.38.
  - 10,000 more shots, half of them turned, scaled or with the station moved first: 0 wrong, worst 3.7e-9 ft. 3,000 traverses with nothing changed: 0 ft.
  - Vertical shots at VA 0° and 180° with offsets, both tools, both choices: right, and the VA can be changed to 60° afterwards.
  - Older records: 10,800 shots saved by v4.8.34, .36 and .37 after corrections, Rotate/Align, Scale and feet to metres. Closing the question or changing nothing never moved a point.
  - CSV: 400 jobs saved and restored in v4.8.39 after one to three random turns (hundredths of a second), scales, slides and corrections: no movement, no question, and the next edit gives the same answer to 0.0001 ft. 800 CSVs from v4.8.34, .36, .37 and .38: no reading lost or changed, nothing moved. The position question came up on 189 of those 2,400 shots, from the older versions' own gaps and rounding.
  - Undo and Redo: 1,600 steps each through Rotate/Align, Scale, Correct Shot, and Slide and rotate. Every one restored the exact records.
  - Chrome at 393×851 with touch: both questions fit without scrolling, no page errors.
  - **Not tested:** a real Android phone, a real instrument, live map servers, Michael's own job files. Finding 1 used rotated jobs I made in v4.8.37.
  - **Verdict for Michael:** the calculations are ready. Fix 1 and 2, add a failing-first check for each, then release. If he would rather ship now, the warning is: in a job rotated before this version, choose "Leave it there".

<details>
<summary>Script that shows findings 1 and 2 (run from the repo root)</summary>

Expected on v4.8.37 and v4.8.38: nothing moves in 1, and 2 gives Z 98.2548. On v4.8.39 the first line moves 139.273 ft and 2 is refused.

```js
// from the repo root: node repro.js [path/to/index.html]
const fs=require('fs'),{makeApp}=require(process.cwd()+'/tests/compat/sandbox.js');
const a=makeApp(fs.readFileSync(process.argv[2]||'index.html','utf8'),{});a.run('loadData()');
console.log(a.run(`(()=>{
 plotPoints=updateStatus=takeShot=zoomToPoints=saveData=()=>{};confirmDialog=(m,cb)=>cb(true);
 let msg=[],q=null,btn=[],ans={};alert=m=>msg.push(m);showResult=(t,r,b)=>{q={t,b};};
 const D=document;document=new Proxy({},{get:(t,k)=>k==="createElement"?()=>({style:{},classList:{add(){}},appendChild(){}}):D[k]});
 openModal=f=>{btn=[];f({style:{},classList:{add(){}},appendChild(x){btn.push(x);return x},querySelector:()=>null},()=>{});return {close(){}}};
 calculatorInput=(l,d,cb)=>{for(const k in ans)if(l.startsWith(k))return cb(ans[k]);cb(d)};bearingInput=(l,d,cb)=>cb(typeof d==="number"?toDMS(d):d);
 const job=()=>{msg=[];q=null;ans={};surveyMode="3D";distMode="SD";hzMode=bearingMode="az";units="ft";prismConstant=0;combinedScaleFactor=1;
  points=[{Point:1,Easting:10000,Northing:10000,Elevation:100,Type:"Control",Flag:"",ih:5}];plotConnections=[];currentPoint=points[0];pointCounter=2;
  _processShot({pt:"2",desc:"",az:"45.0000",dist:"100",va:"80.0000",th:"5",ih:"5",line:"none",offLat:"0",offVert:"0"},true,0,currentPoint);q=null;delete points[1].ShotAz;delete points[1].ScaleConfirmed;return points[1];};
 const at=p=>"N "+p.Northing.toFixed(3)+" E "+p.Easting.toFixed(3)+" Z "+p.Elevation.toFixed(3);
 const enter=(p,a,re)=>{ans=a;_pointDetail(p);btn.find(b=>/Re-enter Raw/.test(b.textContent)).onclick();const t=q&&q.t;if(q&&re){const b=q.b.find(b=>re.test(b.txt));if(b)b.fn();}return t||"no question";};
 const out=[];let p;const turn=p=>{const e=p.Easting-1e4,n=p.Northing-1e4;p.Easting=1e4+n;p.Northing=1e4-e;}; // what Rotate / Align did up to 4.8.37
 for(const re of [/^Use the readings/,/^Leave it there/]){p=job();turn(p);const was=at(p);const t=enter(p,{},re);out.push("1. job turned 90 in 4.8.37, nothing edited, "+re+": "+was+" -> "+at(p)+" | "+t);}
 p=job();p.ZenithAngle="90.6000";const t=enter(p,{"Vertical angle":"91.0000"});out.push("2. saved VA 90.6000 re-entered as 91.0000: VA "+p.ZenithAngle+", Z "+p.Elevation.toFixed(4)+" | "+(msg.join()||t));
 return out.join("\\n");})()`));
```

</details>

- **2026-12-22, ChatGPT, v4.8.39 — Claude review requested.** Michael said “Fix and give prompt for Claude” after the hold below. Branch `fix/v4.8.39-shot-corrections` builds on the v4.8.38 review tip `40f82d7410cf9f9ac171d88545942b66d9e31297`. No merge or main push authorized. Angle right and stored backsights remain.
  - **Proof.** App/test commit `96d7b274c1b41ac3aaef8efe2e177d05e01360bd` changes index.html +207/−130, tests/cogo-tests.js +94/−1 and tests/README.md +1/−1. GitHub files verified against the local copies. `git show --stat 96d7b27` and `git show -U0 96d7b27 -- index.html` give the counts and exact before/after. All three version markers 4.8.38 → 4.8.39. No sw.js change. This follow-up changes only HANDOFF.md (+13/−3, verify via `git log -1 --stat -- HANDOFF.md`). For the combined release use `git diff 02bf0d1 96d7b27 -- index.html tests`.
  - **Station edits and turns** (`_shotBasis`, `_recordAz`, `_turnRecords`, `_setShotAz`). Compare the full sight with the stored location. Equal radii alone cannot prove rotation. For an old AR shot a rotated backsight point must corroborate the reading, and a simple station shift must not also explain it. Otherwise ask. In case 1 below the 0.200 ft gap is shown, the stored BS stays 180° and AR 181° now gives E/N 10001.945241/10099.984770. New turns keep full precision in ShotAz, including two successive 0.6″ turns. In case 4 the 1″ turn retains E 10000.014544. No automatic rewrite of old jobs on load.
  - **Distances and heights** (`_shotBasis`, `_reduceShotEdit`, `_shotPosition`, `_basisZ`, `_pointDetail`, `_correctShot`). Both tools separate position from measurements. Use recomputes from the station. Leave starts edits at the existing point. A distance conflict can be resolved while keeping the adjusted point. The selected HD or SD governs later VA-only edits in both tools and survives native CSV. Case 2 now gives Z 149 and SD 100. Case 3 holds HD 90 at VA 45°, Z 190. A position difference can still ask again on a later edit when deliberately kept. The distance conflict should be gone. Vertical SD sights with offsets give Z 207 up or 7 down after raising the station. Recover one missing distance from a sound reduction or stop. Reject missing AR backsights in both tools.
  - **Scale and Undo** (`_shotScaleFields`, `_shotScale`, `_scaleRecords`, `_jobAdjustStart`, `_jobAdjustEnd`). Preserve deliberate outlier scales, including 1.02, through Scale, restore and edits. An old typed HD of 50.25 or 50.123456 no longer proves a factor by itself. Choosing HD at scale 1 and changing to 51 gives Z 188.334591 at VA 30°. A legacy factor can still be inferred from precise non-level reductions or corroborating records. A historic factor cannot always be established uniquely. Close without editing if uncertain. Cancel restores both history lists, including the oldest entry at the 20-action limit.
  - **Tests.** Local Node 24.24.0, `git diff --check`, `node --check sw.js` and `node tests/app-smoke.js` passed. All 12 `tests/*-tests.js` passed **1,511/1,511** (angle right 91, basemap 39, ChainLink 386, COGO 345, compatibility 224, deed diagnostics 187, field 32, job move 38, keypad 39, KML 66, lat/lon 38, UI 26). GitHub Actions [51235798211](https://github.com/CLSurvey/Chainlink-Survey/actions/runs/51235798211) passed on the app commit.
  - **Old vs new.** Ran `node tests/cogo-tests.js path/to/old/index.html`. The 39 checks under “4.8.39” all failed on `2348e5c` (306 passed, 39 failed). Matched all names to passes on `96d7b27` (345 passed, 0 failed). They cover AR, edited and adjusted points, turns, both distance choices, both position choices, height edits, missing data, vertical sights, intentional and false scales, CSV and Undo. Against main `02bf0d1` 281 passed and 64 failed. The explicit 1.02 shot scale after a factor change already worked on main and regressed in .38.
  - **Independent diagnostics outside the repo.** Python vector references compared to app methods in Node. All 1,536 cases of the .38 review (seed 184823) passed, including two turns, scale, direct and reverse face, negative TH, both backsights, station move, alternating distance edits and checks with the other tool. All 2,304 shots of seed 4836 passed, including 4,608 edits and follow-ups. Maximum position error below 3e−10 job units. No movement or questions on 83 default edits across 21 fixture jobs and two CSVs. Also passed 16 extra corrected-shot CSV restores. No physical Android, actual instrument, browser rendering or offline network test. Prompts, storage and display simulated.
  - **Claude** please check both diffs, reproduce each numbered finding below, and challenge the legacy rotation and scale decisions, the two choices in sequence, changes in VA, Undo and Cancel. Report any concerns to Michael. Wait for release-specific approval.

- **2026-12-22, ChatGPT, v4.8.38 review — HOLD.** Michael requested review only on `fix/v4.8.38-shot-records`. Angle right and stored backsights stay. No change to the app, tests or main. This review changes only HANDOFF.md (+17/−2, verify with `git log -1 --stat -- HANDOFF.md`).
  - **Proof.** Read the full `git diff 02bf0d1 2348e5c -- index.html tests`. Main `02bf0d1eff4a6001a7d9470b15d68c29f89aa2ac` → `2348e5cc67b924d1a63a287fadfd9ff39bfb4f4d` changed index.html +175/−68, tests/cogo-tests.js +79/−2 and tests/README.md +1/−1. All three version markers agree. Next commit `f742e05fe136b09316a4fc21ee352773a16210aa` changed only HANDOFF.md +79/−4. Push run 51232473187 succeeded. Verified local app, test, fixture, worker and comparison files against GitHub blob hashes.
  - **Node 24.24.0.** `node --check sw.js` and `node tests/app-smoke.js` passed. All 12 `tests/*-tests.js` passed **1,472/1,472** (angle right 91, basemap 39, ChainLink 386, COGO 306, compat 224, deed diagnostics 187, field 32, job move 38, keypad 39, KML 66, lat/lon 38, UI 26). Branch COGO against main's index.html gave **280 passed, 26 failed**. Compared all 26 names in order, exact match with Claude's list below. The two new passes on both are “a real earlier scale factor is still recognised without asking” and “Slide and rotate 30°, cancelled: they stay”. They are guards without a failing baseline. Both modified older checks passed. Also ran branch COGO on `04addc6` (256/50 pass/fail) and `f91b7d4` (198/108).
  - **Independent work outside the repo.** Seed 184823, Python elevation-angle projection and a complex forward/right vector against app functions in Node. 1,536 each passed for original and two-face shots, two rotations plus scale, unchanged edits, a station move of E +5, N +7, Z +4 with Use, and each HD and SD edit with the opposite tool following. Both orders, ft and m, inverted rod, prism, PPM, changed CSF, direct/reverse, typed/point backsights, AR near zero and 360°. Worst coordinate error under 1.7e−10 job units on this set. 90 more cases including quadrant input, 0.01 to 3,000, offsets and CSV, no drift. Eight lock/cancel, undo/redo and unit conversion cases passed. Checked coordinate writes. Found the record calls in Rotate/Align, locked job rotation, rotated chain and Scale. Unit conversion scales both distances directly. No missing whole-job transform found.
  - **Old data.** 21 stored fixtures (51 shots, 28 with raw readings) and both supplied CSVs (2 shots) gave 83 default edits without movement, alerts or questions. Also generated 36 jobs plus 36 native CSVs per version in .34, .36 and .37. No displacement beyond CSV rounding. Only the lone level shots from .34 and .36 whose factor changed from 0.99973 to 1 asked about scale, as expected. No physical Android, real instrument, rendered browser, live map or offline test. Used simulated input, buttons, storage and display.
  - **Reproduce** from #1 E/N 10000/10000, Z 100, HI/TH 5, 3D, SD 100, azimuth 0°, VA 90°, CSF 1, no PPM, prism or offsets unless stated. Accept other defaults. Compared the cases with .37. The first three are release blockers.
  1. **New — a sideways station correction changes the saved backsight without asking.** Type BS 180° and shoot AR 180°. Edit #1 E to 10000.200. Re-enter Raw Reading and set AR 181°. No position question. Shot BS becomes 179°53′07″ although station BS remains 180°. E/N 10001.745268/10099.988060 vs a fresh identical shot 10001.945241/10099.984770. With Z also raised to 105 and AR left at 180°, Use says 0.000 ft horizontal difference and misses the 0.200 east shift. In `_shotBasis` (5567–5571) HD changed by only 0.000200, so it assumes an old rotation and invents a BS. .37 kept BS 180°. The underlying equal-distance ambiguity is older. Bowditch two 100 ft north legs to E/N 10000.400/10200, then re-enter the first HD as 110. Both versions silently follow the adjusted direction to E 10000.220 instead of offering the readings at E 10000.000. Manually moving #2 to 10100/10000 at equal radius is also treated as a turn.
  2. **Older elevation error, new inconsistent record.** VA 60°. Edit #1 N to 10005. Correct Shot → Leave → only TH 5 to 6. Z 146.113249 and SD 94.226497 instead of 149 and 100. Raw → Leave gets 149. Same error if a level 100 ft parent is corrected to 105 with This Point Only and its 60° child is edited. .37 also overwrote HD. .38 keeps HD 86.602540 but computes SD and Z from 81.602540 (`_correctShot` 7917, 7926, 7975). Reopening now asks why HD and SD disagree.
  3. **New — the distance answer is lost.** In .34 or .36 shoot VA 60°, then re-enter only HD as 90. Open in .38, Raw → HD 90 is right → accept. It labels the shot SD. Raw again, change only VA to 45°. HD/Z 73.484692/173.484692 instead of 90/190 holding the chosen measured HD. With the original file and station N changed to 10005, Raw → Leave → SD 100 is right saves N 10091.602540 but keeps HD 90 instead of 86.602540. Both questions repeat. Correct Shot → Leave → HD 90 uses 85, giving SD 98.149546 instead of 103.923048. Use → HD and Use → SD both worked. See `_shotBasis` distance callbacks, `_reduceShotEdit` and the two kept-HD writes.
  4. **New — a real one-second turn is lost.** SD 3000. Rotate/Align #1→#2 to 0°00′01″. Edit #1 N to 10005. Use in either tool drops E 10000.014544 to 10000.000000. At 2″ it works. The 1.01″ comparison at 5575 overrides the turned TrueAz. This exceeds half-second display rounding. .37 left E intact but missed the N change.
  5. **Scale has two failure modes.** New question after COGO Scale 1.02 about #1 on a single VA 60° shot. The saved factor is 1.02 but no Both choice. HD raises Z 150 to 151, SD drops HD 88.334591 to 86.602540. Both values should stand. A second shot scaled with it prevents this question. Older false factor still accepted by `_shotScale` in both .37 and .38. In .34 or .36 shoot VA 30° then raw-edit HD alone to 50.25. Correct Shot to HD 51 silently assumes 1.005 and gives Z 187.895116 instead of 188.334591 at actual scale 1. Ask when there is no independent evidence for that ratio.
  6. **Older limits.** VA 0°, right 3, up 2, raise station Z to 105. Correct Shot → Use refuses HD 0, leaving Z 202 instead of 207. Only Use and Close appear. Raw → Use works in .38. With missing data (simulated incomplete records), VA 60°, SD field absent, Raw TH 6 substitutes HD for SD and gives Z 142.301270 instead of 149. Missing HD plus station N +5 and Raw TH 6 saves HD 81.602540 instead of 86.602540. Missing BS on an AR shot blocks Raw, but Correct Shot can still write an azimuth as the angle right. Stop or recover from valid data.
  7. **Older undo limit.** Make 21 shots, Slide and rotate 10°, Cancel, Undo. Still 22 points including setup instead of 21. Second Undo gives 21. At the 20-snapshot cap `_jobAdjustEnd(false)` restores the length but not the evicted history.
  - **Field wording.** The two positions help. “Leave it there” sounds like cancel and the first question can show a wrong horizontal gap. Suggest “Recompute from station #1” and “Start edits at current point”. Show grid HD, ground SD, VA and the assumed scale in the second question. Ask which distance to hold without asserting an earlier edit occurred. Both choices need to stay effective on later edits. Await Michael's decision.

- **2026-12-22, Claude, v4.8.38** on `fix/v4.8.38-shot-records`. Michael said "Keep AR and backsight, fix the rest" about the findings in the next entry. Base `02bf0d1`, app and test commit `2348e5cc67b924d1a63a287fadfd9ff39bfb4f4d`: `index.html` +175/−68, `tests/cogo-tests.js` +79/−2, `tests/README.md` +1/−1. Verify with `git show --stat 2348e5c` and `git show -U0 2348e5c -- index.html`. The notes commit after it changes only `HANDOFF.md`. No `sw.js` change.
  - **One starting point for both correction tools** (`_shotBasis`, used by `_pointDetail` and `_correctShot`). It compares where the readings put the shot with where the shot is. If they agree within 0.0005, or the shot was only turned, the tool carries on. Otherwise it asks: "Use the readings" or "Leave it there, correct from that". A shot left there keeps the measured values that were not typed over. `_basisZ` moves the elevation by the change in the readings, and starts from the station only for "Use the readings". `_shotLine` lost its silent repair branch; a dropped offset now shows up as a difference and is asked about.
    ```diff
    -  const line=_shotLine(S,pt);
    -  if(!line)return alert("Cannot recover the sight from this offset. Check the original shot.");
    -  const curAz=line.az, curDist=line.hd, scale=_shotScale(pt);
    +  _shotBasis(S,pt,b=>{
    +  const curAz=b.az, curDist=b.hd, scale=b.scale;
    ```
  - **False scale factor** (`_shotScale`). The ratio of HD to SD counts as a scale only if it is the shot's own, the job's, 1, one another shot shares, or a typed number of at most 8 decimals on a sight that is not level. The last two are limited to 0.99 to 1.01. Otherwise it returns null and the tool asks which distance was measured. A `ShotCSF` outside 0.99 to 1.01 that 4.8.37 saved is questioned as well.
    ```diff
    -  return g>1e-8 && k>=0.9 && k<=1.1 ? k : _csf();
    +  return near(_csf())?_csf():near(1)?1:null;
    ```
  - **Negative TH** is accepted by both tools (`_reduceShotEdit`, `_correctShot`), as the shot form always did.
  - **Records turn with the job** (`_turnRecords`): `TrueAz`, `BSAz` and a station's typed `bsAz`. Called by `cogoRotateAlign`, by `_jobAdjustEnd` when a rotation is locked in, and by `_cascadeMove`, which also turns the typed backsight of the corrected point itself. A job turned by an older version is recognised in `_shotBasis`: same distance, another direction, and `TrueAz` still at the old reading.
  - **Records scale with the job** (`_scaleRecords`, called by `cogoScale`): `HorizDist`, `LatOffset` and `ShotCSF`. `SlopeDist` stays on the ground.
  - Four help topics updated.
  - **Two existing checks changed on purpose.** "A point that already lost its offsets gets them back" and "a reverse-face VA (280°) is folded, not refused" now answer the question first. Both still pass on v4.8.37.
  - **Tests:** `node --check sw.js` passed. All 12 `tests/*-tests.js`: 1,472 passed, 0 failed (COGO 306, was 278). `tests/app-smoke.js` passed. Of the 28 new checks, 26 FAIL on v4.8.37 (`node tests/cogo-tests.js old.html`: 280 passed, 26 failed) and 2 are guards. On v4.8.36: 256 passed, 50 failed. On v4.8.34: 198 passed, 108 failed.
  - **Independent math**, Python mpmath at 50 digits. (a) 5,000 shots with two random corrections each and a changed job scale factor: worst 3.0e-9 ft. (b) 5,000 more, including typed and point backsights and negative TH, with one to three random rotations, scalings and station moves before the corrections, answering "Use the readings": 4,747 within 0.000001 ft, and the other 253 are all the half-second rounding under Known gaps (0.0062 ft worst). The same run on v4.8.37 left 4,217 of 5,000 more than 0.01 ft off, some of them because it refused the negative TH.
  - **Nothing changed, nothing moves:** 3,000 seeded traverses through both tools, before and after a rotated correction: 0 ft. All 28 shots in the 21 old-version fixtures: no movement and no question.
  - **Real browser:** Chrome at 393×851 with touch, through the real pop-ups. Both questions fit without scrolling. Station corrected by 5 ft E and 5 ft up: "Use the readings" gave E 10005, N 10098.481, Z 122.365. No page errors. Not tested on an Android phone.
  - **ChatGPT, please review:** the order of the cases in `_shotBasis`, the 0.0005 and 1.01" limits, the rules in `_shotScale`, whether every tool that turns or scales points calls `_turnRecords` or `_scaleRecords`, and the wording of the two questions. Do not merge.

<details>
<summary>The 26 checks that fail on v4.8.37 and pass on v4.8.38</summary>

- benchmark corrected 100 → 105, Re-enter Raw Reading: asks, then the shot follows it
- … left there, TH 5 → 6: it drops by 1.000 and no more
- station moved 5 ft, azimuth 90° → 91°, Re-enter Raw Reading: the measured distances stay
- … left there: nothing moves, and a new azimuth does not overwrite the measured HD
- benchmark corrected 100 → 105, Correct Shot: asks, then the shot follows it
- … left there, TH 5 → 6: it drops by 1.000 and no more
- station moved 5 ft, azimuth 90° → 91°, Correct Shot: the measured distances stay
- … left there: nothing moves, and a new azimuth does not overwrite the measured HD
- station corrected with "This Point Only": its shot can be recomputed
- Correct Shot gives back both lost offsets, not one
- HD and SD that disagree are asked about, not called a scale factor
- … SD is right: the point goes back to its slope distance
- a scale of 1.039 saved by 4.8.37 is questioned and can be put right
- level sight, HD 101 and SD 100: not a scale of 1.01
- … on a lone level shot it asks once, and "both" settles it
- inverted rod, TH −4 → −5 in Re-enter Raw Reading
- inverted rod, TH −4 → −5 in Correct Shot
- shots from a CSV copy are offered as they were read
- Rotate / Align 90°, angle right corrected by 1°: it moves 1.745 ft, not 140
- … the azimuth kept with a shot turns, the reading stays as read
- typed backsight azimuth: the same angle after Rotate / Align hits the same point
- … and undo puts the backsight azimuth back
- a job turned by an older version: the angle right still holds
- Slide and rotate 30°, locked: the records turn with it
- leg corrected and its chain rotated: the next angle right joins the turned ones
- scaled by 0.9996: unchanged stays, SD 1000 → 1001 gives HD 1000.5996

</details>

- **2026-12-22, Claude, review of v4.8.37** (`f91b7d4` to `02bf0d1`, mainly `5b60e06`). Verdict: keep it live, follow-up needed. Review only, nothing was changed. All examples start from station E/N 10000, Z 100, HI and TH 5.
  - **Reproduced:** 1,444 of 1,444 checks, `sw.js` syntax and smoke test. All 26 new checks fail on `04addc6`. On `f91b7d4` 195 pass and 83 fail. `index.html`, tests and `sw.js` are identical in `5b60e06` and `02bf0d1`. GitHub Actions run 51228075952 on main succeeded and app.chainlinksurvey.com serves v4.8.37.
  - **Core math is right:** 5,000 shots with two random corrections each, against Python at 50 digits: worst 5.7e-9 ft. 3,000 traverses and 400 jobs through Rotate / Align re-entered unchanged: no movement.
  - **1, high, introduced:** both tools started from the coordinates, so correcting a station no longer reached its shots. SD 100, VA 80°, station Z 100 → 105, everything accepted: Z stayed 117.365, should be 122.365. Az 90°, SD 100, VA 60°, station moved 5 ft E, azimuth to 91°: HD 86.603 was overwritten by 81.603 and SD stayed 100. Same after Bowditch or "This Point Only".
  - **2, high, introduced:** `_shotScale` took any ratio from 0.9 to 1.1 as a scale. SD 100, VA 60°, HD re-entered as 90 in v4.8.34, then Correct Shot to HD 95: Z 152.778 instead of 154.848, and `ShotCSF` 1.039 saved.
  - **3, medium, introduced:** negative TH refused by both tools.
  - **4, low, introduced:** shots from a CSV copy were called "turned since it was read" (four-decimal coordinates against a 0.00001" test).
  - **5, low, introduced:** Correct Shot restored a dropped lateral offset but not the vertical one.
  - **6, high, older:** Rotate / Align left `BSAz` and typed `bsAz` behind. After 90°, the same angle right at 100 ft landed 141 ft away, and correcting an angle right by 1° moved it 140 ft.
  - **7, low, older:** Scale left `HorizDist` behind. After 0.9996, SD 1000 → 1001 gave HD 1001.000 instead of 1000.600.
  - **Offline tiles:** the real service worker in Chrome with a local stand-in tile server, 3 failing tiles and 2 overlapping downloads: every good tile was pinned, and all 48 loaded with the servers off. v4.8.36 passed the same run, so only the simulated checks show the difference. Not tested: Android, the real map servers.

- **2026-12-22, ChatGPT, v4.8.37** on `fix/v4.8.37-shot-corrections`. Michael's instruction was “Fix all and push to main. Provide a prompt to get Claude to check your changes.” Scope is the v4.8.36 review findings and the failed-tile issue. The separate v4.8.35 branch and product ideas are excluded. Claude's review follows this push at Michael's request.
  - **Proof.** Parent `e1c19bfd9db8744cadce67e42dd0c0d243204ffb` → `5b60e064b48083b47663382ae24ff428e7bd03be`. `index.html` +167/−138, `tests/cogo-tests.js` +80/−1, `tests/README.md` +1/−1. Verified all three uploaded files byte for byte. See `git show --stat 5b60e06` and `git show -U0 5b60e06 -- index.html` for exact changes. Three version sites 4.8.36 → 4.8.37. No sw.js change. This follow-up changes only HANDOFF.md (+15/−9). Verify its hash with `git log -1 --stat -- HANDOFF.md`. For the full release use `git diff f91b7d4 5b60e06 -- index.html tests`.
  - **Re-enter Raw Reading and Correct Shot** (`_pointDetail`, `_reduceShotEdit`, `_shotLine`, `_correctShot`, `_shotScale`, `_processShot`). Removed the fallback to the current occupation. Resolve the actual sight before offsets, including after job and chain rotations. The grid HD and corrected ground SD now constrain each other. Reject conflicting edits over 0.0005 job units. A VA-only raw edit holds the shot's original input type, defaulting to SD for older shots. Keep prism and PPM corrections already in the stored distance. New 3D shots record scale. For older shots infer HD / (SD × |sin VA|) within 0.9–1.1 when possible, else use current CSF. Corrections to a 3D shot retain 3D math even in 2D mode. No bulk changes to saved points. Earlier incorrect edits may need checking against field notes.
  - **Angles and heights** (`_shotDMS`, `_replaceShotReading`, `_shotForm`, `_twoFaceReduce`, `_showTwoFaceResult`). Keep fractional seconds, normalize the turn across north, retain the original horizontal reading, reject different target heights and keep the averaged VA and both heights on 3D two-face points. **Offline** (`cacheAreaOffline`) counts each tile callback once and holds pinning while another download is active, subject to the existing two-minute timeout per run.
  - **Node 24.24.0.** `node --check sw.js`, `node tests/app-smoke.js`, `git diff --check` passed. All 12 `tests/*-tests.js` passed **1,444/1,444** (angle right 91, basemap 39, ChainLink 386, COGO 278, compatibility 224, deed diagnostics 187, field 32, job move 38, keypad 39, KML 66, lat/lon 38, UI 26). GitHub Actions push run [51227761556](https://github.com/CLSurvey/Chainlink-Survey/actions/runs/51227761556) succeeded on the app commit.
  - **Old vs new.** Run this release's `node tests/cogo-tests.js path/to/old/index.html`. On v4.8.36 (`04addc6`, same app as `e1c19bf`) 252 passed and all 26 new checks failed. In test order these cover SD-only, HD-only, two VA-only edits, bad minutes, VA range, zero and negative SD, bad height, conflicting distances, missing occupation, Rotate/Align, 1″ rotation, false full turn, AR near 360°, changed CSF, current and legacy scale, fractional VA, zero HD, original reading, mismatched and saved two-face heights, switching to 2D, failed tiles and overlapping downloads. On v4.8.34 (`f91b7d4`) 195 passed and 83 failed overall, including 25 of these 26. The false full-turn check already passed on .34. On `5b60e06` 278 passed, zero failed.
  - **Independent checks outside the repo.** Repeated the Python reference and Node sandbox comparison described below (seed 4836). All 2,304 cases each passed for single shots, two-face pairs, raw re-entry, Correct Shot, Check Shot and stake HD. All 1,536 ΔZ previews and 4,608 edits with both follow-ups passed. Largest position error under 2.61e−10 ft. In example 1 below SD 120 now saves HD 103.923048, E 10003, N 10103.923048 and Z 162 unchanged through Correct Shot. All 16 extra CSV imports preserved the new metadata and coordinates through default edits after normal four-decimal CSV rounding. Simulated 3 failures among 15 tiles released at 15 once, formerly 12, 13, 14 and 15. Prompts, storage, map requests and offline state simulated. No physical Android, live network or browser rendering test.

- **2026-12-22, ChatGPT, review of v4.8.36 on `fix/v4.8.36-field-math` — HOLD.** Michael requested review only. No merge or app/test edits. Branch tip reviewed `6ae63197c895277a71534b84e67b5830b8e88232` (notes only after `04addc6`). This review changes only HANDOFF.md (+15/−2). Verify its hash and counts with `git log -1 --stat -- HANDOFF.md`.
  - **Diff verified.** Base `f91b7d4` → `00c90fc` (index.html +73/−56, tests/cogo-tests.js +140/−1, tests/README.md +1/−1), then `8c3e8be` → `04addc6` (+112/−101, +100/−1, +1/−1 respectively). Read the combined diff. Exact before/after via `git diff -U0 f91b7d4 04addc6 -- index.html tests` (+166/−138, +239/−1, +1/−1 respectively). All three markers 4.8.34 → 4.8.36. The other changes through the reviewed tip are HANDOFF.md (+567/−10). GitHub push run 51224184367 succeeded on that tip.
  - **Local Node 24.24.0**, GitHub blob hashes verified. `node --check sw.js` and `node tests/app-smoke.js` passed. All 12 `tests/*-tests.js`, **1,418 passed, 0 failed** (angle right 91, basemap 39, ChainLink 386, COGO 252, compat 224, deed diagnostics 187, field 32, job move 38, keypad 39, KML 66, lat/lon 38, UI 26). `node tests/cogo-tests.js ../main/index.html` with `f91b7d4` gave 194/58 pass/fail. Matched all 58 names in order against Claude’s list below. Of 71 additions, 58 demonstrate fixes and 13 pass on both. Same suite on `00c90fc` gave 220/32.
  - **Independent cross-check.** Temporary Python reference (seed 4836) used elevation from horizontal, projected the prism along the sight, applied PPM, scaled only horizontal distance and rotated a forward/right vector. Node compatibility sandbox with prompts simulated, local and grid coordinates, signed offsets, azimuth/angle right, direct/reverse, 2D and 3D HD/SD, constant settings and whole-second angles. On `04addc6`, 2,304/2,304 each for single shots, matched face pairs, unchanged raw re-entry, subsequent Correct Shot, Check Shot HD (within 0.0005 ft) and stake measurement HD. 1,536/1,536 ΔZ previews. Two actual azimuth + HD edits per shot followed by unchanged correction and raw re-entry, 4,608/4,608 each stage. Worst position error under 5e−10 ft. On main, 1,984/2,304 unchanged raw re-entries failed (>1e−7 ft). These are separate diagnostics, not new repository tests. No Android, browser rendering or offline field run.
  - **Thresholds and prompts.** At 20″ from vertical, both HD paths refused the reading. At 21″ they accepted it (also around 180° and 360°). Resection at the origin refused 0 and 0.0099 ft, accepted 0.0100 and 0.0101 ft. The 0.01 limit is in job units. In 3D HD, Check Shot and Stake to Line/Arc need VA with a nonzero prism constant. The new shared reduction agrees with the reference. The 90° default assumes level.
  - **Reproductions below use P1 E/N 10000/10000, Z 100, HI/TH 5 ft, no prism or PPM and CSF 1 unless specified.** Confirmed on `04addc6` and compared against `f91b7d4`. The first four problems predate this branch.
  1. **Hold — re-entry accepts incompatible HD and SD.** Az 0°, VA 60°, SD 100, right 3, up 2. In Re-enter Raw Reading change only SD to 120. Saved HD stays 86.602540 instead of 103.923048, N stays 10086.602540 instead of 10103.923048, Z becomes 162. Accept all Correct Shot defaults and the saved SD goes back to 100 and Z to 152. Main also retains the old HD and loses offsets. In `_pointDetail`, `const hdCalc=d3.sd*Math.sin(zaRad);` is unused. `_correctShot` derives SD and Z from HD. HD-only edit 100 → 120 at VA 60° likewise gave Z 159.735 → 171.282 on accepting defaults. Require one consistent distance source or refuse contradictory values. Also, raw VA `90.6000` was saved and later rejected by Correct Shot.
  2. **Hold — wrong origin or direction.** (a) Shoot #2 at 0° and #3 at 90° from #1, both level SD 100, only #3 right 3 and up 2. COGO Rotate/Align #1→#2 to 90°. Raw re-entry on #3, all defaults, changed E/N 9997/9900 → 10100/9997 (141.485 ft). `cogoRotateAlign` rotates coordinates but leaves both reading and TrueAz unchanged, so `_turned` misses it. (b) Separate job, #2 at 0° right 3 up 2, #3 at 90° 200 ft. Occupy #3, delete #1 via Point Details, re-enter #2 unchanged. E 10003 → 10203 with no warning. `points.find(pt=>pt.Point===p.From)||currentPoint` silently substitutes another station.
  3. **Scale and height.** SD 1000, VA 60°, right 3 up 2, change CSF to 0.9996 after storage. Correct Shot defaults took Z 602 → 602.200080 because it uses today’s `_csf()`. In Two-Face (az 0°/180°, VA 90°/270°, SD 100, right 3 up 2), edit only the second TH from 5 to 6. Face 2 previews ΔZ +1, result stores +2. `_twoFaceReduce` uses `th=f1.th||0` despite the editable second TH. Flag differing heights or clearly hold one.
  4. **Precision.** Correct a 100 ft north leg to 0°00′01″ and rotate the chain. Unchanged raw re-entry of a 3000 ft north child undid 0.014544 ft of easting (1.01″ threshold). At 2″ it stayed put on the branch. Separate SD 3000, VA `60.00004`, right 3 up 2. First default Correct Shot stored VA `60.0000`, second moved Z 1601.994962 → 1602.001679. The parser accepts fractional seconds that `_toDDMMSS` rounds away.
  5. **New angle-right cases.** With BS az 270° and AR 110°, re-enter unchanged with a downstream point. Preview now says −360.0000° because `const deltaAz=trueAz-_oldTrueAzDeg;` uses an unwrapped sum. The actual cascade normalizes it and the child stayed put. With BS 90°00′00.2″ and AR 30°, correct to az 90°. New `pt.InstReading=_toDDMMSS(ar?az-pt.BSAz:az);` wrote `360.0000`. Re-entry refused its own default (“Bad angle”). Main instead reverted to the old reading. Correct Shot now also replaces InstReading and RawAz in the fieldbook (0° → 90° verified in `_fieldbookRows`). Preserve the original observation separately if an audit trail is wanted.
  - **Next:** await Michael’s direction. I recommend fixing the unsafe correction paths and proving each fix with a failing case on this revision before another review. No release approval.

- **2026-12-22, Claude, v4.8.36, second commit** on `fix/v4.8.36-field-math`. Michael said "Fix everything and push it" about the four findings below. Commit `04addc6d9fef8a7728c7e3c340b076934a582309` on top of `8c3e8be`: `index.html` +112/−101, `tests/cogo-tests.js` +100/−1, `tests/README.md` +1/−1. Verify with `git show --stat 04addc6` and `git show -U0 04addc6 -- index.html`. The notes commit after it changes only `HANDOFF.md`.
  - **Correct Shot dropped the vertical offset** (`_correctShot`). SD 100, VA 90°, 3 right / 2 up, nothing changed: Z went 102.000 → 100.000. It also measured to the offset point itself. New `_shotLine` works the sight back from the coordinates, the prompts are for that sight, and both offsets go back on. A value left as offered keeps full precision.
    ```diff
    -  const curAz=azimuth(S,pt), curDist=dist2D(S,pt);
    +  const line=_shotLine(S,pt), curAz=line.az, curDist=line.hd;
    -      const newE=S.Easting+d*Math.sin(r), newN=S.Northing+d*Math.cos(r);
    +      const {E:newE,N:newN}=_applyLatOffset(S.Easting+d*Math.sin(r),S.Northing+d*Math.cos(r),((az%360)+360)%360,line.lat);
    -              const newZ = S.Elevation + ihv - thv + (d/_csf())/Math.tan(za*Math.PI/180);
    +              const newZ = S.Elevation + ihv - thv + (d/_csf())/Math.tan(za*Math.PI/180) + vert;
    ```
  - **Two-Face Shot ignored offsets** (`_twoFaceParse`, `_twoFaceReduce`, `_showTwoFaceResult`). They are applied, shown and stored. Face 2 opens with the Face 1 offsets and TH, and the Face 2 form's offsets are the ones used.
  - **Stake to Line / Arc in 3D HD mode** added the full prism constant (100.100 where the stored shot has 100.050). `_stlMeasure` and `checkShot` now share `_askMeasHD`, which replaces two copies of the same prompts.
  - **Re-enter Raw Reading refused quadrant readings** (`_pointDetail`). It reads them in either bearing mode through `bearingInput`.
  - **Found while fixing these, and fixed:**
    - Re-entering a shot unchanged undid an azimuth set by Correct Shot, because the stored reading was not updated. Correct Shot now updates `InstReading` and `RawAz`.
    - Re-entering a shot unchanged swung it back after its chain had been rotated (141 ft in the test case). When the reading no longer gives the shot's azimuth, the tool now offers the azimuth it has now and says why. This also covers points corrected in older versions.
    - An unchanged re-entry could turn the chain by up to half a second, because the old azimuth came from `TrueAz`, which is rounded to the second.
    - Tapping HI on the shot form closed and reopened it blank, which lost the readings and turned a two-face shot into an ordinary one. `_changeIH` now redraws the form.
  - **Tests:** `node --check sw.js` passed. All 12 `tests/*-tests.js`: 1,418 passed, 0 failed (COGO 252). `tests/app-smoke.js` passed. The 4.8.36 group has 71 checks: 58 FAIL on v4.8.34 (`node tests/cogo-tests.js old.html`: 194 passed, 58 failed) and 13 are guards that pass on both. On `00c90fc`, 32 fail.
  - **Nothing changed, nothing moves:** 3,000 seeded traverses of four shots (azimuth, quadrant and angle right, SD/HD, 2D/3D, offsets, prism, PPM, CSF, local and State Plane size). Each shot was accepted unchanged in both tools, before and after a real azimuth correction that rotated the chain. Worst move 2.3e-10 ft, except the angle-right rounding under Known gaps. The same run on v4.8.34 moved points by up to 9 ft before the correction and 6,400 ft after it.
  - **Reference math:** the 4,000-shot comparison from the first commit was rerun with the same results, and all 4,000 stored shots are still bit-identical to v4.8.34.
  - **Real browser:** Chrome at 393×851 with touch. A two-face shot with offsets and an HI change partway stored E 10003, N 10100, Z 102.5 as expected. Correct Shot and Re-enter on a quadrant shot with offsets, through the real pop-ups with every default, moved it 5.7e-14 ft. No page errors. Not tested on an Android phone.

<details>
<summary>All 58 checks that fail on v4.8.34 and pass on v4.8.36</summary>

- re-enter with nothing changed: a 3 right / 2 up shot stays put
- … left / down, with prism, PPM and CSF
- … entered as HD
- … 2D shot with a lateral offset
- … angle-right shot
- azimuth 0° → 90°: the offset turns with the shot
- a point that already lost its offsets gets them back
- downstream shot does not move when nothing changed
- 0° → 90° with a chain: it turns 90° about the corrected point
- … shift only: it slides by the same amount
- HD at VA 0° is refused on the form, nothing stored
- … and in a two-face shot
- HD at VA 180° is refused on the form, nothing stored
- … and in a two-face shot
- ΔZ preview: HD 100 at 60° reads +57.735, typed and redrawn
- ΔZ preview = stored: HD with prism, PPM and vertical offset
- ΔZ preview = stored: SD with prism, PPM and vertical offset
- ΔZ preview = stored: HD, reverse face, CSF
- ΔZ preview: no number for an HD straight up
- ΔZ preview: a two-face form counts its vertical offset too
- Check Shot, HD 100 at 30° with a +0.100 prism: no error against its own shot
- … reverse face, PPM and CSF
- … straight up is refused
- Correct Shot with nothing changed stays put: 3 right / 2 up, level
- … and so does Re-enter Raw Reading after it
- Correct Shot with nothing changed stays put: left / down, prism, PPM, CSF
- … and so does Re-enter Raw Reading after it
- Correct Shot with nothing changed stays put: HD, reverse face
- … and so does Re-enter Raw Reading after it
- Correct Shot with nothing changed stays put: angle right
- … and so does Re-enter Raw Reading after it
- Correct Shot with nothing changed stays put: 2D
- … and so does Re-enter Raw Reading after it
- Correct Shot with nothing changed stays put: no offsets, 1 mile out
- … and so does Re-enter Raw Reading after it
- Correct Shot 0° → 90°: the offsets turn with the sight
- Correct Shot 100 → 200 ft: the offsets stay the same size
- re-entry does not undo an azimuth set by Correct Shot
- … angle right: the reading follows too (100° from the 180° backsight)
- a record left by the old Correct Shot does not get its offset twice
- an angle-right shot corrected by the old Correct Shot stays where it was put
- a chain is not turned by the rounding of a backsight azimuth
- a shot turned 90° with its chain stays put when re-entered unchanged
- … the prompt offers its azimuth now, and says so
- … a new azimuth is taken as typed
- quadrant reading re-entered unchanged, quadrant display
- … and corrected to 45°
- quadrant reading re-entered unchanged, azimuth display
- … and corrected to 45°
- two-face shot, 3 right / 2 up: stored where a single shot would be
- … 2D, 3 left
- two-face form: a new HI keeps the readings and the two-face shot
- … Face 2 opens with the Face 1 offsets and target height
- … stored with the new HI and the offsets
- Stake to Line, HD 100 at 30° with a +0.100 prism: 100.050, as stored
- az + distance resection: the same control twice is refused
- … and a second number on the same position
- Inverse: 0.0004 ft reads 0.000, so no azimuth or grade

</details>

- **2026-12-22, Claude:** Merged v4.8.34 (PR #2) into main by fast-forward, `ec7735c` → `f91b7d4`, with Michael's approval ("If you think we should merge to main, do it"). Nothing else was merged.
  - Before the merge: `f91b7d4` was the commit both AIs had reviewed, main was its ancestor, and `node --check sw.js`, all 12 `tests/*-tests.js` (1,347 passed, 0 failed) and `tests/app-smoke.js` passed. It loaded in Chrome at 393×851 with no page errors.
  - After the merge: GitHub Actions run 51222089471 on main succeeded, Cloudflare Pages reported success, PR #2 shows as merged, and app.chainlinksurvey.com serves v4.8.34 in its title and application name.
  - This notes commit changes only `HANDOFF.md`.
- **2026-12-22, Claude, v4.8.36** on `fix/v4.8.36-field-math`. Michael said "Fix all and push". Base `f91b7d4`, app and test commit `00c90fcf6b7a70b061b49253cde6c87e3473aaca`: `index.html` +73/−56, `tests/cogo-tests.js` +140/−1, `tests/README.md` +1/−1. Verify with `git show --stat 00c90fc` and `git show -U0 00c90fc -- index.html`. The notes commit after it changes only `HANDOFF.md`.
  - **Re-enter Raw Reading** (`_pointDetail`): the recorded lateral and vertical offsets go back on. `_processShot` and re-entry now share `_applyLatOffset`. A point that already lost its offsets gets them back when re-entered.
    ```diff
    -              const newE=occ.Easting  + hd*Math.sin(trueAz*Math.PI/180);
    -              const newN=occ.Northing + hd*Math.cos(trueAz*Math.PI/180);
    +              const {E:newE,N:newN}=_applyLatOffset(
    +                occ.Easting  + hd*Math.sin(trueAz*Math.PI/180),
    +                occ.Northing + hd*Math.cos(trueAz*Math.PI/180), trueAz, parseFloat(p.LatOffset)||0);
    -                newZ=(occ.Elevation||0)+d3.ih+dZ-d3.th;
    +                newZ=(occ.Elevation||0)+d3.ih+dZ-d3.th+(parseFloat(p.VertOffset)||0);
    ```
  - **One slope reduction** (`_formSD`) replaces the copies in `_processShot` and `_twoFaceParse`. It returns null for an HD when |sin VA| ≤ 0.0001, which is where the old code used the HD as the slope distance. `_shotFormCheck`, `_processShot` and `_twoFaceParse` refuse that. A slope distance straight up or down still stores.
  - **ΔZ preview** (`_formDZ`): both preview expressions use `_formSD` plus HI, TH and the vertical offset. A two-face form left the offset out in this commit; the second commit stores and shows it.
  - **Check Shot**: in 3D HD mode with a prism constant set, it asks for the VA (default 90°) and uses `_formSD`. With no prism constant, or in 2D, the prompts are unchanged. Asking for the VA was Claude's choice; Michael can change it.
  - **`_resection2pt`** refuses the same point twice, and two points within 0.01 job units of each other.
  - **`cogoInverse`** shows "—" for azimuth and grade under 0.0005, where the distance reads 0.000.
  - Five help topics updated to match.
  - **Tests:** `node --check sw.js` passed. All 12 `tests/*-tests.js`: 1,382 passed, 0 failed (COGO 216, was 181). `tests/app-smoke.js` passed. Of the 35 new checks, 25 FAIL on v4.8.34 (`node tests/cogo-tests.js old.html`: 191 passed, 25 failed) and 10 are guards that pass on both.
  - **Independent math:** 4,000 seeded shots (SD/HD, both faces, prism, PPM, CSF, offsets, local and State Plane size) against a separate Python Decimal reference at 60 digits. Worst error: position 8.5e-10 ft, elevation 5.9e-12 ft, preview 9.1e-12 ft, re-entry 8.5e-10 ft. On v4.8.34 the same re-entries moved points by up to 14.9 ft. Check Shot agrees to its 0.001 display; v4.8.34 was off by up to 0.095 ft.
  - **No change to ordinary shots:** all 4,000 stored shots and two-face slope distances are bit-identical to v4.8.34.
  - **Real browser:** Chrome at 393×851 with touch, using the real form. HD 100, VA 60°, prism −0.098, vertical offset 2: preview +59.686, stored +59.686. Re-entry through the real buttons left the point unchanged. No page errors. Not tested on an Android phone.
  - **GPT side, please review** both commits together: the 0.0001 and 0.01 limits, the Check Shot and Stake to Line prompts, `_shotLine`, how `_pointDetail` decides that a shot was turned (more than 1.01"), and the 4.8.36 group in `tests/cogo-tests.js`. Do not merge.

<details>
<summary>The 25 checks that fail on v4.8.34 and pass on v4.8.36</summary>

- re-enter with nothing changed: a 3 right / 2 up shot stays put
- … left / down, with prism, PPM and CSF
- … entered as HD
- … 2D shot with a lateral offset
- … angle-right shot
- azimuth 0° → 90°: the offset turns with the shot
- a point that already lost its offsets gets them back
- downstream shot does not move when nothing changed
- 0° → 90° with a chain: it turns 90° about the corrected point
- … shift only: it slides by the same amount
- HD at VA 0° is refused on the form, nothing stored
- … and in a two-face shot
- HD at VA 180° is refused on the form, nothing stored
- … and in a two-face shot
- ΔZ preview: HD 100 at 60° reads +57.735, typed and redrawn
- ΔZ preview = stored: HD with prism, PPM and vertical offset
- ΔZ preview = stored: SD with prism, PPM and vertical offset
- ΔZ preview = stored: HD, reverse face, CSF
- ΔZ preview: no number for an HD straight up
- Check Shot, HD 100 at 30° with a +0.100 prism: no error against its own shot
- … reverse face, PPM and CSF
- … straight up is refused
- az + distance resection: the same control twice is refused
- … and a second number on the same position
- Inverse: 0.0004 ft reads 0.000, so no azimuth or grade

</details>

- **2026-12-17, ChatGPT, follow-up bug search** on `fix/v4.8.35-field-reliability`. Verified the previous notes commit `64d06a6403224713ff2c9ce5d9e6f6b62b184cc9` (`HANDOFF.md` +407/−7) and app commit `ba91549714ff09ca2451fa5e0fd89761699b9dc7` against the local diffs. GitHub Actions push run 50204206845 succeeded. Local results below remain 1,368 passed, 0 failed, all 21 new checks failing on `f91b7d4`. This entry changes only `HANDOFF.md` +6/−1. Verify its hash with `git log -1 -- HANDOFF.md`.
  - Separate local reproduction in the compatibility sandbox. In a fresh job at E/N 10000, Z 100, store point 2 at azimuth 0°, SD 100 ft, zenith 90°, HI and TH 5 ft, lateral +3 ft and vertical +2 ft. Open Point Details → Re-enter Raw Reading and accept every default. Read the persisted point before and after. Both versions tested (`f91b7d4`, `ba91549`) fail 1/1 preservation check each. E/N/Z changes from 10003/10100/102 to 10000/10100/100 while LatOffset and VertOffset still read 3 and 2. No app or harness changes in this follow-up. Await Michael’s decision.

- **2026-12-17, ChatGPT, v4.8.35** on `fix/v4.8.35-field-reliability`. Base `f91b7d4e7f2e49831fb9fdf62697f9cd8a5aed1f`, app commit `ba91549714ff09ca2451fa5e0fd89761699b9dc7`. Verify with `git show --stat ba91549` and `git show -U0 ba91549 -- index.html`. Changes are `index.html` +193/−100, `tests/cogo-tests.js` +110/−1, `tests/README.md` +1/−1. This follow-up changes only `HANDOFF.md` +407/−7. Its own hash is available with `git log -1 -- HANDOFF.md`.
  - The main folder CSV keeps its existing filename. Archive the previous CSV in one of three recovery slots before replacement, reusing the oldest by modification time. Manual folder export uses the same queue and naming. Identical saves skip rotation. Folder permissions and write failures still matter.
  - Stale jobs save a separate recovery job before reload. A full store leaves edits in RAM and blocks switching. New shots can merge when the controls and units agree. Point renumbering follows station, backsight and line references. The separate job retains other edits. This detects conflicts and does not make multiple localStorage writes atomic. Prefer one writer per job.
  - Generated points have equal arc spacing bounded by the requested interval. Minimum two spans for an open curve and three for a full circle. Above 10,000 points the app asks for a larger interval to avoid phone lockups. Rings close with a tagged edge. Area fits the circle through separate vertices relative to a local origin.
  - Local Node v24.24.0 run using GitHub files verified by blob hash. `node --check sw.js` passed. All 12 `tests/*-tests.js` passed with 1,368 checks and 0 failures. Angle right 91, basemap 39, ChainLink 386, COGO 202, compatibility 224, deed diagnostics 187, field 32, job move 38, keypad 39, KML 66, lat/lon 38 and UI 26. `node tests/app-smoke.js` passed. `git diff --check` passed.
  - `node tests/cogo-tests.js ../old.html` using the exact `f91b7d4` app gave 181 passes and 21 failures. All 21 new checks pass on `ba91549`. The old switch test now provides the file handle’s getFile method. Folder tests use simulated handles and conflict tests include separate app VMs sharing storage. Chromium executable unavailable here. No Android or real filesystem picker test.
  - Independent local audit on both versions used seeded observations (4835), forward controls from known stations at local and grid scales and elevation angles from horizontal as reference. 3,000/3,000 valid resection trials per version passed within 1e-7 ft, largest station error 4.07e-12 ft. 4,000/4,000 valid shot reductions per version passed within 1e-7 ft across SD/HD, both faces, HI/TH, vertical offsets, prism, PPM and grid scales. Largest Z error 4.33e-12 ft or less. The four separate edge cases under Waiting on Michael still need attention. The preview check evaluated source expressions, without a rendered phone form.
  - Claude should verify the commit diff, rerun the suite and old/new tests, and review cross-window timing, recovery quota failures and area behavior. No release authorized.

<details>
<summary>All 21 checks that fail on v4.8.34 and pass on v4.8.35</summary>

- reopen both versions after saveData()
- reopen both versions after _jobReloadFromStorage("other")
- reopen both versions after _jobCommitActive()
- failed recovery keeps edits in RAM and blocks switching on cl_job_
- failed recovery keeps edits in RAM and blocks switching on cl_jobs
- a moved control keeps local shots separate
- renumbered shot stays linked to its occupation and backsight
- a deleted job stays deleted while local edits survive separately
- cw quarter arc stays under 7 and preserves the high next number
- cw closes with eight unique vertices and a tagged last edge
- cw full ring integrates as a circle on grid coordinates
- ccw quarter arc stays under 7 and preserves the high next number
- ccw closes with eight unique vertices and a tagged last edge
- ccw full ring integrates as a circle on grid coordinates
- 0 and 360 close with at least three vertices
- too many points rejected before storage
- three earlier versions rotate, unchanged save leaves them intact
- failed archive preserves primary and next save succeeds
- older CSV reopens as a separate job through the real importer
- two open apps preserve competing edits to the same existing point
- job data changed before the revision stamp is protected

</details>

<details>
<summary>Exact before and after lines for index.html at ba91549</summary>

```diff
diff --git a/index.html b/index.html
index 216dc66..c0c426f 100644
--- a/index.html
+++ b/index.html
@@ -9 +9 @@
-<meta name="application-name" content="ChainLink-v4.8.34">
+<meta name="application-name" content="ChainLink-v4.8.35">
@@ -15 +15 @@
-<title>ChainLink Survey v4.8.34</title>
+<title>ChainLink Survey v4.8.35</title>
@@ -1459 +1459 @@ html.light-mode .job-all-row{background:rgba(0,0,0,.03)}
-const APP_VERSION = "4.8.34";
+const APP_VERSION = "4.8.35";
@@ -1785 +1785 @@ function _undoPersistNow(){
-  if(_deedAdjust||_jobAdjust) return Promise.resolve();   // adjust mode has its own Cancel; saved again when it ends
+  if(_jobStale()||_deedAdjust||_jobAdjust) return Promise.resolve();   // adjust mode has its own Cancel; saved again when it ends
@@ -1962,0 +1963,2 @@ let _jobRevSeen=null, _jobRevN=0;
+let _jobBaseline=null, _jobDiskSeen=null;
+function _jobImage(blob){ return JSON.stringify({...blob,updatedAt:0}); }
@@ -1968 +1970,13 @@ function _jobStale(){
-  return cur!=null && cur!==_jobRevSeen;
+  return cur!==_jobRevSeen||(_jobDiskSeen!==null&&_lsGet(_jobBlobKey(_activeJobId))!==_jobDiskSeen);
+}
+// Save a complete copy before loading somebody else's revision. This must
+// never change the active job, its revision or its undo history.
+function _jobKeepConflict(local){
+  const id=_jobNewId(), key=_jobBlobKey(id);
+  const backup={...local,id,name:local.name+" (recovery "+id.slice(-6)+")"};
+  if(!_lsSet(key,JSON.stringify(backup))) return null;
+  if(!_jobIndexSet([_jobSummaryFrom(backup),..._jobIndex()])){
+    _lsRemove(key);
+    return null;
+  }
+  return backup;
@@ -1971,5 +1985,26 @@ function _jobReloadFromStorage(why){
-  let blob=null;
-  try{ blob=JSON.parse(localStorage.getItem(_jobBlobKey(_activeJobId))||"null"); }catch(e){}
-  if(!blob) return false;
-  // 4.8.30: points this copy added since it last loaded or saved are kept — a new shot was the
-  // change most often lost. Their lines come too; a number the other copy used is renumbered.
+  if(!_jobStale()) return true;
+  // A form can still reference the old station. Resolve it on save.
+  if(why==="other"&&_modalStack.length) return false;
+  const blob=_jobReadBlob(_activeJobId), local=_jobCapture();
+  let recovery=null;
+  if(_jobImage(local)!==_jobBaseline){
+    recovery=_jobKeepConflict(local);
+    if(!recovery){
+      alert("Another copy changed this job. There is no room for a recovery job. Your edits are still on screen. Export CSV now before switching or closing.");
+      return false;
+    }
+  }
+  clearTimeout(_autoSaveTimer); _autoSaveTimer=null;
+  if(!blob){
+    if(!recovery){
+      _notify("This job was removed in another window. Open a saved job or export this copy.");
+      return true;
+    }
+    _jobApply(recovery);
+    _lsSet("cl_activeJob",recovery.id);
+    updateStatus(); plotPoints();
+    _notify("The original job was removed. Your edits are in "+recovery.name+".");
+    return true;
+  }
+  // Keep the earlier automatic merge for new shots only when the
+  // underlying controls and units still agree. Other changes stay separate.
@@ -1977,4 +2012,15 @@ function _jobReloadFromStorage(why){
-  if(why==="save"&&_jobPtsSeen){
-    mine=points.filter(p=>!_jobPtsSeen.has(p.Point)).map(p=>JSON.parse(JSON.stringify(p)));
-    const nums=new Set(mine.map(p=>p.Point));
-    myConns=plotConnections.filter(c=>c&&!c.type&&(nums.has(c.from)||nums.has(c.to))).map(c=>JSON.parse(JSON.stringify(c)));
+  if(recovery&&_jobPtsSeen&&local.units===blob.units&&local.footKind===blob.footKind&&
+      local.surveyMode===blob.surveyMode&&JSON.stringify(local.geoAnchor)===JSON.stringify(blob.geoAnchor)&&
+      local.combinedScaleFactor===blob.combinedScaleFactor){
+    const remote=new Map(blob.points.map(p=>[p.Point,p]));
+    const same=p=>{
+      const q=remote.get(p.Point);
+      return q&&p.Easting===q.Easting&&p.Northing===q.Northing&&p.Elevation===q.Elevation;
+    };
+    const existing=local.points.filter(p=>_jobPtsSeen.has(p.Point));
+    if(existing.length===_jobPtsSeen.size&&existing.every(same)){
+      const additions=local.points.filter(p=>!_jobPtsSeen.has(p.Point));
+      if(additions.every(p=>p.Type==="Shot")) mine=additions;
+      const nums=new Set(mine.map(p=>p.Point));
+      myConns=local.plotConnections.filter(c=>c&&!c.type&&(nums.has(c.from)||nums.has(c.to)));
+    }
@@ -1986 +2032 @@ function _jobReloadFromStorage(why){
-    let next=points.reduce((m,p)=>p.Point>m?p.Point:m,0)+1;
+    let next=mine.concat(points).reduce((m,p)=>p.Point>m?p.Point:m,0)+1;
@@ -1991,0 +2038 @@ function _jobReloadFromStorage(why){
+    mine.forEach(p=>{ for(const k of ["From","BSPt","bsPt"]) if(map[p[k]]!=null) p[k]=map[p[k]]; });
@@ -1995 +2042,5 @@ function _jobReloadFromStorage(why){
-    saveData();   // this copy is current now, so the merged job saves
+    if(saveData()===false){
+      _notify("Check the recovery job "+recovery.name+" before continuing. The combined job could not be saved.");
+      return false;
+    }
+    if(why==="switch") _autoSaveFlush();
@@ -1998,3 +2049,3 @@ function _jobReloadFromStorage(why){
-  try{ _notify(why==="save"
-    ? "This job was changed in another open copy of ChainLink, so that version is loaded here."+(kept.length?" Your new point"+(kept.length>1?"s were":" was")+" kept: "+kept.join(", ")+".":"")+" Any other change made in this window since then was NOT saved — redo it, and close the other copy."
-    : "This job was just changed in another open copy of ChainLink — the latest version is loaded here."); }catch(e){}
+  const merged=kept.length?" Your new points are here too: "+kept.join(", ")+".":"";
+  _notify("Loaded the other window's changes."+merged+(recovery?
+    " Your complete local version is in Job Manager as "+recovery.name+". Compare the jobs before continuing.":""));
@@ -2004 +2055 @@ window.addEventListener("storage",e=>{
-  try{ if(_activeJobId&&_jobRamLive&&e.key===_jobRevKey(_activeJobId)&&e.newValue&&e.newValue!==_jobRevSeen) _jobReloadFromStorage("other"); }catch(x){}
+  try{ if(e.key===_jobRevKey(_activeJobId)&&_jobStale()) _jobReloadFromStorage("other"); }catch(x){}
@@ -2047,0 +2099 @@ function _jobWriteBlob(blob){
+  let data;
@@ -2049 +2101,2 @@ function _jobWriteBlob(blob){
-    localStorage.setItem(_jobBlobKey(blob.id), JSON.stringify(blob));
+    data=JSON.stringify(blob);
+    localStorage.setItem(_jobBlobKey(blob.id),data);
@@ -2060,0 +2114 @@ function _jobWriteBlob(blob){
+  _jobDiskSeen=data;
@@ -2062,0 +2117 @@ function _jobWriteBlob(blob){
+  _jobBaseline=_jobImage(blob);
@@ -2104,0 +2160 @@ function _jobApply(blob){
+  _jobDiskSeen=JSON.stringify(blob);
@@ -2159,0 +2216 @@ function _jobApply(blob){
+  _jobBaseline=_jobImage(_jobCapture());
@@ -2197,2 +2254 @@ function _jobCommitActive(){
-  if(_jobStale()) return true;   // 4.8.25: another copy saved a newer version — don't write over it
-  _autoSaveFlush();              // 4.8.25: the folder copy gets this job's last change before a switch
+  if(_jobStale()) return _jobReloadFromStorage("switch");
@@ -2200,2 +2256,6 @@ function _jobCommitActive(){
-  blob.id=_activeJobId;
-  return _jobWriteBlob(blob);
+  if(_jobImage(blob)!==_jobBaseline){
+    if(!_jobWriteBlob(blob)) return false;
+    _autoSaveToFile();
+  }
+  _autoSaveFlush();
+  return true;
@@ -2263 +2323 @@ function _jobOpen(id){
-  if(_jobRamLive && _activeJobId && _activeJobId!==id){ _jobCommitActive(); _undoPersistNow(); }
+  if(_jobRamLive && _activeJobId && _activeJobId!==id){ if(!_jobCommitActive()) return; _undoPersistNow(); }
@@ -2412 +2472 @@ function _showJobScreen(){
-  if(_jobRamLive && _activeJobId) _jobCommitActive();
+  if(_jobRamLive && _activeJobId && !_jobCommitActive()){ _hideJobScreen(); return; }
@@ -2430 +2490 @@ function jobNew(){
-      _stageNewJob(); // commits the previous job first; Cancel restores it
+      if(_stageNewJob()===false) return; // keep unsaved edits on screen
@@ -2562 +2622 @@ function saveData() {
-  if(_jobStale()){ _jobReloadFromStorage("save"); return; }
+  if(_jobStale()){ _jobReloadFromStorage("save"); return false; }
@@ -2568 +2628 @@ function saveData() {
-    return;
+    return false;
@@ -2609,19 +2669,26 @@ function _autoSaveFlush(){
-async function _autoSaveWrite(){
-    _autoSaveTimer=null;
-    if(!_dirHandle) return;
-    try{
-      // built before the first await, so it is THIS job's data even if a switch follows
-      const csv = _buildCSV();
-      const fname = _csvCopyName();
-      const fh = await _dirHandle.getFileHandle(fname,{create:true});
-      const w  = await fh.createWritable();
-      await w.write(csv); await w.close();
-      // Flash a subtle indicator
-      const ind = document.getElementById("autoSaveInd");
-      if(ind){ ind.textContent="✓ saved"; ind.style.opacity="1";
-               setTimeout(()=>ind.style.opacity="0",1500); }
-    } catch(e){
-      // 4.8.4: say so — a failed write used to be silent
-      const nm=(_dirHandle&&_dirHandle.name)||"the save folder";
-      if(e&&e.name==="NotAllowedError"){ _dirSaved=_dirHandle||_dirSaved; _dirHandle=null; }
-      _folderBanner("Couldn't write the CSV copy to \u201c"+nm+"\u201d — tap Resume");
+// Keep the last three different CSVs. Archive the old file before replacing
+// it, including on the first save after upgrading. No cursor in phone storage.
+let _csvQueue=Promise.resolve();
+async function _csvWriteFile(handle,data){
+  const w=await handle.createWritable();
+  try{ await w.write(data); await w.close(); }
+  catch(e){ try{ await w.abort(); }catch(_){} throw e; }
+}
+function _csvWriteCopy(dir,name,csv,id,rev){
+  const write=async()=>{
+    const stale=()=>id&&(_lsGet(_jobRevKey(id))!==rev||(id===_activeJobId&&_jobStale()));
+    if(stale()) throw new Error("Job changed before folder save");
+    const file=await dir.getFileHandle(name,{create:true});
+    const old=await file.getFile();
+    if(old.size){
+      const previous=await old.text();
+      if(previous===csv) return;
+      const stem=name.slice(0,-4)+".recovery-"+(id||"local")+"-";
+      let slot,oldest=Infinity;
+      for(let i=1;i<=3;i++){
+        const h=await dir.getFileHandle(stem+i+".csv",{create:true});
+        const f=await h.getFile();
+        if(!f.size){slot=h;break;}
+        if(f.lastModified<oldest){oldest=f.lastModified;slot=h;}
+      }
+      await _csvWriteFile(slot,previous);
@@ -2628,0 +2696,24 @@ async function _autoSaveWrite(){
+    if(stale()) throw new Error("Job changed during folder save");
+    await _csvWriteFile(file,csv);
+  };
+  // One queue per window, plus a shared lock across tabs where supported.
+  const run=()=>navigator.locks?.request?navigator.locks.request("chainlink-csv",write):write();
+  const task=_csvQueue.then(run);
+  _csvQueue=task.catch(()=>{});
+  return task;
+}
+async function _autoSaveWrite(){
+  _autoSaveTimer=null;
+  const dir=_dirHandle, id=_activeJobId, rev=_jobRevSeen;
+  if(!dir||_jobStale()||!_jobRamLive||_jobPendingNew) return;
+  try{
+    // Capture the folder, name, data and revision together before any await.
+    await _csvWriteCopy(dir,_csvCopyName(),_buildCSV(),id,rev);
+    const ind=document.getElementById("autoSaveInd");
+    if(ind){ ind.textContent="✓ saved"; ind.style.opacity="1";
+             setTimeout(()=>ind.style.opacity="0",1500); }
+  }catch(e){
+    if(_dirHandle!==dir||(id===_activeJobId&&rev!==_jobRevSeen)) return;
+    if(e&&e.name==="NotAllowedError"){ _dirSaved=dir; _dirHandle=null; }
+    _folderBanner("Couldn't write the CSV copy to “"+dir.name+"” — tap Resume");
+  }
@@ -2630 +2720,0 @@ async function _autoSaveWrite(){
-
@@ -4496,0 +4587,2 @@ async function saveToFile(){
+  const id=_activeJobId, rev=_jobRevSeen, fname=_csvCopyName();
+  const count=points.length, lines=plotConnections.length, unit=units;
@@ -4502,4 +4594 @@ async function saveToFile(){
-        const fname=jobName.replace(/[^a-zA-Z0-9_-]/g,"_")+".csv";
-        const fh=await dir.getFileHandle(fname,{create:true});
-        const w=await fh.createWritable();
-        await w.write(csv); await w.close();
+        await _csvWriteCopy(dir,fname,csv,id,rev);
@@ -4508,3 +4597,3 @@ async function saveToFile(){
-          {lbl:"Points:",  val:String(points.length)},
-          {lbl:"Lines:",   val:String(plotConnections.length)},
-          {lbl:"Units:",   val:units},
+          {lbl:"Points:",  val:String(count)},
+          {lbl:"Lines:",   val:String(lines)},
+          {lbl:"Units:",   val:unit},
@@ -4522 +4610,0 @@ async function saveToFile(){
-    const fname=jobName.replace(/[^a-zA-Z0-9_-]/g,"_")+".csv";
@@ -4738 +4826,2 @@ function _doParseCSV(text,fname,colMap,embeddedMeta){
-      _jobCommitActive(); _undoPersistNow();
+      if(!_jobCommitActive()){ _jobFileAsNew=false; return; }
+      _undoPersistNow();
@@ -6333 +6422 @@ function _processShot(fields, is3D, ih, occ){
-  saveData();
+  if(saveData()===false) return; // no success/occupy action for a superseded shot
@@ -6514 +6603,2 @@ function _showTwoFaceResult(avgAz,avgSD,avgVA,hd,collimErr,indexErr,E,N,Z,occ,is
-      saveData(); updateStatus(); plotPoints();
+      if(saveData()===false) return;
+      updateStatus(); plotPoints();
@@ -9007,3 +9097,8 @@ function _computePolyArea(poly,explicitCurves){
-      const a=runPts[0], b=runPts[Math.floor(runPts.length/2)], c=runPts[runPts.length-1];
-      const ax=a.Easting,ay=a.Northing,bx=b.Easting,by=b.Northing,cx=c.Easting,cy=c.Northing;
-      const D=2*(ax*(by-cy)+bx*(cy-ay)+cx*(ay-by));
+      // The last vertex of a closed ring repeats the first. Select distinct
+      // thirds and solve relative to a to avoid cancellation at grid scale.
+      const ring=runIdx.length===n&&n>=3;
+      const a=runPts[0], b=runPts[ring?Math.floor(n/3):Math.floor(runPts.length/2)];
+      const c=runPts[ring?Math.floor(2*n/3):runPts.length-1];
+      const bx=b.Easting-a.Easting,by=b.Northing-a.Northing;
+      const cx=c.Easting-a.Easting,cy=c.Northing-a.Northing;
+      const D=2*(bx*cy-by*cx);
@@ -9011,3 +9106,3 @@ function _computePolyArea(poly,explicitCurves){
-        const ux=((ax*ax+ay*ay)*(by-cy)+(bx*bx+by*by)*(cy-ay)+(cx*cx+cy*cy)*(ay-by))/D;
-        const uy=((ax*ax+ay*ay)*(cx-bx)+(bx*bx+by*by)*(ax-cx)+(cx*cx+cy*cy)*(bx-ax))/D;
-        const R=Math.hypot(ax-ux,ay-uy);
+        const ux=a.Easting+((bx*bx+by*by)*cy-(cx*cx+cy*cy)*by)/D;
+        const uy=a.Northing+((cx*cx+cy*cy)*bx-(bx*bx+by*by)*cx)/D;
+        const R=Math.hypot(a.Easting-ux,a.Northing-uy);
@@ -10634,21 +10729,13 @@ function _generateArcPoints(center,R,startBrg,endBrg,dir,interval){
-  // Convert bearings to standard math angles (CCW from east)
-  // Bearing is CW from north: mathAngle = 90 - bearing
-  const brgToRad = b => (90-b)*Math.PI/180;
-  let startRad = brgToRad(startBrg);
-  let endRad   = brgToRad(endBrg);
-
-  // Arc sweep
-  let sweep;
-  if(dir==="cw"){
-    // CW in bearing = decreasing math angle
-    sweep = startRad - endRad;
-    if(sweep<=0) sweep += 2*Math.PI;
-    sweep = -sweep; // negative = CW in math space
-  } else {
-    sweep = endRad - startRad;
-    if(sweep<=0) sweep += 2*Math.PI;
-  }
-
-  const arcLen = Math.abs(sweep)*R;
-  const nIntervals = Math.max(1,Math.round(arcLen/interval));
-  const dRad = sweep/nIntervals;
+  const startRad=(90-startBrg)*Math.PI/180;
+  const diff=(dir==="cw"?endBrg-startBrg:startBrg-endBrg)%360;
+  const turn=diff<0?diff+360:diff;
+  const full=turn===0;
+  const sweep=(dir==="cw"?-1:1)*(turn||360)*Math.PI/180;
+  const arcLen=Math.abs(sweep)*R;
+  if(!Number.isFinite(arcLen)||arcLen<=0||!Number.isFinite(interval)||interval<=0)
+    return alert("Check radius, bearings and interval.");
+  // Two spans define an open curve for Area. A ring needs three distinct points.
+  const nIntervals=Math.max(full?3:2,Math.ceil(arcLen/interval));
+  const count=full?nIntervals:nIntervals+1;
+  if(count>10000) return alert("More than 10,000 points. Increase the interval.");
+  const dRad=sweep/nIntervals;
@@ -10660 +10747 @@ function _generateArcPoints(center,R,startBrg,endBrg,dir,interval){
-  calculatorInput(`Generate ${nIntervals+1} points (incl. endpoints). Start at Point #:`,
+  calculatorInput(`Generate ${count} points (${full?"closed circle":"incl. endpoints"}, spacing ${(arcLen/nIntervals).toFixed(3)} ${units}). Start at Point #:`,
@@ -10663 +10750,3 @@ function _generateArcPoints(center,R,startBrg,endBrg,dir,interval){
-    let nextPt=parseInt(startPtStr); if(isNaN(nextPt))return;
+    let nextPt=Number(startPtStr);
+    if(!Number.isSafeInteger(nextPt)||nextPt<1||!Number.isSafeInteger(nextPt+points.length+count))
+      return alert("Choose a valid starting point number.");
@@ -10666,2 +10755,2 @@ function _generateArcPoints(center,R,startBrg,endBrg,dir,interval){
-      const newPts=[];
-      for(let i=0;i<=nIntervals;i++){
+      const newPts=[],used=new Set(points.map(p=>p.Point));
+      for(let i=0;i<count;i++){
@@ -10672 +10761 @@ function _generateArcPoints(center,R,startBrg,endBrg,dir,interval){
-        while(_ptExists(nextPt))nextPt++;
+        while(used.has(nextPt))nextPt++;
@@ -10682,3 +10771,3 @@ function _generateArcPoints(center,R,startBrg,endBrg,dir,interval){
-      pointCounter=nextPt;
-      // Connect them with dashed arc line
-      for(let i=0;i<newPts.length-1;i++){
+      pointCounter=Math.max(pointCounter,nextPt);
+      // Close a full ring by reference, without storing another start point.
+      for(let i=0;i<nIntervals;i++){
@@ -10686 +10775 @@ function _generateArcPoints(center,R,startBrg,endBrg,dir,interval){
-        plotConnections.push({from:newPts[i].Point,to:newPts[i+1].Point,style:"dashed",gen:"arcpts"});
+        plotConnections.push({from:newPts[i].Point,to:newPts[(i+1)%count].Point,style:"dashed",gen:"arcpts"});
@@ -10688 +10777 @@ function _generateArcPoints(center,R,startBrg,endBrg,dir,interval){
-      saveData();
+      if(saveData()===false) return;
@@ -10689,0 +10779 @@ function _generateArcPoints(center,R,startBrg,endBrg,dir,interval){
+        {lbl:"Arc spacing:",val:(arcLen/nIntervals).toFixed(3)+" "+units},
@@ -17378 +17468,2 @@ function _stageNewJob(){
-  _jobCommitActive(); _undoPersistNow();
+  if(!_jobCommitActive()) return false;
+  _undoPersistNow();
@@ -19601,0 +19693 @@ const HELP_TOPICS = [
+<p>If another window saves first, look for a <strong>recovery</strong> job in Job Manager. It holds your local edits separately. Check both jobs and the point numbers before continuing. Use one window per job.</p>
@@ -19631,0 +19724 @@ const HELP_TOPICS = [
+<p>With folder access, the regular CSV holds the latest copy. Up to three earlier versions have <strong>.recovery-</strong> in their names. Sort by date modified to find the newest. To restore one separately, use <strong>Job Manager → Load Job from File</strong> and select that CSV. Check the restored points before continuing.</p>
@@ -19938 +20031 @@ const HELP_TOPICS = [
-<li><strong>Center + Radius — Generate Points</strong> — evenly spaced points along the arc at a specified interval</li>
+<li><strong>Center + Radius — Generate Points</strong> — equal spacing at or below the requested interval. A full circle closes back to its first point. Open arcs have at least two spans and circles have at least three. The limit is 10,000 points per operation.</li>
```

</details>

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
