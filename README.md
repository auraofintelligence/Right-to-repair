# Right to Repair

**[Open the workshop on GitHub Pages](https://auraofintelligence.github.io/Right-to-repair/)**

[Floor plans](https://auraofintelligence.github.io/Right-to-repair/#plans) · [Equipment](https://auraofintelligence.github.io/Right-to-repair/#tools) · [Training](https://auraofintelligence.github.io/Right-to-repair/#training) · [Economics](https://auraofintelligence.github.io/Right-to-repair/#cost)

[Start the ten-stage pilot](https://auraofintelligence.github.io/Right-to-repair/#expansion/0) · [Explore the island map](https://auraofintelligence.github.io/Right-to-repair/#island) · [Rotate the workshop](https://auraofintelligence.github.io/Right-to-repair/#plans/3d) · [Artwork and photo credits](CREDITS.md)

What could a spare monitor do for your neighbourhood? [Plan a community noticeboard](https://auraofintelligence.github.io/Right-to-repair/#workshop/noticeboard) with a retired computer and the parts you can find. The [opening illustration](CREDITS.md#noticeboard-artwork) imagines one possible result.

This is a proposal for an electronics workshop on Minjerribah / North Stradbroke Island, Queensland. There is no live intake, approved site or confirmed funding. Choose a task in the header or use **All pages** for the full set of tools. Start with [case EL-001](EL-001.md) to compare repair options.

## Start with the electronics

[Plan a build](https://auraofintelligence.github.io/Right-to-repair/#workshop) from a reused noticeboard screen, a spare display kit or a blank list. Set your own AUD limit. Separate untested donors from available parts. Only rows marked Buy add their quantity times unit price to the cash total, plus freight and extras. Missing items stay visible. No prices, supplier stock or compatibility are assumed. The three lists save in this browser, separately from the pilot. Download each list as JSON for your records.

[Visit the test bench](https://auraofintelligence.github.io/Right-to-repair/#plans/bench) or [compare workshop layouts](https://auraofintelligence.github.io/Right-to-repair/#plans/3d). Drag or use the arrow keys to rotate. Selecting a fitting shows its footprint. Choose a station to see the related task. Download 3D exports the whole current layout in metres as a GLB with named fittings. It respects the partition and clear-studio settings. Heights, finishes and the equipment on the bench are illustrative. No site has been chosen.

## Make a replacement

[Print a part](https://auraofintelligence.github.io/Right-to-repair/#print) produces STL geometry in millimetres for a label clip or a square-socket practice knob. Measure the original. Print the sample first and check fit in person. The default 3 mm wall matches a proposed Sandworm sorting tray. The equipment budget already includes the stage 4 printer.

[Scan to twin](https://auraofintelligence.github.io/Right-to-repair/#twins) accepts manual measurements, an Aura Scan v2 asset metadata file up to 1 MB, a single static uncompressed LOD1 GLB up to 32 MB or the pair. Preview points stay local. GLB height is measured on the Y axis. Metadata comes from the Z-up frame and its length and width describe the oriented footprint. Check the original with callipers. The exported GLB is a measured box for clearance checks. Keep the actual mesh and permissions separately. The private record includes the source identifier and dimensions. Nothing is uploaded or certified.

## Save the workshop for an outage

Open the [workshop](https://auraofintelligence.github.io/Right-to-repair/) online and choose **Save offline** at the bottom of any page. Leave the tab open until the save completes. Then bookmark that address and try it in aeroplane mode. The public copy includes diagrams, photographs, calculators and the 25 lesson drafts. External links still need internet access. Use **Export pilot** separately for your own entries. Removing the offline copy leaves those entries alone.

Shared loans are a separate [Cloudflare trial](CLOUDFLARE_MIGRATION.md) tested locally. GitHub Pages has no account connection and sends no pilot records to the trial. A pending request never reserves equipment.

## Run a local pilot

Open [Pilot exercises](https://auraofintelligence.github.io/Right-to-repair/#expansion) and select a task. Find the exercise backup controls under **Back up or restore practice data**. Stages can overlap. Each has a working exercise, an incremental allowance, a staffing note and three self-reported evidence checks.

| Stages | What you can do |
|---|---|
| 0–2 | Compare the layouts, check the portable kit, log assessments and event outcomes, export a CSV. |
| 3–4 | Simulate one shared bench, assemble a five-lesson trial, see prior learning and test practice questions. |
| 5–6 | Register anonymous practice assets, record service and model revisions, grant or withdraw permission and track specialist handovers. |
| 7–8 | Test power and freshness limits, rehearse recovery and exchange exercise files. Only available, permitted records become offers. |
| 9 | Price a cohort and export a replication brief with selected training, inventory and decision gates. |

The workshop is a local planning tool. For a two-device rehearsal, export a permitted offer from stage 8 and review the file on a second device. Withdraw permission at stage 5, export a fresh exchange and review it on the second device before trying the old file again. Peers reject superseded offers they have seen withdrawn. There is no online revocation or authenticated exchange. Restoring an old backup can roll back local knowledge.

## How to try it

- Compare sending the monitor away with a supervised session. Record labour, freight, parts and the barrier separately. Keep personal details off the [public example sheet](register.csv). Download private notes before leaving. The site has no notes backend.
- Compare two 11.8 × 6.22 m concepts. A puts the meeting room first. B welcomes visitors into the studio. Both share diagnostics and separate rework from lunch. Confirm dimensions, access, extraction and utilities with qualified advisers.
- Adjust staged equipment quantities, download the selection and test small, medium and expanded budgets. Supplier listings are marked. Most prices and all service allowances are assumptions. The original blank-cost shell calculator remains independent.
- Pick one of 25 practice lessons. Each includes a task, an evidence check and a printable worksheet. The Ready SET Co-op course builder opens separately. Trainer resources contain the draft files. No course is submitted by this site.
- Review the [international examples](https://auraofintelligence.github.io/Right-to-repair/#world). During events, record stalled repairs as carefully as successful ones. Refer regulated work to appropriately licensed professionals and exclude damaged packs.

## The wider proposal

[Tip Loop](https://github.com/auraofintelligence/straddie-tip-loop-lab) could identify permitted donor equipment before disposal. [Maker-Space](https://github.com/auraofintelligence/straddie-makerspace-lab) could help share tools, people and bench time. Match part numbers and revisions, record functional tests and preserve useful assemblies. Track hard-drive magnets separately from battery materials and leave unknown recovery yields blank.

Ready SET Co-op could connect paid employment and mentoring with local clubs. The [cross-network plan](CROSS_NETWORK_PLAN.md) links existing place records, permitted scans and service events to the proposed island twin. A custodian could authorise a spare screen for a kiosk outage. The exercise checks offline access, notice age and backup runtime. Local compute and cultural decisions remain with participating communities.

The [expansion roadmap](EXPANSION_ROADMAP.md) sets gates for ten stages from a portable kit to regional trials. Roughly 3,000 Australian computing sites is a long-term ambition. No national rollout is committed.

## Repository and local development

GitHub Pages serves the root of main. Open index.html directly with JavaScript enabled, or run `python -m http.server 4186 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:4186/). Pilot entries and quantity choices use local storage when available. Browser storage is origin-wide and can be cleared. Use only anonymous or fictional data. Use Export pilot for a complete private backup, Restore pilot for replacement and Clear local pilot to start over. The bench notes and separate facility budget stay in memory and reset on reload. For offline use extract the entire repository and open index.html. External services still require connectivity.

| Files | Role |
|---|---|
| index.html, style.css, app.js, mark.svg | Page content, navigation, filtering, downloads and calculations |
| workshop.webp, sprites.webp, art/, photos/ | Original concept and sprites, versioned network art and Creative Commons photographs |
| stages.json, activities.js, ledger.js | Ten pilot activities, local persistence and review-only exchanges |
| workshop-geometry.js, model.js | Shared centimetre geometry, selectable cutaways and GLB export |
| studio.js, studio.css, parts.js | Noticeboard homepage, station links and local parts budgets |
| tools/map.mjs, minjerribah.webp | Satellite reference for proposed uses of repaired electronics |
| plans.py, A.svg, B.svg, A.json, B.json | Centimetre floor plans generated from common geometry |
| lessons.js, fabrication.js, workbench.css | Practice worksheets, scan checks, printable designs and layout |
| equipment.json, courses.json | Source catalogue and curriculum |
| build.py, catalogue.js, lessons/ | Bundles both catalogues for offline use and creates v1 draft packets |
| register.csv, EL-001.md, twin-example.json | Case, parts register and synthetic exchange example |
| DEVELOPMENT_STATUS.md | Verification, integration limits and review queue |
| tools/build-site.mjs, tools/offline.template | Public download list, file checksums and member build |
| cloud/, tests/, CLOUDFLARE_MIGRATION.md | Separate D1 register, co-op gateway, local tests and cutover instructions |

Use Python 3 in UTF-8 mode and Node. Run from the repository root.

```sh
python -X utf8 plans.py
python -X utf8 build.py
python -X utf8 check.py
node --check app.js
npm ci
npm run pages
node test.cjs
node pilot.test.cjs
node tests/pages.test.cjs
```

Use Node 24.6 or newer with Edge on Windows or Playwright Chromium elsewhere. Pass the deployed URL to each browser script to repeat it against Pages. Regenerate offline.js with npm run pages after editing any public file. Review generated changes before committing.

## Contributing and rights

File an issue with the case, module, equipment or plan ID, the evidence and the decision it changes. Propose a focused patch with sources and a test. Remove contacts, serials and restricted locations. Do not publish partner data, new workshop renders or portal courses without the relevant approval.

Based on Right to Repair by Luke Nathan Hayes / Strange But True / Aura of Intelligence.<br>
Original project: https://github.com/auraofintelligence/Right-to-repair<br>
Used under the Strange But True Public Source Licence.

Read the [full licence](LICENCE.md) for permitted credited uses. Commercial, corporate, institutional and other reserved uses require written permission from Luke Nathan Hayes. [Request permission](https://strangebuttrue.xyz/contact.html?topic=Licence%20or%20reuse%20permission#contact-form-title).
