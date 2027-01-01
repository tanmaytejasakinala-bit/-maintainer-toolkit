#!/usr/bin/env bash
set -euo pipefail

# The caller supplies Node.js 22 or newer. Limit the scan to the workspace.
node -e 'if (Number(process.versions.node.split(".")[0]) < 22) { console.error("Maintainer Toolkit needs Node.js 22 or newer."); process.exit(2); }'
audit_dir="$(node --input-type=module -e '
  import { realpathSync } from "node:fs";
  import { isAbsolute, relative, resolve, sep } from "node:path";
  try {
    const root = realpathSync(process.env.GITHUB_WORKSPACE);
    const requested = process.env.AUDIT_DIRECTORY || ".";
    if (isAbsolute(requested)) throw Error("directory must be relative to the workspace");
    const target = realpathSync(resolve(root, requested));
    const rel = relative(root, target);
    if (isAbsolute(rel) || rel === ".." || rel.startsWith(".."+sep)) throw Error("directory must remain inside the workspace");
    console.log(target);
  } catch (error) {
    console.error("Maintainer Toolkit: "+error.message);
    process.exitCode=2;
  }
')"
case "${AUDIT_MODE:-audit}" in
  audit) args=(audit --format markdown --max-entries "$AUDIT_MAX_ENTRIES")
         if [[ -n "$AUDIT_REQUIRED_CHECKS" ]]; then args+=(--require "$AUDIT_REQUIRED_CHECKS"); fi ;;
  report) if [[ -n "$AUDIT_REQUIRED_CHECKS" ]]; then
            echo "Maintainer Toolkit: required-checks is only supported in audit mode" >&2; exit 2
          fi
          args=(report --format markdown --max-entries "$AUDIT_MAX_ENTRIES") ;;
  *) echo "Maintainer Toolkit: mode must be audit or report" >&2; exit 2 ;;
esac
args+=(-- "$audit_dir")
# Preserve the underlying CLI exit status, even if writing a job summary.
if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
  node "$TOOLKIT_ACTION_PATH/bin/maintainer-toolkit.mjs" "${args[@]}" | tee -a "$GITHUB_STEP_SUMMARY"
else
  node "$TOOLKIT_ACTION_PATH/bin/maintainer-toolkit.mjs" "${args[@]}"
fi
