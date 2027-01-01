# Case study: AdaptEd project triage

Observed on 2026-12-29 against the public repository [adapted-ai-tutor](https://github.com/tanmaytejasakinala-bit/adapted-ai-tutor). The toolkit's pure audit and triage functions processed actual GitHub repository tree and issue/PR data retrieved through an authorized GitHub connection. This was a maintainer-side validation, not independent adoption or an end-to-end live CLI network test.

## Observations and actions

- One open issue ([#4](https://github.com/tanmaytejasakinala-bit/adapted-ai-tutor/issues/4)), no open PRs at observation time.
- The issue had no labels or assignee. A maintainer added existing `help wanted` and `accessibility` labels because the issue explicitly requests volunteer feedback including keyboard navigation. No assignee was invented or automatically assigned; independent feedback is still outstanding.
- Repository audit found README, contribution and security guides, CI, tests and an issue template. License, PR template and changelog were not found in the public tree. A license should not be added without confirmed rights; public visibility alone is not permission to reuse.

## Reproduce on a current checkout

```sh
node bin/maintainer-toolkit.mjs audit /path/to/adapted-ai-tutor
node bin/maintainer-toolkit.mjs triage --repo tanmaytejasakinala-bit/adapted-ai-tutor
```

Output may differ as maintainers act. Use findings as prompts for human judgment. Do not equate a clean checklist or unassigned issue count with project adoption or quality.

## Dependency inventory on 2027-01-01

The new inventory processed AdaptEd's actual public package.json and package-lock.json (manifest blob `9a5e5a14ede2a453f3e94a665374cf2a5dcbdbac`, lock blob `307abe58034dc8e80425780c6b29fd71955fd1ef`). The lockfile format was supported and all three direct declarations had matching root lock evidence: next 16.5.3, react 19.3.1, react-dom 19.3.1. These are locked versions, not observed installed versions. The npm registry was not queried, so update status and vulnerabilities remain unknown. This was maintainer-side validation using real public repository data, not an independent user report.
