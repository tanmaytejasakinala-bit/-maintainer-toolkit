# Maintainer Toolkit v0.2.0

This feature release makes the repository maintenance audit usable directly in a GitHub Actions workflow, with no token or npm installation required. Use Node.js 22 or newer.

- New composite action: `tanmaytejasakinala-bit/-maintainer-toolkit@v0.2.0`. See the [setup guide](https://github.com/tanmaytejasakinala-bit/-maintainer-toolkit/blob/v0.2.0/docs/github-action.md).
- Advisory audit mode by default; explicitly selected required checks can fail CI, including on truncated scans.
- Rejects attempts to scan outside the checked-out workspace. Writes Markdown to the job log and available job summary.
- Fixes a false positive involving GitHub's issue-template chooser configuration, based on external AI-assisted static feedback. See [issue #6](https://github.com/tanmaytejasakinala-bit/-maintainer-toolkit/issues/6) and [PR #7](https://github.com/tanmaytejasakinala-bit/-maintainer-toolkit/pull/7).
- The action was verified in the separate [AdaptEd repository](https://github.com/tanmaytejasakinala-bit/adapted-ai-tutor/pull/6), a maintainer-side cross-repository example, not independent adoption.

Verification: the release workflow runs regression tests and smoke checks on Node.js 22 and 24, verifies the composite action on the release commit, and verifies the CLI distribution archive and checksum before publication. The release archive is for local CLI use, while the composite action is fetched from the version tag. No npm registry publication is performed.

Limitations: Ubuntu runners are verified; other runner operating systems are not claimed tested. File presence alone does not establish security, quality, adoption, or compliance. The project remains pre-1.0.
