# ChainLink Survey tests

Run from the repository root with Node (no packages needed). Each takes the
path to `index.html` as an optional argument and defaults to `./index.html`.

    node tests/chainlink-tests.js      # deed-parser regression suite, ~2 min; since 4.8.29 every battery passes — any failure is a regression
    node tests/deed-diag-tests.js      # turned angles, blunder detection, 65 deed phrasings, 19 real published descriptions, gap bridging and closure solving
    node tests/angleright-tests.js     # backsight / angle-right shots
    node tests/ui-tests.js             # point dock, connect flow, polyline labels
    node tests/keypad-tests.js         # surveyor keypad
    node tests/latlon-tests.js         # lat/lon paste parsing
    node tests/basemap-tests.js        # basemaps, zoom cap, Wayback releases
    node tests/kml-tests.js            # KML import and shifting one import
    node tests/jobmove-tests.js        # move / shift job
    node tests/app-smoke.js            # whole-app load test
    node tests/compat-tests.js         # every saved field survives save/reopen and the CSV copy; jobs and CSVs from older versions load whole; anchors survive and copied ones are caught
    node tests/field-tests.js          # new-job start on the imagery (4.8.47); field-session findings (4.8.19): stakeout in angle-right mode, Bowditch holds the start, stacked-point chooser, FIT centring, deed undo step, far-import warning, 3D check shot, two-face description, GeoJSON lon/lat
    node tests/cogo-tests.js           # 4.8.22–4.8.46 findings: the one correction screen (a corrected shot equals the shot taken right), curve areas by the points typed, damaged job list, slow save folder, first-save retries, concurrent Undo and CSV writes, generated arcs across the closing edge, two open windows, full storage, folder copy, arc layout, sideways station edits, old turns plus station changes, old scales and scaled HD/SD conflicts, jobs rotated by older versions, unreadable VA, corrections after cross-track moves and Bowditch, measured HD/SD choices, old and explicit scales, missing readings, vertical offsets, rotation precision, Cancel at full undo capacity, readings against coordinates after a station is corrected, HD and SD that disagree, inverted rod, shots from a CSV copy, records and backsights that turn and scale with the job, consistent HD/SD/VA edits, original station and scale, job rotations, fractional readings, two-face heights, failed and overlapping offline downloads, offsets kept by Re-enter Raw Reading, Correct Shot and Two-Face Shot, corrections that change nothing move nothing, shots turned with their chain, quadrant readings on re-entry, HD with a vertical sight, ΔZ preview against the stored shot, Check Shot and Stake to Line prism constant, repeated resection control, near-zero Inverse, two-point deed fit preview, record scope and stale-job guard, international-foot GPS/grid conversions, polyline offset across a repeated vertex, prism constant in HD mode, one shot-correction cascade, open traverse to a known point, DXF circles, lat/lon paste, stale-copy new points, deed wording (written bearings, compass points, miles, word fractions, decimal commas, radial entries, chord forms), deed fractions and plat curve shorthand, station rounding, NGS card escaping, XML exports, CSV records with line breaks and inch marks, area labels keep curves through transforms, text from job files shown as text, two open copies, folder-copy names and flush, KML batches, NGS marks per job, CSV header columns, DXF major/mirrored arcs, map delete undo, unit-conversion undo of the anchor, Correct Shot CSF, deflection angle, closed polyline offset, Edit Coords zero, cancelled-save undo, dashed boundaries in COGO Area, spiral samples on unit change, CSF kept off elevations, zenith angle kept in DDD.MMSS on re-entry, NaN intersection points, prorate excess labels

All of them must pass before a new `index.html` ships.

## Compatibility fixtures

`tests/compat/fixtures/<version>.json` hold the phone storage, the CSV copy and the
job record that each listed older version (4.4.21 through 4.8.14) wrote for the same
job (`tests/compat/scenario.js`), produced by running that version's own code from
this repo's history. `BAC-4.8.13.csv` and `HIJAK-4.8.15.csv` are real CSV copies from the field. Fixtures with a suffix are other
situations the same versions produced: `-local` (a job on assumed 10000/10000
coordinates, anchored), `-copied-anchor` (a State Plane job that picked up another job's
anchor when loaded from CSV), `-copied-local` (two local jobs sharing one anchor);
their scenarios are in `tests/compat/scenarios-extra.js`.

To add the version you are about to replace, add it to `VERSIONS` in
`tests/compat/make-fixtures.js` and run `node tests/compat/make-fixtures.js` from the
repository root (needs git history). Existing fixtures are never rewritten unless
`--force` is given.

CI: `.github/workflows/tests.yml` runs every harness above on each push and pull request. Each harness exits non-zero on a failure (chainlink-tests.js since 4.8.30).
