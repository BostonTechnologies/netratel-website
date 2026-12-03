---
title: MCP tool catalog
description: Browse NetRatel MCP tools by capability, transport, permission and operation.
---

This catalog covers the reviewed production HTTP operator surface and the additional local/development compatibility tools. The HTTP-to-stdio bridge forwards the HTTP surface; it does not add native stdio-only operations. Native stdio uses the shared catalog filtered by its selected environment and API-purpose identity. Some compatibility contracts differ (notably Remote Support V2 and notifications).

**Stable** means the tool family exists in the reviewed stable source, not that every preview operation exists there. **Preview** marks families added since that stable source. Operation lists and permission groupings below reflect the reviewed preview HTTP catalog. Discover the exact catalog on your server before constructing a request. Server configuration, installed Client support, scope, durable owner permissions, tenant visibility and an allowing operation/target policy all affect access.

## Inspect an exact schema

Call `netratel_capabilities/status` and compare the host fingerprint after reconnecting. For the complete closed input envelope, transport availability and confirmation requirements, invoke `netratel_capabilities` with:

```json
{"operation":"schema","request":{"tool":"netratel_monitoring","operation":"metrics_status"}}
```

Replace the tool and operation with one of the names below. Discover tools through native `tools/list` in either transport, and use the actual tool schema on the selected instance. HTTP discovery requires server-level `mcp.discovery.read` and `netratel.mcp.read` where OAuth scopes apply. A listed tool is not authorization. A confirmation flag does not grant permission.

[REST API and MCP reference](/docs/reference/api-reference/) · [HTTP MCP](/docs/integrations/http-mcp/) · [Native stdio](/docs/integrations/stdio/) · [Operator policies](/docs/integrations/operator-policies/)

## Connection and discovery

### netratel_auth

