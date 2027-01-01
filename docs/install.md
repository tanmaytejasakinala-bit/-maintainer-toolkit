# Installation and verification

The toolkit requires Node.js 22 or later and has no runtime dependencies. The scoped package is **not on the npm registry**; install the tagged GitHub release tarball instead. The source package remains marked private to prevent an accidental npm publish. No API key is necessary for local audit, report or dashboard commands.

## Install the verified release

Download `tanmaytejasakinala-bit-maintainer-toolkit-0.4.1.tgz` and `SHA256SUMS.txt` from [v0.4.1](https://github.com/tanmaytejasakinala-bit/-maintainer-toolkit/releases/tag/v0.4.1). Compare the SHA-256 digest for the exact filename with the release checksum file before running the package. Do not install a mismatched or untrusted file.

Linux/macOS terminal (sha256sum where installed; otherwise shasum -a 256):

```sh
sha256sum tanmaytejasakinala-bit-maintainer-toolkit-0.4.1.tgz
npm install --global --ignore-scripts ./tanmaytejasakinala-bit-maintainer-toolkit-0.4.1.tgz
maintainer-toolkit --version
maintainer-toolkit audit .
```

Windows PowerShell (use npm.cmd if PowerShell script execution policy blocks npm.ps1):

```powershell
Get-FileHash .\tanmaytejasakinala-bit-maintainer-toolkit-0.4.1.tgz -Algorithm SHA256
npm.cmd install --global --ignore-scripts .\tanmaytejasakinala-bit-maintainer-toolkit-0.4.1.tgz
maintainer-toolkit.cmd --version
maintainer-toolkit.cmd audit .
```

Expected version: `0.4.1`. The commands scan the directory from which they are run. A missing maintenance file is a useful advisory observation, not a failure by default. Package install is verified in an isolated global prefix on Ubuntu and Windows; macOS shell commands are guidance, not independently tested.

If your global npm prefix is not writable, do not bypass system protections or use elevated permissions just to install this package. Use an existing Node/npm user-owned prefix, or unpack the verified tarball into a private tools directory and run `node package/bin/maintainer-toolkit.mjs audit .` from the appropriate directory (change the path to the executable as needed). If the installed command is not recognized, check `npm config get prefix` and your PATH; on Windows use the generated .cmd shim.

## First commands

```sh
maintainer-toolkit audit .
maintainer-toolkit report . --format markdown
maintainer-toolkit dashboard /path/to/first /path/to/second > maintenance-dashboard.html
maintainer-toolkit triage --repo owner/repo --pages 1
```

The first three commands run offline. Live triage makes bounded read-only API requests and can encounter rate limits. Never share private repository reports or credentials. On older Windows PowerShell versions, redirection can change encoding; use `Out-File -Encoding utf8` to save generated HTML.

## Removal

```sh
npm uninstall --global @tanmaytejasakinala-bit/maintainer-toolkit
```

## Verify an installation from source

With a source checkout and Node/npm installed:

```sh
npm test
npm run smoke:install
```

The install smoke test packs the source, installs it in a temporary isolated prefix using npm (offline, scripts disabled), exercises the generated CLI shim, and checks audit, report and dashboard outputs on a fictional fixture. It does not publish anything to a registry or modify your global npm installation. CI runs it on Linux and Windows.

For GitHub Actions, follow [the reusable action guide](github-action.md). For the demo, see [the playground guide](playground.md).
