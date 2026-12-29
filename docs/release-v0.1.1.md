# Maintainer Toolkit v0.1.1

A focused bug-fix release based on maintainer reproduction and review, not independent user reports.

- Malformed or mixed label and assignee metadata is treated as unknown, avoiding false missing-label and unassigned signals.
- Each observed triage signal includes deterministic, human-review-oriented next steps in text, Markdown and JSON.
- Added two regression tests and clarified evidence handling in the maintenance guide.

The patch must pass Node.js 22 and 24 tests, strict audit and offline snapshot smoke tests. The release workflow additionally verifies the extracted package and its SHA-256 checksum.

See [bug #3](https://github.com/tanmaytejasakinala-bit/-maintainer-toolkit/issues/3) and [fix #4](https://github.com/tanmaytejasakinala-bit/-maintainer-toolkit/pull/4) in the repository. Feedback from actual maintainers is welcome in issue #2. The toolkit remains read-only; review, mergeability, urgency and security severity are not inferred. No independent adoption is claimed. The pre-1.0 report schema may evolve. No npm registry publication is performed.
