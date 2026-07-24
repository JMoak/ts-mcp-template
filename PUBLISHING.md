# Publishing roadmap

This repo currently depends on sibling checkouts (`file:../vibrissa`, `tdd-dsl` on PATH).
That works for local dev and CI (which clones the siblings), but it has costs:

- Dependabot's npm updates can't resolve `file:../vibrissa` in its clone, so its
  lockfile-refresh runs may error (accepted for now — see `.github/dependabot.yml`).
- Anyone using this template must recreate the sibling layout before `npm install` works.
- CI needs the extra checkout + build steps for vibrissa.

Publishing the tooling removes all three. This doc is the plan.

## What needs publishing

| Package | Ecosystem | Status | Target name |
|---|---|---|---|
| vibrissa | npm | Not published (`vibrissa` is free on npm) | `vibrissa` or `@rosavera/vibrissa` |
| tdd-dsl | PyPI | Not published | `tdd-dsl` (per `pyproject.toml`) |
| tdd-dsl npm wrapper | npm | Not published; already scoped | `@rosavera/tdd-dsl` |
| ts-mcp-template | npm (optional) | Template repo; publish is optional | — |

**Naming decision to make first:** the tdd-dsl wrapper already uses the `@rosavera`
scope. Decide whether vibrissa goes bare (`vibrissa`) or scoped (`@rosavera/vibrissa`)
before anything ships — renames after publish are painful. Scoped keeps the family
together and avoids future name-squatting concerns; bare is shorter in docs.

## 1. vibrissa (highest value — unblocks this repo)

Package metadata is already in decent shape (`bin`, `files`, MIT license). Remaining:

- [ ] Decide bare vs. `@rosavera/` scoped name (see above)
- [ ] Add `repository`, `homepage`, `bugs`, `description`, `keywords` to package.json
- [ ] Add `prepublishOnly: "npm run build"` so a stale/missing `dist/` can't ship
- [ ] Verify `npm pack --dry-run` contains exactly `dist`, `bin`, `schema`, README, LICENSE
- [ ] Smoke-test the packed tarball in a scratch dir: `npm i ./vibrissa-*.tgz && npx vib --help`
- [ ] Set up npm auth — prefer **trusted publishing (OIDC)** from GitHub Actions over a
      long-lived token
- [ ] Add a tag-triggered release workflow: build → test → `npm publish --provenance`
- [ ] Pick a versioning flow (manual `npm version` + tag is fine at this size;
      release-please/changesets if cadence picks up)
- [ ] Publish `0.1.0`

### Then, in this repo (ts-mcp-template)

- [ ] Swap `"vibrissa": "file:../vibrissa"` → published version (e.g. `"^0.1.0"`)
- [ ] Delete `scripts/ensure-vibrissa-build.cjs` and the `postinstall` hook
- [ ] Simplify `.github/workflows/ci.yml`: drop the vibrissa checkout + build steps
      and the `working-directory` indirection
- [ ] Update README (remove the sibling-layout requirement from Quick start)
- [ ] Remove the Dependabot caveat — npm updates will work from then on
- [ ] Local dev against an unpublished vibrissa still works via `npm link ../vibrissa`
      or a temporary `overrides` entry — document whichever in the README

## 2. tdd-dsl (PyPI + npm wrapper)

Lower urgency: CI never runs it, and the emitted JSON cases are committed. Publishing
mainly helps contributors who author `.tdd` contracts.

- [ ] PyPI: confirm `tdd-dsl` name availability; fill out `pyproject.toml` metadata
      (readme, license, urls, classifiers); build with `python -m build`;
      publish via GitHub Actions trusted publishing (PyPI supports OIDC too)
- [ ] npm wrapper `@rosavera/tdd-dsl`: decide whether it bundles the tool or shells out
      to an installed Python package; publish after the PyPI package exists
- [ ] Update this repo's README `contracts:emit` section to point at the published
      install (`pipx install tdd-dsl` or `npx @rosavera/tdd-dsl`)

## 3. ts-mcp-template itself (optional)

The repo is a GitHub template — cloning is the distribution model, and forks publish
under their own names, so an npm publish of the template is **not required**. What is
worth adding:

- [ ] A reference release workflow (tag-triggered, `npm publish --provenance`,
      possibly `--dry-run` by default) so forks flip one switch to get releases
- [ ] If we ever want `npx ts-mcp-template` scaffolding, that's a separate
      create-* style package — out of scope for now

## Suggested order

1. Naming decision (`@rosavera/` scope or bare)
2. vibrissa publish → follow-up cleanup PR in this repo (biggest payoff, removes the
   Dependabot caveat and the sibling-checkout requirement)
3. Reference release workflow in this template
4. tdd-dsl PyPI + wrapper, when contract authoring becomes a shared workflow
