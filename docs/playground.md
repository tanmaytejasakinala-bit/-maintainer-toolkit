# Browser audit playground

Download the self-contained `MAINTAINER-TOOLKIT-PLAYGROUND.html` from [GitHub Releases](https://github.com/tanmaytejasakinala-bit/-maintainer-toolkit/releases/latest), open it in a browser, and toggle fictional maintenance files. The demo runs the source repository's actual `auditPaths()` function. Simulating an incomplete scan distinguishes absent files from unobserved files. The HTML is self-contained; no network requests or user data are needed for the simulation. External GitHub links only navigate when clicked.

For a developer preview, run:

```sh
npm run build:demo
```

Open `dist/demo/index.html`. A provided CI browser smoke test checks desktop and mobile layouts, all nine checks, partial-scan behavior, reset, and lack of outgoing network requests. The release build includes the identical self-contained HTML pattern and a SHA-256 checksum.

## Optional GitHub Pages hosting

Repository administrators can enable GitHub Pages with Settings → Pages → Build and deployment → Source: GitHub Actions. After that, run the `Deploy audit playground` workflow from Actions. It builds from main and deploys only the public fictional demo. Pages hosting is separate from the downloadable release; the release remains usable without hosting. Do not publish reports from private repositories.

The demo is not a popularity score, security assessment, or evidence of independent adoption.
