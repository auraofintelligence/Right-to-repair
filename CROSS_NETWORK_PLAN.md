# From a workshop case to a community asset

[Explore the network](https://auraofintelligence.github.io/Right-to-repair/#island) · [Fictional exchange record](twin-example.json)

18 December 2026. The first useful exchange is a club authorising a workshop to check a projector and returning the result to the club. No partner connection, booking system or cross-site data transfer is active here.

## Browser pilot now available

The optional public download can reopen the workshop during an outage. The separate [Cloudflare rehearsal](CLOUDFLARE_MIGRATION.md) tests one workshop with a shared list and competing loan requests. A member needs both a valid co-op session and an active workshop role. Offline actions wait for the server. This trial does not provide an encrypted queue, cross-site authority or a production register.

The [island map](https://auraofintelligence.github.io/Right-to-repair/#island) uses six rounded Sandworm trial points over [Digital Earth Australia satellite data](CREDITS.md). The [participation page](https://auraofintelligence.github.io/Right-to-repair/#participate) links to the four corresponding Ready SET Co-op interest forms. No personal data is appended to the links.

Stages 5–8 exercise a local register, custody history, time-limited offers and withdrawals. Each pilot issues IDs under a random namespace. A second browser can review an exercise JSON, remember withdrawal revisions and reject an older offer. This exercise schema is separate from the longer-term example below. It accepts no external authority or production dispatch requests. A previous recipient must receive a newer withdrawal file to learn about a withdrawal.

## Systems and boundaries

The evidence column describes repository artefacts reviewed locally or on GitHub. None establishes a partnership, operating facility or service guarantee.

| Repository and evidence | Existing capability | Proposed responsibility and missing work |
|---|---|---|
| [Right to Repair](register.csv) | Public example case, parts sheet, concept geometry, draft lessons and local calculators | Return a service event and quote to the custodian. Needs authenticated intake, approval and retention rules. |
| Ready SET Co-op [place register](https://github.com/auraofintelligence/ready-set-co-op-trust-hub/blob/main/docs/MAP-DATA.md) and [builder](https://github.com/auraofintelligence/ready-set-co-op-trust-hub/blob/a4cb572338f9f7b1db56ce463abdb5a5fb15cb51/portal.js) | Reviewed place revisions, public GeoJSON, private export and documented D1 to SQLite rehearsal. Staff can review individual v1 lesson packets. | Reference stable place IDs. Keep physical items in the owner's register. Consider an asset extension beside places only for groups without one. Obtain staff approval before importing lessons. Separate learner data from service events. |
| [Tip Loop](https://github.com/auraofintelligence/straddie-tip-loop-lab) and [Maker-Space](https://github.com/auraofintelligence/straddie-makerspace-lab) | Public planning sites for resource recovery and a shared making facility | Link an authorised offer and supervised booking to a case. Agree intake conditions and implement availability before treating either as a queue. |
| [Aura Scan Pipeline](https://github.com/auraofintelligence/aura-scan-pipeline/blob/main/DESIGN.md) | Local scan processing, scale verification, asset dimensions, metadata sidecar and web mesh outputs | Map the asset ID to a capture revision. Confirm scale, licence and redaction before publishing a reduced model. Validate sample files first. |
| [Minjerribah Living Twin](https://github.com/auraofintelligence/minjerribah-living-twin) | Browser simulation with georeferenced terrain and island systems | Use approved area counts to test outages. Need a units transform, uncertainty display and an expiry rule. Simulated availability cannot authorise dispatch. |
| [Sandworm original](https://github.com/auraofintelligence/sandworm-subterranean-systems) and [current source](https://github.com/auraofintelligence/sandworm-island-infrastructure) | Original brief and newer island spatial scenarios live separately | Target the current source for a surveyed building layer. Confirm levels, site access and operator approval before placing a shell. |
| [Cultural Intelligence Node](https://github.com/auraofintelligence/ready-set-co-op-cultural-intelligence-node) | Public proposal for local compute and cultural collaboration in Dunwich | Establish local decision rights and exclusions with the relevant knowledge holders. No automated ingestion or inferred permission. |
| [Installing the Missing Middle](https://github.com/auraofintelligence/installing-the-missing-middle) and [financing](https://github.com/auraofintelligence/missing-middle-financing) | Installation business plan and editable finance scenarios including staffing and ownership | Feed measured storage, power, support hours and replacement costs into a local scenario. Agree staged ownership and exit terms before purchase. |
| [Disaster kiosks](https://github.com/auraofintelligence/straddie-disaster-kiosks) | Venue screen and information planning | Rehearse an offline spare-display swap with fictional notices. Require venue permission and authoritative information sources before operational use. |

## Data agreement to pilot

1. Each issuer assigns an opaque permanent asset ID in its own namespace. Maintain a crosswalk to its existing stock key. A case such as EL-001 identifies one investigation. A procurement ID such as EQ-01 identifies a specification. Neither substitutes for the serialised physical item. Keep the original issuer and record a transfer event when custody changes.
2. Retain the owner, custodian, approval channel, precise storage place, serial, consent evidence, inventory balance and service notes locally. Append service events with event ID, asset ID, case ID, time in UTC, operator role, test result, parts and revisions, costs, next due date and return decision. Link both units in a donor transfer. Hold lending on a failed check.
3. Store photos and original meshes separately. Record creator, authority, licence, capture method, time, file hash, scale check and superseded version. Link the Aura metadata sidecar to a GLB in metres. Keep point clouds and DXF restricted unless separately cleared. Convert plan centimetres to metres once, map floor axes and validate a known length. Keep siteTransform and height unknown until measured.
4. Publish an allow-listed JSON projection like the example only after approval for its audience. Keep separate permissions for service, lending, imagery, teaching and simulation. An optional approved place link may join GeoJSON. If identifying a place would expose a sensitive holding, omit it. Report only coarse counts where disclosure risk is acceptable.
5. A partner validates schema, issuer, revision, expiry and purpose before use. Reject unknown versions and exercise records in production. Ignore repeated issuer, asset and revision triples. Quarantine conflicting payloads and ask the custodian. A withdrawal supersedes a listing and propagates to peers, including caches. Do not promise recall of public copies.

## Authority, resilience and federation

Use the existing organisation identity service where available. Give an operator scoped service access and a custodian approval rights. A reviewer can release a redacted copy. Public Pages holds examples only. A regional service should verify a node identity separately from a person's login and accept only the agreed projection. Test access denial across two fictional clubs before exchanging real data.

Cultural authority is separate from possession of equipment or a login. Agree whether recording is appropriate before capture. Knowledge holders decide location precision, attribution, permitted uses, custodians, review dates and withdrawal. Omit restricted material from exports, analytics, AI use and public models by default. A community can operate locally and decline federation.

During an outage keep the local register and an encrypted append-only work queue on backed-up local storage. Use paper IDs if power fails. Display snapshot age, treat expired availability as unknown and phone or visit the custodian before dispatch. After reconnection replay events once against their base revisions. Route conflicting loans to human review. Apply withdrawals before showing cached offers again.

Pilot nightly encrypted snapshots and a separate offline copy under local control at another approved site. Keep keys recoverable by authorised custodians. Each quarter restore an isolated copy and compare row counts, file hashes, permissions and withdrawals. Target recovery in four hours and at most a day of lost updates in the pilot. Record actual results.

First exchange two fictional records by reviewed file. Next test two independent organisations, then one council area or bioregion. A federation could exchange capability lists and dated aggregates. Each Australian community chooses its own hosts, language, membership, facilities and governance. The ambition of roughly 3,000 sites is a scenario. Measure support hours per site, outages, withdrawal latency and cost before multiplying.

Keep creator credit and source licences with every export. Use the [project licence](LICENCE.md) for this work. Obtain written permission from Luke Nathan Hayes for commercial, institutional and other reserved uses. Third-party content and community knowledge need their own permissions.
