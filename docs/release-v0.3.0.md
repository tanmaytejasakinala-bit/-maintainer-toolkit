# Maintainer Toolkit v0.3.0

A maintenance feature release with an offline npm dependency inventory and combined reports. Node.js 22 or newer is required.

- `dependencies` inventories direct npm declarations and matching root v2/v3 lockfile evidence.
- Optional `--registry` compares stable locked versions with public npm latest versions using bounded, read-only GET requests. Use only for public dependency names; failed and omitted lookups remain unknown. No installation or security vulnerability scanning is performed.
- `report` combines local repository audit, optional dependency inventory and an optional offline issue/PR snapshot.
- The reusable GitHub Action accepts `mode: report` for an advisory summary; the default audit mode still supports explicitly selected required checks.
- A weekly maintenance-report workflow runs without posting issues or comments or requesting write permissions.
- The [AdaptEd case study](https://github.com/tanmaytejasakinala-bit/-maintainer-toolkit/blob/v0.3.0/docs/adapted-case-study.md) includes observed lockfile evidence from a real public project under the same maintainer. This is internal use, not independent adoption.

The release workflow must run the regression suite on Node 22 and 24, verify audit and report modes, unpack and smoke-test the distribution, and verify its SHA-256 checksum before publication. Registry behavior is tested with synthetic responses; live registry results can vary. The package is not published to npm. The project remains pre-1.0.

See [dependency report usage and limitations](https://github.com/tanmaytejasakinala-bit/-maintainer-toolkit/blob/v0.3.0/docs/dependency-report.md) and the [GitHub Actions guide](https://github.com/tanmaytejasakinala-bit/-maintainer-toolkit/blob/v0.3.0/docs/github-action.md).
