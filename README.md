# LabPass, agentified

LabPass is a gamified tracker for learning ethical hacking legally. This version adds a
study coach that follows the [Open Agentic Web MVP spec](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md).
The coach runs in the visitor's browser, uses the visitor's own LLM key (BYOK), reads
their real progress from the page and calls the page's own functions to act.

Built by Forrest Jones for the Cognizant Open Agentic Web Challenge.

- Live: https://forrest-jones.github.io/labpass-agentic-web/
- Agent manifest: https://forrest-jones.github.io/labpass-agentic-web/agent-manifest.json
- Network: https://forrest-jones.github.io/labpass-agentic-web/labpass_coach.network.json
- Original LabPass: https://github.com/Forrest-Jones/labpass

## What the coach can do

| Action | Effect | Wraps |
| --- | --- | --- |
| `get_labpass_state` | read | `App.page.readState()`: level, XP, streak, tracks and labs, skills, badges, recent sessions |
| `complete_lab` | write (undo on the Roadmap tab) | `App.page.completeLab(id)` |
| `uncomplete_lab` | write | `App.page.uncompleteLab(id)` |
| `set_session_goal` | write | `App.page.setGoal(minutes)` |
| `open_tab` | write | `App.page.openTab(tab)` |
| `log_study_session` | irreversible, confirmed in a dialog | `App.page.checkSession()` then `App.page.logSession()` |

It declines anything illegal (for example scanning a network the visitor does not own),
and says plainly what LabPass cannot do: start or stop the live timer, reset progress,
delete a session, sync between devices or sign in to practice platforms.

Other agent sites can call the `labpass_coach` network. Through `bridge/` they get one
read-only action that returns the public catalog (tracks, labs, XP, practice platforms).
A visitor's own progress stays in their browser's localStorage and is never shared.

## Run it locally

```shell
git clone https://github.com/cognizant-ai-labs/agentic-web
node agentic-web/skills/agentify-website/scripts/serve_site.mjs . --port 8080
```

Open http://127.0.0.1:8080/, then under **Ask the LabPass coach** open
**AI model settings** and add your own provider key (Otari, OpenRouter, Groq, Google AI
Studio and others). Use a key with a low spending limit.

## Hosting headers

`_headers` (Netlify / Cloudflare Pages) sends `Access-Control-Allow-Origin: *` on the
public agent files and a locked-down Content-Security-Policy on
`runtime/sandbox-worker.js`. GitHub Pages already sends the CORS header but cannot set
the CSP, so a Netlify or Cloudflare Pages deploy is the spec-complete option.

## Files

- `catalog.js`: skills, tracks and labs, shared by the page and the bridge
- `app.js`: the LabPass app, now a module that exports `App.page`
- `site-actions.js`: the coach's website_* tools
- `labpass_coach.hocon` → `labpass_coach.network.json` (built with `build_network.mjs`)
- `agent-manifest.json`, `links.json`, `agent-mcp.json`, `.well-known/`: discovery files
- `bridge/`: the read-only action other agent sites can call
- `site.js`: mounts the chat and the confirmation dialog
- `runtime/`: the browser runtime from the agentic-web repo (Apache 2.0)

## License

MIT for LabPass and the agent wiring, by Forrest Jones. `runtime/` is Apache 2.0.
