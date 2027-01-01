# Run an audit in GitHub Actions

The composite action runs the same zero-dependency local audit in a checked-out repository. It does not need a token, change files in the repository, or make GitHub API requests. It writes Markdown to the job log and, if available, the job summary.

Use an Ubuntu runner with Node.js 22 or newer. The following workflow uses the v0.4.1 version tag. For stronger supply-chain pinning in production, use the reviewed full commit SHA that the release tag identifies.

```yaml
name: Maintenance audit
on:
  pull_request:
  push:
permissions:
  contents: read
jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          persist-credentials: false
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - uses: tanmaytejasakinala-bit/-maintainer-toolkit@v0.4.1
        with:
          required-checks: readme,license,tests
```

## Inputs

| Input | Default | Meaning |
| --- | --- | --- |
| mode | audit | audit (optional enforcement) or report (combined offline advisory inventory) |
| directory | . | Relative folder within the checked-out workspace, e.g. packages/widget |
| required-checks | empty | Advisory by default; enforce only the comma-separated check IDs you select |
| max-entries | 20000 | Limit entries scanned, from 1 to 100000 |

A missing or unobserved required check fails the workflow (exit 1); invalid input or inaccessible scan targets fail (exit 2). With no required checks, missing files remain advisory. A complete audit is still a file-presence check, not proof of project quality or security. The action rejects directory traversal and does not follow symlink paths outside the workspace. GitHub Actions CI verifies the integration on Ubuntu. Other runner platforms are not claimed tested.

If the action saves time or produces misleading results, please report a concrete example in the project's issue tracker. Do not share private paths or credentials.

## Scheduled advisory report

The new report mode can generate a weekly job summary with no write permissions or registry requests. Use v0.4.1 or a reviewed commit from that release; report mode was introduced in v0.3.0. For a public repository, a workflow can explicitly opt into a weekly UTC cron schedule and pass mode: report. The toolkit itself includes a [weekly report workflow](../.github/workflows/weekly-maintenance.yml) as a copyable example, with contents: read permissions and no automated issue comments. Do not include required-checks with report mode. See [dependency reports](dependency-report.md) for scope and limitations.
