# Maintainer workflow

1. Run the audit and consider each absent or unknown signal in context.
2. Generate an issue/PR triage report. Check the actual discussion before assigning, labeling, or closing anything.
3. Convert confirmed defects into focused issues with reproduction and acceptance criteria.
4. Ask real users to try a release candidate on their own repositories and report specific friction. Do not request stars or reviews in exchange for incentives.
5. Review changes, run CI and verify the packaged artifact before creating a version tag and release. Document changes and known limitations. Do not claim a release was shipped until the tag and artifact are actually accessible.
6. Keep maintenance history and adoption evidence truthful; measure useful outcomes rather than commit counts.

## Triage evidence

- Verify an observed defect with a minimal reproduction, open a focused issue, and link the fixing PR. A maintainer-reported bug is not an independent report.
- For each external review or usage report, record the source issue/PR and tool version; use public or consented evidence only. Do not infer adoption from a download or a self-test.
- Check the actual discussion before changing state. Keep volunteer feedback issues open until feedback arrives; do not invent responses or close them merely to demonstrate activity.

## Weekly reporting

Review the scheduled read-only report's job summary once per week. If an observation is reproducible and useful, record an actual issue or improvement; otherwise do not create activity solely to fill a calendar. Use the optional dependency inventory for npm projects, and only opt into external registry checks when all queried names are public. Record external usage only if a real maintainer reports it or there is a verifiable public integration.
