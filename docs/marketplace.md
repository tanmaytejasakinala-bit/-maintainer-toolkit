# GitHub Actions Marketplace readiness

The repository contains one composite action at its root (`action.yml`), an MIT license, branding, a focused description, versioned releases, test coverage and a copyable workflow. The proposed action name is **Maintainer Toolkit by Tanmay Teja**. Marketplace must confirm name availability.

## Proposed listing

- Primary category: Code quality (or the closest currently available category).
- Secondary category: Utilities (optional, if offered).
- Summary: Read-only repository maintenance audits and npm dependency inventory reports. Run checks locally in GitHub Actions; choose explicit enforcement or advisory mode.
- Usage: Node.js 22+, Ubuntu runner; no write permission or secret required. See [the action guide](github-action.md).
- Limits: The audit detects files, not actual test quality, security vulnerabilities or popularity. Combined report only inventories root direct npm declarations. No issues or pull requests are changed.

## Owner publication checklist

1. Open [the root action metadata](https://github.com/tanmaytejasakinala-bit/-maintainer-toolkit/blob/main/action.yml) and the verified release.
2. Use GitHub's Marketplace release UI. Confirm the action name and category availability, and fix any metadata validation warnings.
3. Review the GitHub Marketplace Developer Agreement; only the owner should accept it.
4. Opt in to Marketplace publishing for the verified release (or a separately verified version if GitHub requires a new one). Verify the listing and version link afterward.

See [GitHub's official action publication guide](https://docs.github.com/en/actions/how-tos/create-and-publish-actions/publish-in-github-marketplace). No terms have been accepted and no Marketplace listing or registry publication is claimed by this repository's readiness documentation.
