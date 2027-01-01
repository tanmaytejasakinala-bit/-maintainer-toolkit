# Maintainer Toolkit v0.4.0

A multi-repository maintenance dashboard, available offline as a static HTML report. Node.js 22 or newer is required.

- Compare up to 20 local repository checkouts or existing maintenance-report JSON files.
- View repository file-presence checks, direct dependency inventory coverage and supplied issue/PR snapshots.
- Represent missing, unobserved and unreported evidence separately; do not infer security, popularity, or eligibility.
- HTML is self-contained, responsive and contains no scripts or external assets. JSON and Markdown exports are available for automation.
- The release includes a downloadable HTML demo generated from the toolkit checkout and a fictional fixture, not independent adoption.

Verification: regression tests and CLI/package smoke checks on Node.js 22 and 24; isolated desktop and mobile Chromium smoke checks; extracted archive and dashboard demo checksum verification before publication. Browser check screenshots are archived in CI. Other browsers and assistive technologies have not been independently tested.

Download the CLI archive and checksum, or open MAINTENANCE-DASHBOARD-DEMO.html. See the [dashboard guide](https://github.com/tanmaytejasakinala-bit/-maintainer-toolkit/blob/v0.4.0/docs/dashboard.md). The package is not published to npm; the project remains pre-1.0.
