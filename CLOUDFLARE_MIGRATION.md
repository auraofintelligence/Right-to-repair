# Right to Repair on Cloudflare

## Current position

The [public workshop](https://auraofintelligence.github.io/Right-to-repair/) runs independently on GitHub Pages. Leave that address available throughout the trial. The member edition has passed a local rehearsal and a deployment dry run. No new Worker, D1 database, domain, member or live loan has been created.

The proposed pilot serves one workshop at /repair/ on the existing Ready SET Co-op origin. This keeps the co-op's host-only session cookie with its own gateway. The co-op authenticates each register request. A private service binding sends the opaque account ID and an optional command to the workshop Worker. The Worker has its own D1 database and checks workshop membership separately. Ordinary HTTP can retrieve only packaged site files.

| Material | Location | Who can see it |
|---|---|---|
| Workshop, diagrams, public exercises and 25 lesson drafts | Pages or packaged assets, optional browser cache | Public |
| Pilot entries, exercise exchanges, local notes and prices | Original browser or an explicitly exported file | People with that browser profile or file |
| Shared category, asset UUID, state and revision | Workshop D1 and an opted-in device | Active workshop members, plus anyone with access to that device |
| Account ID, random workshop seat, role and dated decisions | Workshop D1 | Authorised operators. The API exposes only the caller's own seat, role and loan indicator. |
| Sign-in credentials and session records | Existing co-op service | Existing account controls |

Do not enter personal records, locations, serials, cultural material, scans or repair notes into the rehearsal. IDs and loan history can still identify people through the membership mapping. Changing origin does not move browser data. Export the anonymous pilot on the old origin and restore manually only if appropriate. There is no bulk import into the shared register.

## Reproduce without a Cloudflare account

Use Node 24.6 or newer, npm and Edge on Windows or Playwright Chromium elsewhere. Run from this repository. The placeholder UUID below is exclusively for the dry run. Do not use the output for a real deployment.

```powershell
npm ci
npm run pages
$env:REPAIR_D1_ID='00000000-0000-4000-8000-000000000001'
npm run dry-run
$env:CHECK_PACKAGE='1'
npm test
npm run test:browser
Remove-Item Env:CHECK_PACKAGE
Remove-Item Env:REPAIR_D1_ID
```

The dry run builds a clean allow-list into site-staging, runs the Cloudflare CLI with deployment disabled and compares the emitted assets to the staged originals. Source tests can instead use npm run build followed by npm test and npm run test:browser. No Worker secrets or real database are needed. Do not serve the entire repository as a member site.

The optional command `node tests/coop.test.cjs` reads a sibling ready-set-co-op-trust-hub-learning checkout or the directory in COOP_PATH. It runs the existing session resolver with migrations 0005 and 0007 on synthetic, in-memory SQLite data. Unused sign-in and registration library calls throw. The other tests use Miniflare with two separate local D1 bindings and three fictional browser profiles. Never deploy tests/local.cjs or its fixture cookies.

## What a successful loan looks like

1. In Digital twins, connect a personal device. A steward registers one item and retains its full UUID against the physical tag. The short display prefix is a convenience. Check the full UUID before handover.
2. The item begins in service review. The steward records a pass after a physical check. A failed or overdue check goes on hold. A returned item always goes back to review.
3. A member requests a loan. Offline actions are stored in IndexedDB until the workshop is open and connected again. Use Sync now after a timeout or before handover. No background delivery is promised when the page is closed.
4. D1 accepts one transition per asset revision. An operation UUID makes a repeat safe if the response was lost. A stale request is marked for review. The user must check the fresh state and decide whether to try again. The device cannot lend by itself. Never release an item on a pending request or an old offline snapshot.
5. Stewards confirm physical returns and can withdraw unloaned listings. The trial caps active items at 500. Resolve conflicts and review outstanding loans before disabling a member. Keep historical seats intact.

The queue is local to the browser profile and is not encrypted by this app. Sign-out does not erase a disconnected device. Before handing over a device, reconcile all requests, choose **Forget this device** and sign out. Forgetting discards unsent actions and does not cancel accepted loans. **Remove offline copy** removes only the public files. Browser storage can be evicted. No automated backup, overdue reminders, multi-site isolation or remote device wipe is included.

## Staging and cutover checklist

1. Agree the operator, permissions, retention, lawful handling, incident response and the single authoritative register for each physical item. Review the existing Ready SET Co-op register before allocating new IDs. Use fictional items first. Get approval for the target account, hosting costs and staging change.
2. Create a dedicated staging D1, separate from the co-op DB. Apply [0001.sql](cloud/0001.sql) once to that empty database. Check the three tables and the apply_decision trigger. Use bound parameters to insert approved account IDs and member or steward roles into members. Do not copy the account table, sign-in secret, passwords or contact details.
3. Choose an isolated staging Worker name and D1 name in [the config](cloudflare.config.ts). Supply the actual staging UUID in REPAIR_D1_ID. Rebuild, dry-run and compare the target with the approved account and DB. Deploy only after review. Keep workers.dev off, disable public preview access, assign no public routes and verify logging and retention. Bind only the trusted staging gateway as REPAIR.
4. Review [gateway.mjs](cloud/gateway.mjs) and import repairRoute into the co-op Worker alongside its existing resolveAccountSession. Insert the following before static fallback and before wrapping env.DB in another session. The gateway creates its own primary session. Leave all unrelated routes untouched.

```js
const repair = await repairRoute(request, env, resolveAccountSession)
if (repair) return repair
```

5. Review the shared origin as a security boundary. Workshop JavaScript has the same origin as the portal. Audit scripts, file imports, response headers, service worker scope, co-op security controls, rate limits and any existing root service worker before staging. Preserve the trailing slash at /repair/ and keep /repair/api/register out of all CDN, browser and service worker caches. Ensure HTML rewriting and script injection are off for these files. The offline installer rejects a changed digest.
6. Use test accounts to check sign-in, revocation, seat changes, simultaneous claims, dropped responses, stale offline withdrawals and service holds. Confirm that unauthorised sessions cannot read a list or write. Test backup export, encrypted storage under operator control and isolated restore. Compare row counts, decision IDs, borrower references, active roles and revisions. Reconcile physical tags before introducing any real asset.
7. Review results and approve production separately. Repeat on dedicated production resources with a fresh database and approved membership. Keep Pages available for the public workshop and the original local pilots.

## Rollback

Pause handovers. Disable the gateway route or binding to stop new writes, preserve D1 and record the last accepted decision for each affected item. Keep pending devices offline until reconciled. Restore the prior co-op Worker and use Pages for public work. If data recovery is necessary, restore to a separate database and compare decisions with physical custody and pending devices before resuming. Do not reset revisions or replay a queue against an older snapshot without review. A cached member screen cannot authorise a handover.

## Implementation references

The internal call uses [Workers RPC](https://developers.cloudflare.com/workers/runtime-apis/rpc/). The register uses [D1 database methods](https://developers.cloudflare.com/d1/worker-api/d1-database/). Public files use the [static assets binding](https://developers.cloudflare.com/workers/static-assets/binding/) and a [scoped service worker](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation).
