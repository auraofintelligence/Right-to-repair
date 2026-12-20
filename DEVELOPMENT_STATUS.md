# Development status · 19 December 2026

## Repair, training and fabrication

The main menu opens 15 task pages. Old section links still work. Training leads with the Ready SET Co-op course builder and shows one of 25 lessons with a printable worksheet and practice check. Staff drafts remain downloads. The outage drill uses a new AI concept drawing of a ferry kiosk.

Both proposed workshops include a capture table with a scanner or an illustrative printer. The test bench has instrument details and leads. The table configuration is included in the exported layout. The separate printer GLB is a cutaway. No equipment was added to the budget.

The fabrication tools build a label clip and a square-socket dial, each with a small fit sample. The clip defaults to the 3 mm wall in the local Sandworm tray proposal. The public link opens the Sandworm skills page. Scan to twin previews a compatible GLB and compares Aura v2 asset metadata against manual dimensions. Only the measured wall is used to size the clip. No upstream service or course was changed. Physical printing, site inspection and fitting remain outstanding.

## Earlier changes

### Queensland examples in Learning from the world

Chapter 07 compares the State Library electronics bench with TAFE Queensland’s training routes. The Dunwich shed appears as an optional community example with no commitment or assumed resources. The display controller exercise is a proposed supervised training scenario. No changes to the course catalogue, budgets or workshop plan.

