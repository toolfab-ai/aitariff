# Publishing `@toolfab-ai/aitariff-mcp`

This guide covers how the MCP server package (`@toolfab-ai/aitariff-mcp`, in `packages/mcp`) is released to npm, and how users and agents run it.

## Release process

Releases are tag-driven. The `.github/workflows/publish-mcp.yml` workflow runs on tags matching `mcp/v*`.

1. Update `version` in `packages/mcp/package.json` and add an entry to `CHANGELOG.md`. Merge to `trunk` through a reviewed PR.
2. Create and push the tag, using the same version as `package.json`:
   ```bash
   git tag mcp/vX.Y.Z
   git push origin mcp/vX.Y.Z
   ```
3. The workflow checks out the tag and then:
   - Verifies that the tag version (`X.Y.Z`) equals the `version` in `packages/mcp/package.json`. A mismatch fails the run before anything is published.
   - Installs dependencies with `pnpm install --frozen-lockfile`.
   - Builds `@aitariff/core`, typechecks and tests `@toolfab-ai/aitariff-mcp`.
   - Builds the bundled distribution (`packages/mcp/dist/index.js`).
   - Runs `pnpm pack --dry-run` to show the published file list.
   - Publishes with `pnpm publish --provenance --access public --no-git-checks`.

`workflow_dispatch` runs the build, typecheck, test, and pack dry-run from the Actions tab, but it never publishes. Publishing happens only on `mcp/v*` tag pushes.

The release steps above require explicit approval of the release. Do not create tags or bump versions outside an approved release.

## Decoupled tags on trunk

The web app and the MCP server are released independently:

| Artifact | Tag pattern | Workflow |
|---|---|---|
| Web app (GitHub Pages) | `v*` | `.github/workflows/deploy.yml` |
| MCP server (npm) | `mcp/v*` | `.github/workflows/publish-mcp.yml` |

The `v*` pattern does not match `mcp/v*`, so an MCP tag never deploys Pages, and a web tag never publishes to npm. Both workflows can run from the same `trunk` commit.

## Required credentials

Publishing needs one of the following:

- **Token (current setup):** add a repository secret named `NPM_TOKEN` (Settings → Secrets and variables → Actions). It must be an npm automation token with publish rights for the `@toolfab-ai` scope. The workflow passes it as `NODE_AUTH_TOKEN`.
- **OIDC trusted publishing (preferred once configured):** on npmjs.com, set up a trusted publisher for `@toolfab-ai/aitariff-mcp` pointing at the `toolfab/aitariff` repository and the `publish-mcp.yml` workflow. The workflow already has `id-token: write` and `--provenance`, so the token can then be dropped. The `NPM_TOKEN` env var can be removed from the publish step at that point.

`--provenance` requires the `id-token: write` permission, which the workflow already sets.

## Running the server

The published package exposes the `aitariff-mcp` binary, which runs the MCP server over stdio.

Run it directly:

```bash
npx -y @toolfab-ai/aitariff-mcp
```

Agent configuration (for example, in an MCP client's `mcpServers` config):

```json
{
  "mcpServers": {
    "aitariff": {
      "command": "npx",
      "args": ["-y", "@toolfab-ai/aitariff-mcp"]
    }
  }
}
```

From a source checkout:

```bash
pnpm --filter @toolfab-ai/aitariff-mcp build
node packages/mcp/dist/index.js
```

The bundle inlines `@aitariff/core` and includes a single `#!/usr/bin/env node` line, so it runs directly with Node 22 or later.

## Verifying a release locally

```bash
pnpm install --frozen-lockfile
pnpm --filter @aitariff/core build
pnpm --filter @toolfab-ai/aitariff-mcp typecheck
pnpm --filter @toolfab-ai/aitariff-mcp test
pnpm --filter @toolfab-ai/aitariff-mcp build
cd packages/mcp && pnpm pack --dry-run
```
