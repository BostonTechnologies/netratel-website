---
title: Agent downloads and onboarding
description: Install the NetRatel skills, specialist agents and MCP connection for your harness.
---

Ask your NetRatel operator for the canonical HTTPS `/mcp` URL, the permitted tenant or Clients, and the authentication method. Use a distinct credential for this consumer. Start with discovery and one bounded, tenant-scoped read.

## Downloads

| Package | Contents |
| --- | --- |
| [NetRatel skills and subagents](/downloads/agents/netratel-agent-assets.zip) | Ten portable skills, ten NetClaw agent definitions, and HTTP, CLI and stdio setup examples. |
| [NetRatel for Codex](/downloads/agents/netratel-codex-plugin.zip) | Codex plugin manifest, skills, templated HTTP MCP config and ten installable Codex agent TOML files. |
| [NetRatel for Claude Code](/downloads/agents/netratel-claude-plugin.zip) | Plugin manifest, skills, ten native agents and configurable HTTP MCP. |
| [SHA-256 checksums](/downloads/agents/SHA256SUMS) | Verify the ZIPs before installing. |

NetClaw can load the supplied skills and subagents from its native directories or from an operator-managed SkillServer. A generic MCP client can use the same remote server with a local copy of the skill files. For a stdio-only client, choose a native stdio server with an explicit API profile or the HTTP-to-stdio bridge as appropriate.

## Install your package

Download the ZIP and [SHA256SUMS](/downloads/agents/SHA256SUMS). In the download directory on Linux, run:

```sh
sha256sum --ignore-missing -c SHA256SUMS
```

On Windows, use `Get-FileHash -Algorithm SHA256 .\netratel-claude-plugin.zip` with the actual filename and compare the complete hash. Extract only the verified ZIP. The archive's README includes installation and troubleshooting details.

### Claude Code