[Public site](https://auraofintelligence.github.io/Right-to-repair/) · [Repository history](https://github.com/auraofintelligence/Right-to-repair/commits/main/)

## Noticeboard homepage

The home page opens with an imagined community noticeboard and links to its parts list. The AI illustration shows the finished project on a veranda, with a fictional event. See [credits and prompt](CREDITS.md#noticeboard-artwork). Both interactive models, station controls and downloads remain in Floor plans. The homepage no longer starts a renderer.

## Electronics workshop release

The previous homepage opened on a draggable workshop built from the A and B plans. The six close-ups connect intake, testing, donor parts, specialist work, advice and collection to related tasks. Layout A and B export to GLB with named objects in metres. The Khronos validator and the footprint checks in tests/models.test.cjs cover both variants with and without the folding table. Heights and equipment details are illustrative. No cinematic render was generated.

The parts planner keeps three independent local lists. Costs use entered AUD prices, quantities and extras. Untested donors stay flagged. Export lists separately from pilot files. The homepage and island chapter use a credited DEA satellite composite. The map shows use cases for electronics. No island simulation or site selection was made.

Live checks passed on desktop, 390 px and 320 px, including GLB downloads. A slower connection exposed an unnecessary wait for the ten stage illustrations and four participation icons. The stage art now loads near the viewport and the hidden chapter uses lazy loading.

## Offline workshop and private loan rehearsal

GitHub Pages stays on the local edition. The footer offers an opt-in, checksum-verified download scoped to this project. No sign-in or upload is needed. The member package adds a separate shared register at #twins. See [migration and rollback](CLOUDFLARE_MIGRATION.md).

Cloudflare dry run checked the D1 and assets bindings and compared 136 packaged files byte for byte. A local Worker and D1 rehearsal covered permissions, duplicate submissions, stale revisions, simultaneous loans, return to service review, withdrawal and a disconnected device. The Ready SET Co-op session resolver and account migrations from the local checkout at 2af7ba6 were exercised against synthetic rows. Registration and login ceremonies were outside this test.

No Cloudflare deployment, D1 provisioning, membership enrolment, DNS change or portal publication. The reviewed co-op account and register remain independent. Next technical step is an isolated staging trial with an approved workshop steward, reviewed gateway, reconciled item IDs and a tested restore. Avoid a second live register for the same physical items.

## Visual expansion release

The first release at 4b77a71 was followed by the ten interactive stages. See [the current README](README.md) for how to run a two-device pilot. The visual layer uses 41 hash-verified shared assets, three separately licensed photographs and the Living Twin coastline. The cutaway is an orthographic diagram using the two existing layouts. No new cinematic workshop rendering was made.

The public links to Ready SET Co-op open the selected participation form. No staff action, course publication, device intake or transfer to a production register occurs. The exchange exercise uses anonymous categories, revisions and local file review. Model revisions are recorded by number. Real scan files, authenticated consent, backup infrastructure, tenancy and staffing remain outside the site.

Run check.py, test.cjs and pilot.test.cjs. Test a new browser profile to avoid changing your pilot. Check all visible illustrations against CREDITS.md. Stage estimates 1 through 5 depend on quantities. Stage 9 has editable cohort assumptions. The ten site trial is the default.

## Baseline and milestones

- Fresh clone from daf08ff. The previous deployment matched the source after normalising line endings. Both drawings, models, images and the CSV returned HTTP 200. No unrelated local changes.
- 908ae99 regenerated A and B at a shared scale. The room rectangles now tile the footprint. Studio, kitchen and preparation are explicit, so consumers of the old subtractive room model must check the new room keys. The capture table folds away during headset use.
- a45403b introduced equipment and course records. cad91c5 added a zero-quantity alternative with a supplier price, the offline bundle, individual training drafts, source-linked research, fourteen hash routes and three facility scenarios. Old #plans, #cost and #island links remain usable.
- Updated GitHub About and README. LICENCE.md matched the Strange But True template after substituting project name and URL. Kept the original file unchanged.

## Checks and limits

- Rebuild and test commands are in the README. Offline geometry tests check room area, overlaps, circulation, SVG bounds and asset containment in the shell. Door swings, wall thickness, service penetrations, headroom, wheelchair turning, structural loads and evacuation need professional review.
- Headless Edge local tests at 1366, 390 and 320 px covered navigation, plan swaps, case notes, backup hours, equipment totals and JSON export, curriculum filters, the original budget, reset and scenario updates. No console errors in those runs.
- Confirmed the public staff portal route and inspected the v1 reader at Ready SET Co-op main a4cb572. The learning checkout's readLessonPacket accepted all 25 drafts locally. No staff account used, no production imports, no course publication. Attach reviewed teaching material and check authority separately.
- The first release stored quantities and notes in memory. Quantities now persist with the pilot when storage is available. Download before reloading. No information is sent to a partner system. See CROSS_NETWORK_PLAN.md and EXPANSION_ROADMAP.md for the proposed work.

## Shared artwork recovery

Found a separate active checkout of [sprite-and-image-library](https://github.com/auraofintelligence/sprite-and-image-library). Initially main at 8a9f4ba had pending placement and preview changes, four packs and storage reporting work. The concurrent work reached [d2c05d3](https://github.com/auraofintelligence/sprite-and-image-library/commit/d2c05d3bd207a0a534887eb8a5a9030768df7566) locally and remotely. Only main was advertised. The working tree was clean on recheck. No reset, rebuild or competing commit here.

Explorer, Markets, Sire and Tiggy contributed 39 additions. README and AGENTS describe pack intake, verified copying, credit and placement evidence. catalog.json indexes 1,171 assets across 50 collections. tools/library.py verify passed for files, previews and sheet relationships. app.js syntax passed. storage.json records review candidates. Conversion is optional. No outstanding generation queue was identified in the documentation. This does not establish whether an earlier unsaved prompt existed.

The existing workshop illustration and six-cell sheet have no exact library SHA-256 match. Keep both originals in this project. A future shared pack needs confirmed source credits, a pinned source commit, full-size cell review and verified placements. Do not infer sprite use from a sheet fetch.

## Next decisions

1. Luke reviews A versus B before any further cinematic rendering. Confirm the usable internal envelope and specialist referrals.
2. Obtain local supplier and installation quotes, choose operating hours and validate the supervision model. No purchases or venue commitments have been made.
3. Review the first case with the owner. Do not treat a symptom as a diagnosis. Trial a synthetic exchange and restore before any real asset data leaves its owner.

## Link audit

The pre-release HTTP check reached the existing site destinations except for browser challenges at Wanzhi (product and factory photo), Griffith and WorkSafe Queensland, and a B-cycle timeout. Indexed source content was available for the organisations and the manufacturer page. The standalone factory photo was not independently verified. Both document links returned 200 after publication. The expansion release uses the verified Missing Middle Worker URL for the financing planner.
