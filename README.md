# ts-mcp-template

Latest-greatest TypeScript MCP server template: extractable tools, Vitest unit tests, Vibrissa protocol tests, stdio + optional HTTP.

Use this as the starting point for new MCP servers. Clone → implement tools → ship with the same two-layer test gate as [chrono-mcp](https://github.com/JMoak/chrono-mcp).

## Stack

| Layer | Tooling |
|-------|---------|
| Runtime | Node ≥ 22, TypeScript (strict), MCP SDK, Zod |
| Lint/format | Biome |
| Unit tests | Vitest (handler logic) |
| Protocol tests | [Vibrissa](https://github.com/JMoak/vibrissa) (`vib run`) |
| Transports | stdio (default) + HTTP (`MCP_TRANSPORT=http`) |
| Inspector | `npm run inspector` |

**CI does not install Python or tdd-dsl.** Protocol cases are committed JSON. Optionally regenerate them locally with [tdd-dsl](https://github.com/JMoak/tdd-dsl).

## Quick start

```bash
# Prefer: GitHub → Use this template
git clone https://github.com/JMoak/ts-mcp-template.git my-mcp-server
cd my-mcp-server

# Local sibling layout expected for Vibrissa during development:
#   ../vibrissa  (built checkout)
npm install
npm run build
npm test
npm run test:mcp
```

Run the server:

```bash
node dist/cli.js
# or HTTP:
npm run start:http
```

Inspector:

```bash
npm run inspector
# → http://localhost:6274
```

## Project layout

```text
src/
  cli.ts                 # stdio / HTTP entry
  index.ts               # createServer() factory
  tools/
    echo.ts              # tool schema + handler (copy this pattern)
    echo.test.ts         # Vitest units against the real handler
tests/
  contracts/echo.tdd     # optional tdd-dsl source of truth
  integration/vibrissa/cases/*.json   # committed Vibrissa cases (CI)
vibrissa.json
.github/workflows/ci.yml
```

## Testing layers

### Unit — Vitest

```bash
npm test
```

Tests import `handleEcho` / tool defs directly. Keep I/O and protocol concerns out of this layer.

### Protocol — Vibrissa

```bash
npm run build
npm run test:mcp
```

`vibrissa.json` spawns `node dist/cli.js` and asserts MCP `tools/call` results from committed cases under `tests/integration/vibrissa/cases/`.

### Optional authoring — tdd-dsl

If `tdd-dsl` is on your PATH:

```bash
npm run contracts:emit
```

That regenerates Vibrissa JSON from `tests/contracts/echo.tdd`. Commit the JSON; CI never runs the emitter.

## Adding a tool

1. Create `src/tools/my-tool.ts` with Zod schema, `Tool` export, and `handleMyTool`.
2. Register it in `src/index.ts` (`ListTools` + `CallTool` switch).
3. Add `src/tools/my-tool.test.ts` Vitest coverage.
4. Record or author Vibrissa cases (`vib record` or extend `tests/contracts/*.tdd` + `contracts:emit`).
5. Keep CI green: lint → unit → build → `test:mcp`.

## CI

GitHub Actions checks out this repo and [vibrissa](https://github.com/JMoak/vibrissa) as siblings (`file:../vibrissa`), builds Vibrissa, then runs:

1. `npm run lint`
2. `npm test`
3. `npm run build`
4. `npm run test:mcp`

No publish job — fork/template repos usually publish under their own package name.

## License

MIT
