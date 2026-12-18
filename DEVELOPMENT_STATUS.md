# Development status · 18 December 2026

[Public site](https://auraofintelligence.github.io/Right-to-repair/) · [Repository history](https://github.com/auraofintelligence/Right-to-repair/commits/main/)

## Baseline and milestones

- Fresh clone from daf08ff. The previous deployment matched the source after normalising line endings. Both drawings, models, images and the CSV returned HTTP 200. No unrelated local changes.
- 908ae99 regenerated A and B at a shared scale. The room rectangles now tile the footprint. Studio, kitchen and preparation are explicit, so consumers of the old subtractive room model must check the new room keys. The capture table folds away during headset use.
- a45403b introduced equipment and course records. cad91c5 added a zero-quantity alternative with a supplier price, the offline bundle, individual training drafts, source-linked research, fourteen hash routes and three facility scenarios. Old #plans, #cost and #island links remain usable.
- Updated GitHub About and README. LICENCE.md matched the Strange But True template after substituting project name and URL. Kept the original file unchanged.

## Checks and limits

- Rebuild and test commands are in the README. Offline geometry tests check room area, overlaps, circulation, SVG bounds and asset containment in the shell. Door swings, wall thickness, service penetrations, headroom, wheelchair turning, structural loads and evacuation need professional review.
- Headless Edge local tests at 1366, 390 and 320 px covered navigation, plan swaps, case notes, backup hours, equipment totals and JSON export, curriculum filters, the original budget, reset and scenario updates. No console errors in those runs.
- Confirmed the public staff portal route and inspected the v1 reader at Ready SET Co-op main a4cb572. The learning checkout's readLessonPacket accepted all 25 drafts locally. No staff account used, no production imports, no course publication. Attach reviewed teaching material and check authority separately.
- The website stores quantities and notes in memory. Download before reloading. No information is sent to a partner system. See CROSS_NETWORK_PLAN.md and EXPANSION_ROADMAP.md for the proposed work.

## Shared artwork recovery

Found a separate active checkout of [sprite-and-image-library](https://github.com/auraofintelligence/sprite-and-image-library). Initially main at 8a9f4ba had pending placement and preview changes, four packs and storage reporting work. The concurrent work reached [d2c05d3](https://github.com/auraofintelligence/sprite-and-image-library/commit/d2c05d3bd207a0a534887eb8a5a9030768df7566) locally and remotely. Only main was advertised. The working tree was clean on recheck. No reset, rebuild or competing commit here.

Explorer, Markets, Sire and Tiggy contributed 39 additions. README and AGENTS describe pack intake, verified copying, credit and placement evidence. catalog.json indexes 1,171 assets across 50 collections. tools/library.py verify passed for files, previews and sheet relationships. app.js syntax passed. storage.json records review candidates. Conversion is optional. No outstanding generation queue was identified in the documentation. This does not establish whether an earlier unsaved prompt existed.

The existing workshop illustration and six-cell sheet have no exact library SHA-256 match. Keep both originals in this project. A future shared pack needs confirmed source credits, a pinned source commit, full-size cell review and verified placements. Do not infer sprite use from a sheet fetch.

## Next decisions

1. Luke reviews A versus B before any further cinematic rendering. Confirm the usable internal envelope and specialist referrals.
2. Obtain local supplier and installation quotes, choose operating hours and validate the supervision model. No purchases or venue commitments have been made.
3. Review the first case with the owner. Do not treat a symptom as a diagnosis. Trial a synthetic exchange and restore before any real asset data leaves its owner.

## Link audit

The pre-release HTTP check reached the existing site destinations except for browser challenges at Wanzhi (product and factory photo), Griffith and WorkSafe Queensland, and a B-cycle timeout. Indexed source content was available for the organisations and the manufacturer page. The standalone factory photo was not independently verified. The roadmap and network document links require the publication commit. After pushing, compare the Pages build with the branch head and rerun the browser suite against the public URL.
