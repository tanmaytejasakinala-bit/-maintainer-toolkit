# Maintainer Toolkit

A zero-dependency Node.js command-line tool for maintainers who need a quick, read-only picture of repository hygiene and the issue/PR queue. It produces actionable observations, not an artificial popularity or quality score.

## Quick start
Requires Node.js 22 or newer. From the project directory:

```sh
npm test
node bin/maintainer-toolkit.mjs audit .
node bin/maintainer-toolkit.mjs audit . --require readme,license,tests --format json
node bin/maintainer-toolkit.mjs triage --snapshot examples/snapshot.json --format markdown
node bin/maintainer-toolkit.mjs triage --repo owner/name --pages 2 --stale-days 30
```

The supplied snapshot is fictional. The local audit and snapshot triage work offline. Live triage makes bounded GET requests to GitHub's REST API only. No issues, PRs, or files are modified. For public repositories, no token is necessary; an optional GITHUB_TOKEN environment variable can increase rate limits or authorize access. Prefer a least-privilege read-only token and never place it in commands or commit it.

## GitHub Actions integration

Run the audit automatically on your own repository using the [composite action setup guide](docs/github-action.md). Advisory mode is the default; select required checks explicitly. The integration does not request a token or modify your files.

## Dependencies and maintenance reports

Use the [dependency and maintenance report guide](docs/dependency-report.md) to inventory direct npm dependencies, distinguish lockfile evidence from unknown metadata, optionally compare public npm latest versions, and combine repository audit, dependency and offline issue/PR outputs. No package installation or vulnerability assessment is performed.

## Multi-repository dashboard

Compare multiple local checkouts or previously generated maintenance reports in a single offline HTML dashboard. See the [dashboard guide](docs/dashboard.md) for usage, privacy and evidence limitations.

## Commands

- **audit**: detects conventional maintenance files, CI workflows and test paths. Presence is not proof that documentation is good, tests pass, or a license is legally appropriate. A truncated scan cannot reliably report missing paths. The issue-template check excludes GitHub's chooser-only `.github/ISSUE_TEMPLATE/config.yml` from template evidence.
- **triage**: lists observations such as missing issue labels, unassigned issues, inactivity and draft/non-draft PRs. Each observed signal includes a concrete suggested human-review step in text, Markdown and JSON (`nextSteps`). It does not decide that stale issues should be closed or that a PR is ready to merge.
- **--format**: text (default), markdown or JSON.
- **--require**: comma-separated audit check IDs (use --help or JSON output to inspect available checks). Exit 1 if any required check is not present. Invalid usage, inaccessible data or request failure exits 2. Otherwise exits 0.

Live triage defaults to two pages each of issues and PRs, capped at five pages by option. Large queues can be incomplete. Use the reported completeness flags. GitHub rate limits may require retrying later; no retries are performed automatically. Issue bodies and comments are not part of the output. Review status is not fetched. Treat issue/PR titles and any private repository report as potentially sensitive.

### Offline snapshots
Provide a JSON object with repository, asOf (ISO date/time), issues and pullRequests arrays. Items have a unique positive number, title, state, updated_at, and optional labels, assignees and (for PRs) draft. Omitted or malformed metadata (including mixed valid/invalid array entries) is treated as unknown (`null`) rather than empty; genuine empty arrays remain distinct. See examples/snapshot.json for a reproducible example.

## Observed maintainer use

See the [AdaptEd case study](docs/adapted-case-study.md) for a real maintainer-side triage example and documented action. This is not independent adoption.

## Development and feedback
See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and the [maintenance guide](docs/maintenance.md). The package is not published to npm. Verified distributions, when available, are attached to the repository's [GitHub Releases](https://github.com/tanmaytejasakinala-bit/-maintainer-toolkit/releases). The project remains pre-1.0; command behavior and report schema may evolve. Feedback from actual maintainers is welcome, especially false positives and workflow gaps.

Licensed under MIT.
