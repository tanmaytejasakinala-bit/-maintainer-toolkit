# Changelog

## Unreleased

- Add a read-only composite GitHub Action for repository audit checks, with advisory and explicitly enforced modes and workspace boundary validation.

- Exclude GitHub issue chooser configuration from issue-template audit evidence (external AI-assisted static feedback in issue #2; tracked as #6).

## 0.1.1

- Avoid false unlabelled/unassigned signals when snapshot metadata is malformed or incomplete.
- Provide deterministic suggested human-review steps for tracked triage signals.

## 0.1.0 — initial release series

- Local repository maintenance-file audit with optional strict checks.
- Deterministic snapshot triage and bounded read-only live GitHub retrieval.
- Text, Markdown and machine-readable JSON reports.
- Automated regression tests and packaging verification.