Inspect authentication and delegated identity. [Guide](/docs/integrations/credentials/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 1 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `status` | `netratel.mcp.read` | `mcp.discovery.read` · Operator · NoBusinessTarget |

### netratel_health

Read API liveness, readiness and route admission. [Guide](/docs/integrations/http-mcp/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 1 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `get` | `netratel.mcp.read` | `mcp.discovery.read` · Operator · NoBusinessTarget |

### netratel_system

Read product identity. [Guide](/docs/reference/api-reference/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 1 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `version` | `netratel.mcp.read` | `mcp.discovery.read` · Operator · NoBusinessTarget |

### netratel_capabilities

List capabilities, get host fingerprint and inspect exact operation schema. [Guide](#inspect-an-exact-schema).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 3 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `get`, `status`, `schema` | `netratel.mcp.read` | `mcp.discovery.read` · Operator · NoBusinessTarget |

### netratel_search

Find authorized tenants, Clients, scripts, jobs, requests and tasks. [Guide](/docs/integrations/overview/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 6 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `tenants`, `scripts`, `jobs`, `requests`, `clients`, `tasks` | `netratel.mcp.read` | `client.manage` · Operator · NoBusinessTarget |

### netratel_connectivity

Review redacted connection configuration and approved probes. [Guide](/docs/integrations/http-mcp/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 4 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `settings`, `netratel` | `netratel.mcp.admin` | `mcp.connectivity.read` · Operator · NoBusinessTarget |
| `preview_test` | `netratel.mcp.execute` | `mcp.connectivity.read` · Operator · NoBusinessTarget |
| `test` (confirmation) | `netratel.mcp.execute` | `mcp.connectivity.test`, `mcp.connectivity.read` · Operator · NoBusinessTarget |

### netratel_config

Inspect or change the allowlisted local stdio settings. [Guide](/docs/integrations/stdio/).

**Stable family · Native stdio only.** Local profile access; `show`, `get`, `set`, `unset`. Use explicit reviewed local changes. Not available over HTTP or its bridge.

## Access and governance

### netratel_access

Inspect exact access, owned credentials and reviewed grant requests. [Guide](/docs/integrations/credentials/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 11 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `whoami` | `netratel.mcp.read` | `client.manage` · Operator · NoBusinessTarget |
| `effective`, `evaluate`, `target` | `netratel.mcp.read` | `client.manage` · Operator · Agent |
| `request`, `requests`, `receipt`, `resume`, `cancel`, `credential` | `netratel.mcp.read` | `mcp.discovery.read` · Operator · NoBusinessTarget |
| `owner_apply` | `netratel.mcp.admin` | `mcp.policy.admin` · Administrator · NoBusinessTarget |

### netratel_policy

Inspect and administer reviewed policy and target profiles. [Guide](/docs/integrations/operator-policies/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 17 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `policies` | `netratel.mcp.admin` | `mcp.policy.admin` · Administrator · OptionalTenant |
| `policy` | `netratel.mcp.admin` | `mcp.policy.admin` · Administrator · PolicyReference |
| `change_audits`, `accepted_audits`, `preview_create`, `preview_replace`, `preview_disable`, `preview_revoke` | `netratel.mcp.admin` | `mcp.policy.admin` · Administrator · PolicySelector |
| `target`, `matches`, `evaluate`, `preview_target_profile` | `netratel.mcp.admin` | `mcp.policy.admin` · Administrator · Agent |
| `confirm_create`, `confirm_replace`, `confirm_disable`, `confirm_revoke` (confirmation) | `netratel.mcp.admin` | `mcp.policy.admin` · Administrator · PolicySelector |
| `confirm_target_profile` (confirmation) | `netratel.mcp.admin` | `mcp.policy.admin` · Administrator · Agent |

### netratel_tenants

Read and administer tenant definitions. [Guide](/docs/integrations/credentials/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 5 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `list`, `get` | `netratel.mcp.admin` | `tenant.admin` · Administrator · NoBusinessTarget |
| `create`, `update`, `delete` (confirmation) | `netratel.mcp.admin` | `tenant.admin` · Administrator · NoBusinessTarget |

### netratel_secrets

Browse tenant vault and saved-profile metadata, not plaintext secrets. [Guide](/docs/guides/secrets-and-credentials/).

**Preview family · HTTP and bridge; native stdio shared catalog (check selected instance).** 4 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `connections`, `browse`, `entry` | `netratel.mcp.observe` | `secret.browse` · Operator · Tenant |
| `profiles` | `netratel.mcp.observe` | `secret.browse`, `secret.use`, `execution.run-as` · Operator · Tenant |

## Fleet and client lifecycle

### netratel_clients

Read Client identity, presence and metadata; administer eligible Clients. [Guide](/docs/guides/clients/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 19 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `presence`, `binding`, `telemetry`, `update_attempts`, `get`, `capabilities`, `update_metadata`, `metadata` | `netratel.mcp.observe` | `telemetry.read` · Operator · Agent |
| `preview_ping`, `preview_software_update` | `netratel.mcp.execute` | `client.manage` · Operator · Agent |
| `preview_disable`, `preview_enable`, `preview_delete` | `netratel.mcp.admin` | `client.manage` · Administrator · Agent |
| `ping`, `software_update`, `set_metadata` (confirmation) | `netratel.mcp.execute` | `client.manage` · Operator · Agent |
| `disable`, `enable`, `delete` (confirmation) | `netratel.mcp.admin` | `client.manage` · Administrator · Agent |

### netratel_onboarding

Inspect installer collateral and manage enrollment. [Guide](/docs/guides/clients/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 6 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `collateral`, `get_enrollment`, `collateral_download`, `list_enrollments` | `netratel.mcp.onboarding` | `tenant.admin` · Operator · Tenant |
| `create_enrollment`, `revoke_enrollment` (confirmation) | `netratel.mcp.onboarding` | `tenant.admin` · Operator · Tenant |

### netratel_software

Inspect installed software and collection/update policy. [Guide](/docs/guides/software-inventory/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 10 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `policy`, `estate_changes`, `installations`, `aggregate` | `netratel.mcp.observe` | `telemetry.read` · Operator · Tenant |
| `set_policy` (confirmation) | `netratel.mcp.admin` | `tenant.admin` · Operator · Tenant |
| `status`, `scan_status`, `snapshot`, `changes` | `netratel.mcp.observe` | `telemetry.read` · Operator · Agent |
| `refresh` (confirmation) | `netratel.mcp.execute` | `client.manage` · Operator · Agent |

### netratel_services

Read service inventory, request refresh or approved control. [Guide](/docs/guides/terminal-and-services/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 4 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `inventory` | `netratel.mcp.observe` | `telemetry.read` · Operator · Agent |
| `refresh` (confirmation) | `netratel.mcp.observe` | `telemetry.read` · Operator · Agent |
| `control` (confirmation) | `netratel.mcp.execute` | `client.manage` · Operator · Agent |
| `operation` | `netratel.mcp.observe` | `client.manage` · Operator · Agent |

## Telemetry and diagnostics

### netratel_client_telemetry

Read one Client's live sample or bounded stream. [Guide](/docs/guides/live-telemetry/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 2 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `snapshot`, `stream_window` | `netratel.mcp.observe` | `telemetry.read` · Operator · Agent |

### netratel_telemetry

Read bounded estate-level telemetry. [Guide](/docs/guides/live-telemetry/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 1 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `overview` | `netratel.mcp.observe` | `telemetry.read` · Operator · NoBusinessTarget |

### netratel_client_logs

Read authorized Client log sources and bounded history/tail. [Guide](/docs/guides/files-and-logs/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 6 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `sources`, `history`, `search`, `tail`, `preview_resync` | `netratel.mcp.observe` | `telemetry.read` · Operator · Agent |
| `confirm_resync` (confirmation) | `netratel.mcp.write` | `telemetry.read` · Operator · Agent |

### netratel_logs

Read recent redacted API operational logs. [Guide](/docs/guides/files-and-logs/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 1 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `search` | `netratel.mcp.observe` | `telemetry.read` · Operator · NoBusinessTarget |

### netratel_notifications

Read caller notifications and mark reviewed items read. [Guide](/docs/guides/notifications/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 5 reviewed HTTP operations. Native stdio has a separate notification handler. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `list`, `get`, `summary`, `unread_errors` | `netratel.mcp.observe` | `telemetry.read` · Operator · NoBusinessTarget |
| `mark_read` (confirmation) | `netratel.mcp.write` | `telemetry.read` · Operator · NoBusinessTarget |

### netratel_events

Read outbox events and reconcile admitted event actions. [Guide](/docs/guides/flows/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 6 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `list`, `get` | `netratel.mcp.observe` | `telemetry.read` · Operator · NoBusinessTarget |
| `preview_retry` | `netratel.mcp.execute` | `telemetry.read` · Operator · NoBusinessTarget |
| `preview_disable` | `netratel.mcp.admin` | `telemetry.read` · Administrator · NoBusinessTarget |
| `retry` (confirmation) | `netratel.mcp.execute` | `telemetry.read` · Operator · NoBusinessTarget |
| `disable` (confirmation) | `netratel.mcp.admin` | `telemetry.read` · Administrator · NoBusinessTarget |

## Monitoring and incident delivery

### netratel_monitoring

Inspect alert rules, occurrences, retained metrics and collection settings. [Guide](/docs/guides/historical-metrics/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 24 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `permissions`, `configuration`, `summary`, `series`, `events`, `clients`, `metrics_status`, `published_flows` | `netratel.mcp.observe` | `monitoring.read` · Operator · Tenant |
| `client_series`, `metrics_catalog`, `metrics_query` | `netratel.mcp.observe` | `monitoring.read` · Operator · Agent |
| `metrics_settings` | `netratel.mcp.observe` | `monitoring.manage` · Operator · Tenant |
| `save_metrics_settings`, `save_rule`, `save_group`, `delete_rule`, `delete_group` (confirmation) | `netratel.mcp.write` | `monitoring.manage` · Operator · Tenant |
| `preview_targets` | `netratel.mcp.write` | `monitoring.manage` · Operator · Tenant |
| `save_silence`, `delete_silence` (confirmation) | `netratel.mcp.write` | `monitoring.bypass` · Operator · Tenant |
| `acknowledge` (confirmation) | `netratel.mcp.write` | `monitoring.ack` · Operator · Agent |
| `clear` (confirmation) | `netratel.mcp.write` | `monitoring.clear` · Operator · Agent |
| `acknowledge_offline` (confirmation) | `netratel.mcp.write` | `monitoring.ack` · Operator · Tenant |
| `clear_offline` (confirmation) | `netratel.mcp.write` | `monitoring.clear` · Operator · Tenant |

### netratel_sensors

Read and manage synthetic probes, history and alert conditions. [Guide](/docs/guides/sensors/).

**Preview family · HTTP and bridge; native stdio shared catalog (check selected instance).** 20 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `permissions`, `list`, `get`, `summary`, `clients`, `history`, `alerts`, `availability` | `netratel.mcp.observe` | `sensor.read` · Operator · Tenant |
| `published_flows` | `netratel.mcp.write` | `sensor.manage` · Operator · Tenant |
| `create`, `update`, `pause`, `resume`, `clone`, `delete` (confirmation) | `netratel.mcp.write` | `sensor.manage` · Operator · Tenant |
| `test`, `run` (confirmation) | `netratel.mcp.execute` | `sensor.run` · Operator · Tenant |
| `target_policies` | `netratel.mcp.write` | `sensor.target-policy.manage` · Operator · Tenant |
| `save_target_policy`, `delete_target_policy` (confirmation) | `netratel.mcp.write` | `sensor.target-policy.manage` · Operator · Tenant |

### netratel_flows

Review Flow revisions, connectors, executions and incident delivery. [Guide](/docs/guides/incident-delivery/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 27 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `list`, `get`, `template`, `connectors`, `incident_deliveries`, `incident_delivery`, `validate_draft_routes`, `preview_draft_routes`, `validate`, `dry_run`, `versions`, `version`, `runs`, `run` | `netratel.mcp.observe` | `flow.read` · Operator · Tenant |
| `support_groups` | `netratel.mcp.observe` | `flow.read`, `secret.use` · Operator · Tenant |
| `test_incident_connector` | `netratel.mcp.observe` | `flow.read`, `flow.execute`, `secret.use` · Operator · Tenant |
| `incident_deliveries_resolve` (confirmation) | `netratel.mcp.execute` | `flow.execute`, `secret.use` · Operator · Tenant |
| `set_support_group` (confirmation) | `netratel.mcp.write` | `flow.edit`, `flow.read`, `secret.use` · Operator · Tenant |
| `publish_v2`, `publish` (confirmation) | `netratel.mcp.write` | `flow.publish` · Operator · Tenant |
| `clone_v2`, `set_enabled_v2`, `create`, `save_draft`, `clone`, `set_enabled` (confirmation) | `netratel.mcp.write` | `flow.edit` · Operator · Tenant |
| `delete` (confirmation) | `netratel.mcp.write` | `flow.delete` · Operator · Tenant |

## Automation and jobs

### netratel_scripts

Read and manage script library definitions and approved runs. [Guide](/docs/guides/scripts/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 9 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `list`, `get`, `params` | `netratel.mcp.read` | `script.edit` · Operator · ObjectDerived |
| `validate` | `netratel.mcp.write` | `script.edit` · Operator · ObjectDerived |
| `parse_manifest`, `delete`, `create`, `update` (confirmation) | `netratel.mcp.write` | `script.edit` · Operator · ObjectDerived |
| `run` (confirmation) | `netratel.mcp.execute` | `script.execute` · Operator · ObjectDerived |

### netratel_jobs

Read and manage job definitions, steps and schedules. [Guide](/docs/guides/jobs/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 20 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `list`, `get`, `details`, `params`, `steps` | `netratel.mcp.read` | `job.manage` · Operator · ObjectDerived |
| `create`, `update`, `delete`, `param_add`, `param_update`, `param_delete`, `step_add`, `step_update`, `step_reorder`, `step_delete` (confirmation) | `netratel.mcp.write` | `job.manage` · Operator · ObjectDerived |
| `schedule_preview`, `schedule_get`, `schedule_occurrences` | `netratel.mcp.observe` | `job.manage` · Operator · Tenant |
| `schedule_update`, `schedule_activate` (confirmation) | `netratel.mcp.execute` | `job.manage` · Operator · Tenant |

### netratel_job_runs

Inspect, start, cancel and reconcile job runs and node outcomes. [Guide](/docs/guides/execution-targets/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 11 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `list`, `query`, `get`, `steps`, `logs`, `nodes`, `node_steps`, `node_logs` | `netratel.mcp.observe` | `job.manage` · Operator · ObjectDerived |
| `start` (confirmation) | `netratel.mcp.execute` | `job.manage`, `script.edit` · Operator · ObjectDerived |
| `cancel`, `delete` (confirmation) | `netratel.mcp.execute` | `job.manage` · Operator · ObjectDerived |

### netratel_execution_groups

Read and manage tenant-scoped execution groups. [Guide](/docs/guides/execution-targets/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 6 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `list`, `get` | `netratel.mcp.admin` | `tenant.admin` · Operator · Tenant |
| `create`, `update`, `delete`, `membership` (confirmation) | `netratel.mcp.admin` | `tenant.admin` · Operator · Tenant |

### netratel_job_targets

Discover target candidates and review execution plans. [Guide](/docs/guides/execution-targets/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 8 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `properties`, `groups`, `group`, `nodes`, `identities`, `preview`, `resolve_preview`, `validate` | `netratel.mcp.observe` | `job.manage` · Operator · Tenant |

### netratel_requests

Read and reconcile automation requests. [Guide](/docs/guides/execution-targets/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 8 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `list`, `get` | `netratel.mcp.read` | `client.manage` · Operator · ObjectDerived |
| `create`, `update`, `claim`, `complete`, `fail`, `cancel` (confirmation) | `netratel.mcp.write` | `client.manage` · Operator · ObjectDerived |

### netratel_tasks

Read and reconcile operator tasks and approved task execution. [Guide](/docs/guides/terminal-and-services/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 8 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `list`, `recent`, `get`, `logs`, `logs_by_request` | `netratel.mcp.observe` | `terminal.access` · Operator · ObjectDerived |
| `create_command`, `run_library_script`, `cancel` (confirmation) | `netratel.mcp.execute` | `terminal.access` · Operator · ObjectDerived |

### netratel_marker_jobs

Development-only marker-job fixtures, not production automation. [Guide](/docs/reference/api-reference/).

**Stable development family · Development only.** `create`, `run`, `cancel`, `delete` on development-owned marker fixtures; inspect the development tool schema for its permissions and confirmation. Not exposed by the production HTTP catalog.

## Endpoint and desktop

### netratel_files

Browse, read and perform reviewed file operations within allowed roots. [Guide](/docs/guides/files-and-logs/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 21 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `browse`, `read`, `download`, `stat`, `artifact_status` | `netratel.mcp.files` | `file.read` · Operator · Agent |
| `preview_collect` | `netratel.mcp.write` | `file.read` · Operator · Agent |
| `preview_artifact_cleanup`, `preview_delete` | `netratel.mcp.write` | `file.delete` · Operator · Agent |
| `preview_write_text`, `preview_upload`, `preview_create_directory` | `netratel.mcp.write` | `file.write` · Operator · Agent |
| `preview_copy` | `netratel.mcp.write` | `file.write`, `file.read` · Operator · Agent |
| `preview_move` | `netratel.mcp.write` | `file.write`, `file.delete` · Operator · Agent |
| `confirm_collect` (confirmation) | `netratel.mcp.write` | `file.read` · Operator · Agent |
| `confirm_artifact_cleanup`, `confirm_delete` (confirmation) | `netratel.mcp.write` | `file.delete` · Operator · Agent |
| `confirm_write_text`, `confirm_upload`, `confirm_create_directory` (confirmation) | `netratel.mcp.write` | `file.write` · Operator · Agent |
| `confirm_copy` (confirmation) | `netratel.mcp.write` | `file.write`, `file.read` · Operator · Agent |
| `confirm_move` (confirmation) | `netratel.mcp.write` | `file.write`, `file.delete` · Operator · Agent |

### netratel_commands

Check availability and reconcile reviewed commands. [Guide](/docs/guides/terminal-and-services/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 5 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `availability`, `get` | `netratel.mcp.observe` | `terminal.access` · Operator · Agent |
| `preview_execute` | `netratel.mcp.execute` | `terminal.access` · Operator · Agent |
| `execute`, `cancel` (confirmation) | `netratel.mcp.execute` | `terminal.access` · Operator · Agent |

### netratel_terminal

Check availability and manage approved terminal sessions. [Guide](/docs/guides/terminal-and-services/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 9 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `availability`, `get`, `stream_window`, `diagnostics` | `netratel.mcp.observe` | `terminal.access` · Operator · Agent |
| `open`, `resize`, `close` (confirmation) | `netratel.mcp.execute` | `terminal.access` · Operator · Agent |
| `preview_open`, `send_input` | `netratel.mcp.execute` | `terminal.access` · Operator · Agent |

### netratel_remote_support_v2

Inspect desktop readiness and request inventory refresh; not V3 control. [Guide](/docs/guides/attended-remote-support/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 4 reviewed HTTP operations. The native compatibility profile has its own operation contract. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `presence`, `capabilities`, `inventory` | `netratel.mcp.observe` | `remote-support.access` · Operator · Agent |
| `refresh_inventory` (confirmation) | `netratel.mcp.execute` | `remote-support.access` · Operator · Agent |

### netratel_computer_use

Observe and control approved interactive Windows applications when enabled. [Guide](/docs/guides/computer-use/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 13 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `capabilities`, `list_windows`, `get`, `observe`, `open_view`, `close_view` | `netratel.mcp.cua.view` | `computer-use.view`, `remote-support.access` · Operator · Agent |
| `preview_open`, `preview_act` | `netratel.mcp.cua.control` | `computer-use.control`, `remote-support.access` · Operator · Agent |
| `open`, `act`, `pause`, `resume`, `close` (confirmation) | `netratel.mcp.cua.control` | `computer-use.control`, `remote-support.access` · Operator · Agent |

## AI investigations

### netratel_ai

Inspect NetClaw pairing and AI Ops investigations. [Guide](/docs/integrations/netclaw/).

**Stable family · HTTP and bridge; native stdio shared catalog (check selected instance).** 12 reviewed HTTP operations. 

| Operation(s) | HTTP scope | Application permission(s) |
| --- | --- | --- |
| `connection`, `clients`, `list`, `get` | `netratel.mcp.observe` | `telemetry.read` · Operator · Tenant |
| `pair`, `test_connection`, `set_enabled` (confirmation) | `netratel.mcp.admin` | `tenant.admin` · Operator · Tenant |
| `create`, `archive` (confirmation) | `netratel.mcp.execute` | `client.manage`, `telemetry.read` · Operator · Tenant |
| `send`, `respond`, `reconcile` (confirmation) | `netratel.mcp.execute` | `client.manage`, `telemetry.read`, `secret.use` · Operator · Tenant |

For the transport selection and operation metadata, see the [reviewed shared catalog](https://github.com/BostonTechnologies/netratel/blob/e3fd75ccc0280f0e5b23c1a21559acfab6ae5df9/src/NetRatel/NetRatel.Mcp.Core/NetRatelMcpCatalog.cs) and [stable catalog source](https://github.com/BostonTechnologies/netratel/blob/e46bdea5f3bfc217c5e1be270018ad910af9f46b/src/NetRatel/NetRatel.Mcp.Core/NetRatelMcpCatalog.cs). The separately consented attended V3 browser preview is not an MCP keyboard/mouse control tool.
