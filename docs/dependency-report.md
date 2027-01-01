# Dependency inventory and combined maintenance reports

The toolkit reads direct dependency declarations from a root npm package.json and matching package-lock.json v2/v3. It does not install packages, execute lifecycle scripts, read .npmrc, follow manifest/lockfile symlinks, inspect private registries, or mutate files. Missing or mismatched metadata is reported as unknown.

## Offline commands

```sh
node bin/maintainer-toolkit.mjs dependencies examples/npm-project --format markdown
node bin/maintainer-toolkit.mjs report . --snapshot examples/snapshot.json --format markdown
node bin/maintainer-toolkit.mjs report . --format json
```

The bundled npm project is a fictional fixture. A combined report contains the file-presence audit, dependency inventory when a root package.json exists, and optional issue/PR triage when you supply a snapshot. It does not fetch remote data. JSON reports use null for sections or registry counts that were not supplied or checked, rather than treating them as clean.

## Optional public npm registry comparison

```sh
# Only run on projects containing public dependency names.
node bin/maintainer-toolkit.mjs dependencies /path/to/public/project --registry --max-lookups 10 --format json
```

Opting in sends eligible direct package names to the public npm registry using bounded GET requests. Do not use this option on private or internal package names. Requests do not carry tokens; no custom registry or redirect is followed. A maximum of 20 unique names is allowed, with a five-second timeout and a bounded response per request. Failed, limited and omitted lookups stay distinct from successful results.

The latest registry version may be outside the declared version range; a newer major version is not a recommendation to upgrade without testing. Comparisons are conservative: only exact stable version numbers are ordered. Prereleases, aliases, workspaces, git/file/URL specifications and ambiguous lock evidence do not produce an inferred update. The latest registry version's deprecation marker is advisory, not proof that the project's locked version is deprecated.

## What it does not do

This is a direct dependency inventory, not a vulnerability scanner, dependency resolver, SBOM, or security certification. It does not inspect transitive dependencies, infer installed versions, parse all npm range syntax, resolve monorepo workspaces, or support non-npm lockfiles. Use your existing package-management and advisory tooling for security and compatibility decisions. No lockfile is generated automatically.

## GitHub Actions

Set the composite action's mode to report for a combined offline file audit and dependency inventory in the job summary. This mode does not enforce required checks; use the default audit mode for enforcement. See the [integration guide](github-action.md). With read-only permissions, a scheduled workflow can produce a weekly report without posting issues or comments.
