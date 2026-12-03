# Agent download source

Vendored from [NetRatel PR #1005](https://github.com/BostonTechnologies/netratel/pull/1005), source commit `869880fc81055e14268a26c4b90f8fb903ef99ee`. All ten skills and all ten specialist definitions retain their source bytes. The builder and install guide have website integration and packaging-documentation corrections. This directory is build input; generated ZIPs and checksums are not committed. The website build requires Python 3.11+ (tomllib) and Node.js 22.12+.

Run `npm run build` then `npm run check`. The latter verifies the built downloads against two independent rebuilds. An actual disposable Claude Code, Codex, and portable MCP harness acceptance run is separate from these deterministic file checks.
