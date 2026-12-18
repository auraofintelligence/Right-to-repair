import { bindings, defineConfig } from "cf/config"
import * as entrypoint from "./cloud/register.mjs" with {type:"cf-worker"}

// Private service. Supply an approved, dedicated database ID when preparing deployment.
const id=process.env.REPAIR_D1_ID
if(!id || !/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Set REPAIR_D1_ID to the workshop database UUID.")
export default defineConfig({
  worker: {
    name: "right-to-repair",
    compatibilityDate: "2026-12-01",
    entrypoint,
    workersDev: false,
    env: { ASSETS:bindings.assets(), DB: bindings.d1({ id, name:"right-to-repair" }) },
    assets: { htmlHandling:"none" },
    observability: { enabled:true, traces:{enabled:true} }
  }
})
