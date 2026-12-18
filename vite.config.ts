import {defineConfig} from 'vite'
import {cloudflare} from '@cloudflare/vite-plugin'

// This site has classic scripts, relative URLs and a pre-built offline manifest.
// Copy the allow-listed site unchanged, without Vite rewriting the HTML.
export default defineConfig({
  publicDir:'site-staging',
  environments:{client:{build:{rolldownOptions:{input:'tools/empty.mjs'}}}},
  plugins:[cloudflare()]
})
