# Changelog

## 0.4.0

- Add an offline multi-repository dashboard with self-contained responsive HTML, JSON and Markdown exports from local checkouts or existing maintenance reports.
- Validate imported report sections and preserve missing versus unknown evidence. Add regression, package and isolated desktop/mobile Chromium smoke coverage.

## 0.3.0

- Add offline direct npm dependency inventory and optional bounded public registry latest-version comparison.
- Add combined maintenance reports with optional offline issue/PR snapshots.
- Add report mode to the read-only GitHub Action and add a weekly read-only report workflow, and document real maintainer-side dependency evidence.

## 0.2.0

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
