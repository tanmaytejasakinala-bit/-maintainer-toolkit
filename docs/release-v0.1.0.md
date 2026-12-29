# Maintainer Toolkit v0.1.0

Initial public release of the original read-only toolkit. Node.js 22 or newer is required. This release is intended for practical experimentation with maintainer workflows; the command and JSON schema are pre-1.0 and may change.

Highlights:
- Repository maintenance-file audit with explicit required checks.
- Deterministic offline issue and PR triage; read-only bounded public GitHub API retrieval.
- Text, Markdown and JSON reports, actionable observations and transparent partial-scan indicators.
- A documented maintainer-side AdaptEd case study.

Verification: the release workflow must pass the Node.js 22 and 24 test matrix, audit and synthetic snapshot smoke checks, and unpack/run the package before publishing. The archive is accompanied by a SHA-256 checksum. This is not a security certification or evidence of independent user adoption.

Download the .tgz and SHA256SUMS.txt, verify the checksum, extract it or install locally using npm, and run the CLI. No npm registry publication is performed. Live API access may be rate limited; review state, urgency and mergeability are not inferred. Please use public or synthetic examples when reporting defects.

MIT licensed.