Install [Claude Code](https://code.claude.com/docs/en/overview) and extract the Claude ZIP. In a terminal, use:

```sh
claude --plugin-dir /absolute/path/to/extracted-directory
```

The plugin declares its skills, native agents and HTTP MCP connection. Enter the canonical HTTPS MCP URL and scoped bearer using the plugin configuration prompt; the bearer is marked sensitive. Inspect the loaded skills, agents and MCP server in Claude Code (for example, `/agents` and `/mcp`), then ask the connection investigator for a read-only discovery check. For OIDC, use a separately configured OAuth-capable MCP connection and standalone skills/agents rather than entering an OAuth token in the local-credential field. See [Claude plugin reference](https://code.claude.com/docs/en/plugins/manifest-reference).

### Codex

Extract the Codex ZIP. Edit `plugins/netratel/.mcp.json` to set the exact HTTPS MCP URL; supply the LocalCredential bearer through the host environment variable `NETRATEL_MCP_BEARER_TOKEN`. Register the extracted marketplace:

```sh
codex plugin marketplace add /absolute/path/to/extracted-directory
```

Install NetRatel from the local marketplace in the desktop Plugins Directory, or enable the installed plugin in trusted project configuration. The manifest declares the skills and MCP configuration. **Copy the ten TOML files manually** from `codex-agents/` to `.codex/agents/` (project) or `~/.codex/agents/` (user) and start a new session. The plugin does not automatically install custom agents.

If plugin-provided bearer authentication is unsupported by your client, disable the plugin MCP connection and configure one direct server in your private Codex configuration instead:

```toml
[mcp_servers.netratel]
url = "https://netratel.example.com/mcp"
bearer_token_env_var = "NETRATEL_MCP_BEARER_TOKEN"
```

For OIDC, remove the bearer setting and complete supported MCP OAuth login. Confirm the server with `/mcp` and ask Codex to invoke the connection-investigator specialist. See [Codex plugin packaging](https://developers.openai.com/plugins/build/plugins), [custom agents](https://developers.openai.com/codex/subagents) and [MCP configuration](https://developers.openai.com/codex/mcp).

### NetClaw and other AI clients

Extract the portable ZIP. For local NetClaw copy the ten `skills/netratel-*/` directories to `~/.netclaw/skills/` and the ten native `subagents/netratel-*.md` files to `~/.netclaw/agents/`. For a managed registry use the operator's versioned publishing/sync process. Other Agent Skills clients can copy the skill directories to their documented discovery location and adapt the specialist definitions to their own agent format. Configure MCP separately; portable files do not register a remote server automatically.

### Choose the transport

| Transport | Credential | Setup |
| --- | --- | --- |
| Streamable HTTP | HTTP MCP purpose, canonical `https://netratel.example.com/mcp` or configured OIDC | [HTTP MCP](/docs/integrations/http-mcp/) |
| Native stdio | API / CLI / stdio purpose | Extract matching stdio tooling and run `dotnet NetRatel.Mcp.dll setup`. Launch with the emitted executable and isolated absolute `NETRATEL_MCP_CONFIG` path. [Native stdio](/docs/integrations/stdio/) |
| HTTP-to-stdio bridge | HTTP MCP purpose in isolated protected HTTP profile | Extract matching stdio tooling; launch `dotnet NetRatel.Mcp.dll http-bridge --profile NAME`. [Bridge setup](/docs/integrations/stdio/) |

A valid connection and discovered skills do not expand the credential's scope. Approve only the required tenant, Clients and operations. Verify actual client discovery, agent invocation and a scoped read in a disposable profile before assigning real work.

## Skills and specialists

Each skill gives a reusable workflow; its paired subagent handles the focused task in a separate context when the host supports delegation. All use the same `netratel-` name prefix.

| Skill | Specialist | Purpose |
| --- | --- | --- |
| `netratel-access-governance` | `netratel-access-administrator` | Review credential, policy, tenant and exact operation admission. |
| `netratel-ai-investigations` | `netratel-investigation-coordinator` | Reconcile AI Ops investigations and paired NetClaw connection. |
| `netratel-automation-delivery` | `netratel-automation-operator` | Review jobs, schedules, targets, node outcomes and requests. |
| `netratel-command-terminal` | `netratel-endpoint-operator` | Inspect command/terminal availability and reconcile approved execution. |
| `netratel-desktop-support` | `netratel-desktop-operator` | Check computer-use and Remote Support readiness for an authorized Windows target. |
| `netratel-discovery-connectivity` | `netratel-connection-investigator` | Distinguish discovery, authorization, server health and target availability. |
| `netratel-files-artifacts` | `netratel-file-operator` | Inspect authorized Client files and reconcile scoped artifacts. |
| `netratel-fleet-lifecycle` | `netratel-fleet-operator` | Review enrollment, Client readiness, software and services. |
| `netratel-monitoring-flows` | `netratel-monitoring-designer` | Investigate Monitoring, Sensors, Flow versions and incident delivery. |
| `netratel-observability` | `netratel-diagnostics-analyst` | Investigate live and historical telemetry, logs, services and notifications. |

## Explore available operations

Browse the [MCP tool catalog](/docs/integrations/mcp-tools/) for purpose, transport, permission and exact operation names. Stable builds include historical metrics; synthetic Sensors, tenant vault metadata and attended desktop control are separately reviewed preview features. Attended V3 uses its browser and separate consent; it is not automatically an MCP tool. See the [API reference](/docs/reference/api-reference/).

## Connect and verify

1. For **LocalCredential** mode, the NetRatel operator issues an **HTTP MCP** purpose credential bound to the exact URL and scope. Store it in your harness's supported secret mechanism and send it as an Authorization bearer. For **OIDC** mode, use the operator's provider and the MCP resource as the audience with the correct scopes. Automated OIDC sign-in depends on the harness and provider configuration.
2. Review the target and requested permissions in [Integration credentials](/docs/integrations/credentials/). Confirm the required tenant and operation policy. Keep the HTTP MCP ingress credential separate from any API-purpose CLI or native stdio credential.
3. Initialize MCP and list tools. Check `netratel_capabilities/status`, then inspect the schema of the planned read. A loaded tool and an authenticated transport indicate discovery. Verify the selected tenant and scope through the approved read.
4. For monitoring access, try `netratel_monitoring/metrics_status` with the authorized tenant ID, or `netratel_sensors/list` on a Sensors-enabled preview. For example, call `netratel_monitoring` with `{"operation":"metrics_status","request":{"tenantId":7}}` and replace the synthetic ID. Record the result before enabling any other operation. Review credentials and policy separately for any later write access.

See [HTTP MCP](/docs/integrations/http-mcp/), [stdio MCP](/docs/integrations/stdio/), [Operator policies](/docs/integrations/operator-policies/) and [NetClaw integration](/docs/integrations/netclaw/).
