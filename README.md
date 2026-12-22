<h1 align="center">
  <a href="https://github.com/GTworx/PixelBattles">
    <img src="webview-ui/public/banner.png" alt="PIXEL BATTLES — Replay History. Then Rewrite It.">
  </a>
</h1>

<h2 align="center">The most playful way to replay history's great battles</h2>

<div align="center">

[![version](https://img.shields.io/github/package-json/v/GTworx/PixelBattles?color=0183ff&style=flat)](CHANGELOG.md)
[![stars](https://img.shields.io/github/stars/GTworx/PixelBattles?logo=github&color=0183ff&style=flat)](https://github.com/GTworx/PixelBattles/stargazers)
[![license](https://img.shields.io/github/license/GTworx/PixelBattles?color=0183ff&style=flat)](LICENSE)

</div>

<div align="center">
<a href="https://pixelbattles.sooezy.academy/">🎮 Play it now</a> • <a href="#getting-started">🚀 Getting Started</a> • <a href="#the-battles">⚔️ Battles</a> • <a href="battles/index.md">📖 Battle Wiki</a> • <a href="#the-agent-office">🏢 Agent Office</a> • <a href="CONTRIBUTING.md">🤝 Contributing</a> • <a href="CHANGELOG.md">📋 Changelog</a>
</div>

<br/>

PixelBattles replays historical battles as pixel art. Pick one, press **Simulate**, and watch the armies march, charge and break the way the sources describe. Then open the war-room chat, give different orders in plain language, and see whether history holds.

**[Play it in your browser](https://pixelbattles.sooezy.academy/)** — nothing to install.

It comes with fifteen scenarios, from Marathon to the Second World War, each backed by a wiki page that lists its sources.

The same app also contains the **agent office** the project grew out of: a pixel-art office where your Claude Code terminals become animated characters. See [The Agent Office](#the-agent-office).

![The Battle of Cannae in PixelBattles: the Carthaginian crescent folding around the Roman centre](docs/images/battle-simulator.png)

## Features

- **Historical replay** — each battle plays through its recorded phases, and unit strengths and morale follow the historical outcomes
- **What-if mode** — your first accepted order takes the battle off the record; from then on the combat rules decide
- **War-room chat** — ask why a flank collapsed, or order the cavalry to charge it; an LLM running on [Ollama](https://ollama.com) turns your words into unit orders
- **Pixel armies** — infantry, archers, cavalry, chariots, elephants, artillery, ships, tanks and aircraft on terrain maps, with soldiers dressed for their army and era, and period flags
- **Sound and effects** — bugles, drums, hooves, volleys, smoke and fire that match the era, all synthesized in the browser
- **Battle wiki** — linked pages on the battles, their commanders, and the tactics and weapons involved
- **Works on phones** — swipe between the map and the war room, or turn the phone sideways for a full-screen battle

## The Battles

<p align="center">
  <img src="webview-ui/public/characters.png" alt="Pixel Battles warriors: a Greek hoplite, a Roman legionary, an English longbow archer, a knight, an Ottoman janissary and a French line infantryman" width="336" height="84" style="image-rendering: pixelated;">
</p>

| Battle                                                           | Year      | Victor                          |
| ---------------------------------------------------------------- | --------- | ------------------------------- |
| [Battle of Marathon](battles/wiki/battles/marathon.md)           | 490 BCE   | Athens & Plataea                |
| [Battle of Thermopylae](battles/wiki/battles/thermopylae.md)     | 480 BCE   | Achaemenid Empire (Persia)      |
| [Battle of Gaugamela](battles/wiki/battles/gaugamela.md)         | 331 BCE   | Macedonia & the Hellenic League |
| [Battle of Cannae](battles/wiki/battles/cannae.md)               | 216 BCE   | Carthage                        |
| [Battle of Hastings](battles/wiki/battles/hastings.md)           | 1066      | Normans                         |
| [Battle of Manzikert](battles/wiki/battles/manzikert.md)         | 1071      | Seljuk Empire                   |
| [Battle of Ankara](battles/wiki/battles/ankara.md)               | 1402      | Timurid Empire                  |
| [Battle of Agincourt](battles/wiki/battles/agincourt.md)         | 1415      | England                         |
| [Fall of Constantinople](battles/wiki/battles/constantinople.md) | 1453      | Ottoman Empire                  |
| [Battle of Preveza](battles/wiki/battles/preveza.md)             | 1538      | Ottoman Empire                  |
| [Battle of Waterloo](battles/wiki/battles/waterloo.md)           | 1815      | Seventh Coalition               |
| [World War I](battles/wiki/battles/world-war-i.md)               | 1914–1918 | Entente                         |
| [The Pacific War](battles/wiki/battles/pacific-war.md)           | 1937–1945 | Allies                          |
| [World War II in Europe](battles/wiki/battles/world-war-ii.md)   | 1939–1945 | Allies                          |
| [Battle of Stalingrad](battles/wiki/battles/stalingrad.md)       | 1942–1943 | Soviet Union                    |

## Requirements

- Node.js 20 or later
- Windows, Linux, or macOS
- **War-room chat (optional):** [Ollama](https://ollama.com), locally or in the cloud. Battles play without it.
- **Agent office (optional):** [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) installed and configured
- **VS Code extension (optional):** VS Code 1.105.0 or later

## Getting Started

PixelBattles is not on npm or the VS Code Marketplace yet, so build it from source:

```bash
git clone https://github.com/GTworx/PixelBattles.git
cd PixelBattles
npm install
npm run build
node dist/cli.js
```

The CLI picks a free local port and prints a URL. Open that URL, choose a battle and press **Simulate**.

### Controls

- **Simulate / Pause** — the toolbar button or **Space**; speeds run from 0.5× to 4×
- **Jump to a phase** — click the phase bar; this restarts the historical replay from that point
- **Inspect a unit** — click it to see its strength, morale, orders and commander
- **Refer to a unit or tile in the chat** — use **+ mention in chat** on a selected unit, or right-click the map to insert a tile
- **HISTORICAL / WHAT-IF** — the badge shows whether the battle still follows the record; **Restart** returns to the historical deployment

### War-room chat

The chat uses your local Ollama. Start Ollama and pull the default model once:

```bash
ollama pull qwen3.8:latest
```

Set `PIXEL_BATTLES_OLLAMA_MODEL` or `PIXEL_BATTLES_OLLAMA_URL` before starting the CLI to use a different model or address. The chat only works from the tokened URL the CLI prints.

Questions leave the battle alone. Accepted orders take effect at once, and each order is listed with ✓, or ✗ and the reason it was refused.

### Host it on Netlify

The repository deploys to Netlify as-is: `netlify.toml` runs `npm run build:static` and publishes `dist/webview`. Netlify serves files only, so the hosted site is the Battle Simulator alone — battle selector, maps, simulation, sound and flags. The Claude agent office, terminals and hooks need the PixelBattles server and are not part of it.

**War-room chat on Netlify (Ollama Cloud).** Set these in Netlify → Site configuration → Environment variables, then redeploy:

| Variable         |                                                                                                                                                                                                                |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `OLLAMA_API_KEY` | Required. An API key from [ollama.com/settings/keys](https://ollama.com/settings/keys). It stays in the Netlify Function (`netlify/functions/battle-chat.mts`) and never reaches the browser.                  |
| `OLLAMA_MODEL`   | Optional. A cloud model name without the `-cloud` suffix, from [ollama.com/search?c=cloud](https://ollama.com/search?c=cloud). Default `gpt-oss:120b` (Ollama Cloud has no Qwen model at the time of writing). |

The function answers `/api/battles/chat`, builds the war-room prompt from the battle files itself, only accepts requests from your site, and caps message size and reply length, so the key can't be used as a general-purpose proxy. Replies are streamed so slow answers don't hit Netlify's function time limit. Anyone who can open the site can still chat and spend your Ollama Cloud quota.

**Without a key**, the chat falls back to **your own Ollama**: the page in your browser talks to `http://localhost:11434` on your computer (Netlify's servers can't reach it, your browser can). To allow it once:

1. Let Ollama accept requests from your site. Set the environment variable `OLLAMA_ORIGINS` to your site's address and restart Ollama. On Windows (PowerShell):

   ```powershell
   setx OLLAMA_ORIGINS "https://your-site.netlify.app"
   ```

   Then quit Ollama from the tray and start it again. On macOS: `launchctl setenv OLLAMA_ORIGINS "https://your-site.netlify.app"`, then restart Ollama.

2. If the browser asks whether the site may access devices on your local network, allow it.

The ⚙ button in the chat panel sets the Ollama address and model (default `qwen3.8:latest`). Chrome, Edge and Firefox allow an `https` page to call `http://localhost`; Safari does not.

To try the static build locally: `npm run build:static`, then serve `dist/webview` with any static file server.

### Add a battle

A battle is one wiki page and one scenario file; no code changes are needed.

1. Write `battles/wiki/battles/<slug>.md` and `battles/scenarios/<slug>.json`, following [battles/SCHEMA.md](battles/SCHEMA.md). Maps are 48×30 tiles of terrain characters.
2. Validate the scenario and rebuild the wiki index:

   ```bash
   node scripts/validate-battles.mjs
   node scripts/build-battle-index.mjs
   ```

3. Append an entry to [battles/log.md](battles/log.md).

## The Agent Office

Click **Agent office** in the simulator's top bar to open it. The office turns the Claude Code agents in your terminals into characters who walk to their desks, type when they edit files, read when they search, and flag you when they need input. It runs in the browser from the CLI and as a VS Code extension; the Netlify site does not include it.

![The PixelBattles agent office](webview-ui/public/office.png)

- **One agent, one character** — every Claude Code terminal gets its own, animated by what the agent is doing
- **Speech bubbles and sounds** — see and hear when an agent finishes or needs permission
- **Sub-agents and Agent Teams** — sub-agents and Claude teammates appear as separate characters
- **Embedded terminal** — launch agents and type to them from the browser
- **Office layout editor** — design floors, walls, furniture, pets and named Areas

### In the browser

Start the CLI from the workspace whose Claude sessions you want to see:

```bash
cd /path/to/your/project
node /path/to/PixelBattles/dist/cli.js
```

Click **+ Agent** to open the Directory drawer, then click a Directory to launch Claude Code in it. **+ Directory** adds your own, and **Settings → Show Start Directory** lists the directory the CLI was started from. On a phone, tap the **+** card instead. Claude Code started in your own terminal is picked up too.

Useful options (`--help` lists them all):

```bash
node dist/cli.js --port 3100
node dist/cli.js --host 127.0.0.1 --port 3100
node dist/cli.js --no-terminal
```

The default bind address is `127.0.0.1`. Binding to `0.0.0.0` exposes the UI and WebSocket to the local network; do this only on a trusted network.

Open the URL the CLI prints - it carries a `?token=` for this server. Any browser can watch the office without it, but installing or removing hooks (which edits your agent tool's own settings file, like the `~/.claude/settings.json`), launching agents from the browser and attaching to their terminals are only offered to a session that has the token, so an untokened client on the network cannot approve or do any of it. Open the bare address instead and the hooks toggle in Settings is refused (reporting the actual install state rather than appearing to work) and the **+ Agent** button explains what it needs. Standalone keeps the same token across restarts (in `~/.pixel-battles/standalone-token`, readable only by you), so a bookmarked or home-screen URL keeps working — as long as the port stays the same too, which takes `--port` (the default port is picked fresh on every start).

Treat that URL as a secret: the token is a bearer capability, not proof of being local. Whoever holds it can approve the hook install from anywhere the server is reachable — so don't paste the URL into a shared channel, and note that it also lands in your browser history (the server's own request log redacts it).

Pass `--no-terminal` to disable the embedded terminal — watch agents without launching or attaching to them from the browser.

Copying from the embedded terminal is verbatim: Cmd+C (Mac), Ctrl+C or Ctrl+Shift+C with a selection (Windows, Linux), the browser's Copy, and the **Copy** button on a phone copy exactly what is on screen. Claude Code wraps long prose into lines indented two spaces; to copy such a passage as flowing text instead, select it and press **Alt+C** (**Option+C** on a Mac), or tap **Copy as text** on a phone. On a phone opened over plain `http://` (a LAN address), the paste key asks for the text in a prompt, since the page cannot read the clipboard there.

### In VS Code

Press **F5** in this repository to launch the Extension Development Host, or [build and install a `.vsix`](CONTRIBUTING.md#build-and-install-the-packaged-extension-locally). Then open the **PixelBattles** panel beside the terminal and click **+ Agent** to choose a Directory. Turn on **Settings → Show Workspace Folders** to list your workspace folders there.

To use Claude with `--dangerously-skip-permissions`, turn on **Settings → Skip Permissions**. It stays on for every agent launched from that host until you turn it off. Only use this when you accept the security implications.

PixelBattles also detects Claude sessions started outside the extension. Turn on **Settings → Watch All Sessions** to include sessions from other workspaces.

### Running the extension and standalone together

The extension and standalone CLI can run at the same time. Each server registers under `~/.pixel-battles/servers/`; the hook script sends events to all active registrations. VS Code and standalone keep separate agents, seats, and settings while using the shared office layout.

Stop a standalone server with **Ctrl+C**. It removes only its own registration.

### Customizing the office

Click **Layout** to edit the office:

- Paint floor patterns and walls, with color and contrast controls.
- Place, rotate, recolor, select, and remove furniture.
- Paint auto-tiling carpets and customize their main and accent colors.
- Add animated pets; click a pet in the office to interact with it.
- Create named **Areas**, paint their tiles, and assign Directories to them (agents launched in a Directory prefer seats in its Areas).
- Undo/redo changes, then import or export the complete layout as JSON.

Layouts can grow to 64×64 tiles by clicking the ghost border outside the current grid.

#### Office assets

Bundled furniture, floors, walls, carpets, characters, and pets live under `webview-ui/public/assets/`. Furniture manifests describe sprites, rotation groups, state groups, and animation frames.

Use **Settings → Add Asset Directory** to load external characters, pets, and furniture. See [docs/external-assets.md](docs/external-assets.md) for furniture directory structure and manifest details. The visual asset manager at `scripts/asset-manager.html` helps create furniture manifests.

## How It Works

### Battles

Each scenario holds a map, two armies and a list of phases with orders and recorded outcomes. In a historical replay, units carry out those orders while their strength and morale move toward the recorded numbers. Once you change the battle, the recorded outcomes stop applying: frontage, terrain, charges, flank attacks, encirclement and morale decide the fighting. Units you have not commanded keep following the script while their targets are still in the fight.

The chat sends the model the battle's map, its wiki page and the current state of the simulation, and gets back a reply plus a list of orders.

### Agent office

The office uses two Claude Code detection paths:

- **Hooks mode** (default) — a hook script receives Claude events such as `SessionStart`, `PreToolUse`, `PermissionRequest`, and `Stop`. It discovers active PixelBattles servers and sends authenticated events to each one.
- **Heuristic mode** (fallback) — when hooks are unavailable, the runtime infers agent status by scanning Claude's JSONL session transcripts under `~/.claude/projects/`. Transcripts are also read in hooks mode for details not present in an event.

The Claude provider normalizes both sources into a shared `AgentEvent` model. `AgentRuntime` updates the central state store, and the active transport sends typed messages to the React webview. The office renders through Canvas 2D with pathfinding and character state machines.

PixelBattles does not modify Claude Code. Its hook configuration and persistent data live under `~/.claude/` and `~/.pixel-battles/` respectively.

### Architecture

- **`battles/`** — the battle wiki, scenario files and their schema.
- **`core/`** — shared contracts: provider, adapter, transport and AsyncAPI messages, plus the war-room prompt.
- **`server/`** — Fastify server, battle API, agent runtime, persistence, Claude provider and standalone CLI.
- **`webview-ui/`** — React 19, Vite and Canvas 2D; the simulator lives in `src/battle/`, the office in `src/office/`.
- **`adapters/vscode/`** — the VS Code adapter: terminal, persistence, and webview bridge.
- **`netlify/`** — the hosted site's war-room chat function.

The extension and CLI are bundled with esbuild; the webview is built with Vite. Unit tests use Vitest and Node's test runner, and end-to-end coverage uses Playwright against VS Code and standalone.

## Development

Common checks:

```bash
npm run check-types
npm run lint
npm test
npm run e2e
```

`npm run build:static` writes to the same `dist/webview` folder as the normal build. Run `npm run build:webview` before using the CLI again.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the development workflow and [e2e/README.md](e2e/README.md) for the end-to-end suite.

### Hosted Test Reports

Build the combined Allure report locally and stage it for Vercel:

```bash
npm run test
npm run e2e
npm run e2e -- --attach-videos-on-success
npm run vercel:prepare
```

Use `npm run test:report` to build the combined report without preparing the Vercel output, then `npm run test:report:open` to serve it locally.

The staged output serves the combined `e2e`, `server`, and `webview` Allure report at `/reports/allure/`; it does not include a standalone webview preview. GitHub Actions creates a Vercel Preview deployment only for same-repository pull requests targeting `main`. The deploy job expects `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` secrets and skips fork pull requests.

## Troubleshooting

- **The war-room chat does not answer:** check that Ollama is running and the model is pulled, and that you opened the URL with its `?token=`.
- **There is no sound:** browsers only allow audio after a click. Press **Simulate**, and check that the toolbar does not say **Muted**.
- **There is no Agent office button:** `dist/webview` holds the static build. Run `npm run build:webview`.
- **Standalone will not start:** verify Node.js 20+, omit `--port` to choose a free port, or select another fixed port.
- **An agent is missing:** confirm **Settings → Instant Detection (Hooks)** is on and that the session belongs to the current workspace. Enable **Watch All Sessions** if needed.
- **The office looks disconnected:** open **Settings → Debug View** to inspect the server connection, transcript path, and latest agent data.

## Community & Contributing

Use [Issues](https://github.com/GTworx/PixelBattles/issues) to report bugs, suggest battles or correct the history. See [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request and read our [Code of Conduct](CODE_OF_CONDUCT.md) before participating.

## Credits

PixelBattles is built on [Pixel Agents](https://github.com/pixel-agents-hq/pixel-agents) by [Pablo De Lucca](https://github.com/pablodelucca) and its contributors. The characters are based on [JIK-A-4's Metro City](https://jik-a-4.itch.io/metrocity-free-topdown-character-pack) pack.

## License

PixelBattles is available under the [MIT License](LICENSE).
