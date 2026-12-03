---
title: Secrets and credential profiles
description: Find the tenant vault, connect a secret provider, pass protected values to jobs, and save account profiles.
---

Store a password in the tenant vault or select it from an external provider, then pass a reference to a job. Open **Fleet → Tenants**, choose **Edit Tenant** from the tenant's row menu, and select **Secrets & credentials**. On a narrow screen, use the **Tenant section** selector to reach the same page.

| You want to… | Start here |
| --- | --- |
| Store secrets in NetRatel's own database | [Local encrypted storage](/docs/integrations/secret-providers/local-encrypted-storage/) |
| Read or manage Azure secrets | [Azure Key Vault](/docs/integrations/secret-providers/azure-key-vault/) |
| Connect a self-hosted vault | [OpenBao KV v2](/docs/integrations/secret-providers/openbao/) |
| Use an Infisical project | [Infisical](/docs/integrations/secret-providers/infisical/) |
| Supply a password or token to a script | [Use a secret in a job](#use-a-secret-in-a-job) |
| Record an approved account and its credentials | [Create a credential profile](#create-a-credential-profile) |

## Before you begin

Tenant secret providers and protected job inputs are available in the preview channel. Use matching server and client packages for your installation. Running a job with provider-backed secret inputs requires a client advertising `protected-job-parameters-v1`.

Create the tenant before configuring its vault. Sign in with permission to edit that tenant and the vault permissions needed for your task. To save external-provider authentication outside Development, first configure the API's [persistent key ring and wrapping certificate](/docs/integrations/secret-providers/local-encrypted-storage/#protect-the-api-key-ring).

| Permission | Allows |
| --- | --- |
| `secret.browse` | View connections, entry names and metadata |
| `secret.use` | Select and use a secret reference |
| `secret.manage` | Create, replace and delete secret values |
| `secret.provider.admin` | Add, configure, test and select a default connection |
| `secret.reveal` | A signed-in human can explicitly reveal a value |
| `credential.profile.manage` | Create and edit saved account profiles |

A direct operator job run with provider inputs also needs job-management permission, `secret.browse`, `secret.use` and `secret.reveal`. Saving a provider reference as a job default needs job-management permission, `secret.browse` and `secret.use`. Scheduled dispatch rechecks the configuring operator's authority.

## Find and add a provider

1. Open the existing tenant's **Secrets & credentials** section.
2. Next to **Connection**, select the plus icon labelled **Add provider connection**. This opens **Add secret provider**.
3. Choose **Provider type**, then complete the fields in the provider's setup guide.
4. Select **Save connection**. The connection becomes selected in the tenant editor.
5. Select **Test connection**. A successful test reports **Metadata listed**.
6. Select **Browse provider secrets** to inspect the entries your connection can access.

The test lists metadata. It doesn't verify value reads, writes, deletion, or operating-system sign-in. Use a disposable secret and a small job to check the operations you intend to allow.

**Local** is already present and is the initial default. To change what new pickers show first, choose **Default provider**, then **Save default**. Existing references keep their original connection. Choosing another default doesn't move secrets or rewrite jobs.

## Read through an external vault

An external connection lets NetRatel browse provider metadata and fetch a selected value when execution needs it. Saving that reference doesn't import the secret into **Local** storage. NetRatel retains the connection settings, protected provider authentication and the reference to the selected entry.

For read-through use, give the provider identity only the metadata and value-read permissions described in its guide. Give operators `secret.browse` and `secret.use`, plus the permissions needed for their execution path. There isn't a separate **Pass-through** switch. Provider permissions determine whether the connection can read only or also change upstream secrets.

If you grant write access, **Create secret**, **Edit secret** and **Delete secret** operate on the selected provider. The deletion dialog explains that provider's behavior. Local deletion removes the entry and its history, Azure deletion is recoverable, and OpenBao deletion soft-deletes the reviewed current version.

## Choose which secret value to use

A reference identifies the connection, entry, optional field and version selection. OpenBao entries contain named fields such as `username` and `password`. Select the field as well as the entry.

| **Version selection** | Behavior |
| --- | --- |
| **Latest at execution** | Select the current value when a new job run prepares its first physical dispatch |
| **Pinned version** | Use the **Exact version** you selected, while that version remains available in the provider |

NetRatel fixes the selected versions once for the whole aggregate job run. Its selected nodes share that choice. Rotating a provider secret during a run doesn't switch later nodes to a different value. A new run makes a new selection.

These are secret-history versions, separate from the NetRatel release number. Retain a pinned secret's history in the provider for as long as a job or profile depends on it.

## Use a secret in a job

1. Add a parameter of type **Secret** to a Bash or PowerShell library script. Give it a name such as `ApiToken`.
2. Add a matching **Secret** input to the job and use that library script in the job.
3. Open **Run Job**. For the input, choose **Secret provider**, then **Choose secret**.
4. Select the connection, entry, field if needed, and **Version selection**. Confirm the reference.
5. Run the job on a compatible client and check its result.

To reuse the selection, edit the job parameter and enable **Use a provider reference as the default**. A supplied manual run value overrides that default.

PowerShell receives the value as a named script parameter. Bash receives a shell-local variable named `NETRATEL_SECRET_<parameter name>`, preserving the parameter's case. This Bash library-script example checks that `ApiToken` arrived without printing it:

```bash
if [[ -z "${NETRATEL_SECRET_ApiToken:-}" ]]; then
  printf 'ApiToken was not supplied.\n' >&2
  exit 1
fi

printf 'Protected input received.\n'
```

Declare `ApiToken` as a **Secret** parameter in the script editor as well as in the job. Don't place an `@option.ApiToken@` placeholder in command text or a step payload. Admission rejects that substitution.

The agent delivers provider values through a private standard-input pipe and registers them for output redaction. After reading the bindings, standard input reaches end-of-file. Use a noninteractive script for this execution path.

## Create a credential profile

A credential profile records an account, secret references and the exact clients where that account is approved. The profile editor supports Windows password accounts and Unix privileged local accounts.

:::note[Account switching preview]
On supported preview builds, select **Run as** in the job's **Execution** tab or use the account picker in an eligible terminal. Configure the job and terminal defaults independently in **Edit client**. Use a profile explicitly approved for the Client and operation. The operator needs the corresponding Run as access and `secret.use`. A protected job input supplies a value to the job and leaves the execution account unchanged.
:::

1. In **Secrets & credentials**, select **Credentials**.
2. Select the plus icon labelled **Add credential profile**. This requires `credential.profile.manage` and `secret.use`.
3. Enter **Display name** and choose **Identity mode**.
4. Enter a **Public username**, or enable **Select a username reference** and choose the corresponding secret.
5. Complete the account details below.
6. Enter **Allowed client IDs**, separated by spaces or commas. Use the current client IDs found below, not hostnames or the tenant ID.
7. Select **Jobs**, **Terminals**, or both to record the intended scope. Select **Save credential profile**.

| Identity mode | Account details |
| --- | --- |
| **Windows password logon** | Optional **Windows domain**, a **Choose password reference** selection and the **Approved account SID** |
| **Unix privileged local account** | The **Approved account UID**, entered as a numeric UID. This mode doesn't use a domain or password reference |

If username and password are fields of the same OpenBao entry, choose different fields from the same version selection. Saving a profile checks its client targets and reference metadata. It doesn't test an operating-system logon.

### Find client IDs and account IDs

From a workstation with the [NetRatel CLI configured](/docs/reference/cli/), search the tenant's client directory:

```sh
netratel job-targets nodes --tenant-id 7 \
  --body '{"search":"worker-01","page":1,"pageSize":50}'
```

Replace `7` with your tenant ID and `worker-01` with the computer name. This read needs `job.manage` and CLI policy access to the intended clients. Match the returned hostname and copy its `agentId` into **Allowed client IDs**. Repeat for each computer. A profile accepts up to 1,000 exact clients. It doesn't automatically include later enrollments.

On Windows, sign in as the account the profile should represent and run this in that account's command prompt or PowerShell session:

```powershell
whoami /user
```

Copy the SID into **Approved account SID**. The command reports the account running it. A terminal opened by the NetRatel service reports that service account's SID. Local accounts with the same username on different computers can have different SIDs, so use separate profiles for different account IDs.

On each Unix client, look up the intended local account:

```sh
id -u automation
```

Replace `automation` with the username. Copy the number into **Approved account UID** and check that it identifies the intended account on every allowed client.


### Run as a saved account

Windows uses native logon rights appropriate to a job or interactive terminal. Unix privileged-local mode requires a root-run Client with native execution support and a local account with the required group access. Choose a login-capable account for an interactive terminal. Launch a small authorized test and verify the reported account. A failed terminal account switch leaves the original session available. Use a supported deployment topology for the Web/API key-ring setup.

## Rotate a connection or a secret

Select **Configure connection** to replace its authentication. Leave an authentication field empty to keep the saved value. A name change or authentication rotation preserves the connection ID and its references.

To change the provider origin, identity, project, mount or allowed scope, add a replacement connection. Rebind the affected job defaults and credential profiles explicitly. Changing the default provider isn't a rebind.

For a value rotation, use the provider's own tools or **Edit secret**. A **Latest at execution** reference follows the new value on the next run. A **Pinned version** reference continues using its selected history entry.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| You can't find the provider controls | Open an existing tenant's **Secrets & credentials**, not **System connections**. On mobile, use **Tenant section**. Confirm the deployment includes the preview vault and your role can administer providers |
| The plus icon is absent | The account needs `secret.provider.admin` in this tenant |
| Saving authentication reports protection keys unavailable | Complete the [key-ring deployment check](/docs/integrations/secret-providers/local-encrypted-storage/#check-which-services-share-the-keys) before enrollment. The standard shared web/API ring needs a supported deployment change |
| **Metadata listed**, but a job can't read a value | Check the provider's value-read permission, the selected field/version, operator permissions and client capability |
| **Metadata listing unverified** on OpenBao | Put a disposable entry inside the allowed base path and test again. An empty or missing path can return no list result |
| A profile is saved but there is no job or terminal account selector | Saved-account launch is not implemented. Use the profile as stored configuration, not evidence of an account switch |

## Related pages

- [Local storage and key-ring setup](/docs/integrations/secret-providers/local-encrypted-storage/)
- [Azure Key Vault](/docs/integrations/secret-providers/azure-key-vault/)
- [OpenBao KV v2](/docs/integrations/secret-providers/openbao/)
- [Infisical](/docs/integrations/secret-providers/infisical/)
- [Jobs](/docs/guides/jobs/)

## Resources

- [NetRatel tenant-secret implementation guide](https://github.com/BostonTechnologies/netratel/blob/main/docs/operations/SECRETS.md)
- [NetRatel CLI and MCP operations](https://github.com/BostonTechnologies/netratel/blob/main/docs/integrations/CLI_AND_MCP.md#tenant-secrets)
- [Saved-account execution work](https://github.com/BostonTechnologies/netratel/issues/835)
- [Windows whoami command](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/whoami)
- [GNU id command](https://www.gnu.org/software/coreutils/manual/html_node/id-invocation.html)
