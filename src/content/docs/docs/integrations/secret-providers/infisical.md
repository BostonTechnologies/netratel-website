---
title: Connect Infisical
description: Use Universal Auth to connect a NetRatel tenant to shared secrets in an Infisical project, environment and folder.
---

Connect Infisical to read or manage shared secrets in a specific project, environment and folder. NetRatel authenticates with a machine identity's Universal Auth client ID and client secret.

## Before you begin

Prepare an Infisical project, an environment and the folder containing your secrets. The NetRatel API must reach your Infisical origin over HTTPS. Complete the [API key-ring setup](/docs/integrations/secret-providers/local-encrypted-storage/#protect-the-api-key-ring) before storing the Universal Auth client secret.

In NetRatel, use an account with `secret.provider.admin` for the tenant and `secret.browse` to inspect entries. These provider controls are available in the preview channel.

## Create the Infisical machine identity

1. In the Infisical organization, open **Access Control → Machine Identities** and create an identity for NetRatel.
2. Configure **Universal Auth** for that identity. Record its client ID and select **Add Client Secret** to generate its authentication secret.
3. Open the target project's **Access Control → Machine Identities**. Select **Add Machine Identity to Project**, then **Assign Existing**, and choose the identity.
4. Assign the read permissions below for the environment and path NetRatel should access.
5. Record the project ID, environment slug and allowed folder path. Add a disposable shared secret such as `NETRATEL_CHECK` with a harmless test value.

Set the client secret's expiry and use limits to fit repeated API authentication. NetRatel obtains an access token using Universal Auth and authenticates again when required.

### Grant read access

For a project containing only secrets this identity may read, assign the project **Viewer** role. It provides read-only access throughout that project, including all environments. NetRatel's **Allowed secret path** narrows its own connection, but it doesn't narrow the identity's upstream role.

To restrict the identity to one environment and folder:

1. Assign the project **No Access** role.
2. In the project's **Access Controls**, open the machine identity and select **Add Additional Privileges**, then **Add Policies**.
3. Add secret permissions for metadata and values. Their API action names are `describeSecret` and `readValue` under the `secrets` subject.
4. Set the environment condition to equal your slug, such as `prod`, and the secret-path condition to equal `/netratel/team-a`.
5. Name the privilege, choose its duration and select **Save**.

For API-managed privileges, the corresponding `permissions` entry is:

```json
{
  "subject": "secrets",
  "action": ["describeSecret", "readValue"],
  "conditions": {
    "environment": { "$eq": "prod" },
    "secretPath": { "$eq": "/netratel/team-a" }
  }
}
```

This example covers that exact folder. Add separate matching rules for any subfolders you want to expose. To list folders, also grant the `read` action on `secret-folders` with the same environment and path conditions. Secret metadata and value reads are enough to use a known folder without folder browsing.

Permissions from multiple roles and privileges add together. Remove broader **Viewer**, **Member** or **Admin** project grants if the identity should be limited to this path. Add `create`, `edit` and `delete` secret actions only if NetRatel should change upstream values.

## Add the connection in NetRatel

Open **Fleet → Tenants**, choose **Edit Tenant**, then **Secrets & credentials**. Select the plus icon labelled **Add provider connection** and fill in:

| Field | What to enter |
| --- | --- |
| **Provider type** | **Infisical** |
| **Connection name** | A name such as `Production Infisical` |
| **HTTPS origin** | Your regional cloud origin or self-hosted origin, without an API path |
| **Project ID** | The target project's ID |
| **Environment slug** | The actual slug, such as `prod`, rather than its display name |
| **Allowed secret path** | The folder to expose, such as `/netratel/team-a` |
| **Universal Auth client ID** | The machine identity's Universal Auth client ID |
| **Client secret** | The generated Universal Auth client secret |

Infisical Cloud uses `https://app.infisical.com` for US and `https://eu.infisical.com` for EU. For self-hosting, enter the origin of your own service. Don't append `/api/v4/secrets` or a project URL.

Select **Save connection**, then **Test connection**. Expect **Metadata listed**. Select **Browse provider secrets** and find `NETRATEL_CHECK` within the configured folder.

### Private self-hosted origins

If the service resolves to a private address, allow its exact origin on every API replica:

```yaml
services:
  api:
    environment:
      SecretProviders__PrivateOrigins__0: "https://secrets.example.com"
```

Use your own origin and include its port if nondefault. Apply this deployment-owned override when recreating the API containers. The API's trust store must trust the service's certificate. Keep TLS validation enabled.

## Verify a reference

Select `NETRATEL_CHECK` from a [job's secret picker](/docs/guides/secrets-and-credentials/#use-a-secret-in-a-job). Choose **Latest at execution** and run the input-check job. The connection test covers metadata listing, while the job checks value-read access and protected delivery.

NetRatel reads shared secrets through Infisical's secret API. It doesn't expand secret references, include imported secrets or apply personal overrides. Browsing and search cover the current folder. If folder listing is denied but secret listing is allowed, the browser can still show the current folder's secrets.

Each reference stays within the saved project, environment and base path. Select **Pinned version** to retain a specific available secret-history version. Retain that history in Infisical for as long as the reference is needed.

## Change values and authentication

With provider write access and `secret.manage`, use **Create secret**, **Edit secret** and **Delete secret** in NetRatel. Deletion follows Infisical's shared-entry behavior. Writes check the metadata previously observed, but a concurrent update outside NetRatel can occur between that check and the write. Refresh an entry before retrying a conflict.

To rotate authentication, generate a new Universal Auth client secret, open **Configure connection**, replace **Client secret**, save and test. An empty authentication field retains its stored value. To change the origin, project, environment, client identity or allowed path, create a new connection and update its consumers.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| **Authentication failed** | Check the Universal Auth client ID and secret, expiry, use limits and any authentication restrictions |
| **Metadata listing denied** | Add the machine identity to the project and grant access to the configured environment and path |
| The list is empty | Check the environment slug, allowed folder and shared-secret type. Imports and personal overrides aren't included |
| Subfolders are missing | Grant folder-listing permission, or browse secrets in the already configured folder |
| A value read fails after browsing succeeds | Check secret-value read permission and the availability of the selected history version |
| A private service can't be reached | Match the API private-origin allowlist, routing, DNS and certificate trust |

## Related pages

- [Secrets and credential profiles](/docs/guides/secrets-and-credentials/)
- [API key-ring setup](/docs/integrations/secret-providers/local-encrypted-storage/)
- [OpenBao KV v2](/docs/integrations/secret-providers/openbao/)
- [Jobs](/docs/guides/jobs/)

## Resources

- [Infisical Universal Auth setup](https://infisical.com/docs/documentation/platform/identities/universal-auth)
- [Infisical machine identities](https://infisical.com/docs/documentation/platform/identities/machine-identities)
- [Infisical roles](https://infisical.com/docs/documentation/platform/access-controls/role-based-access-controls)
- [Infisical additional privileges](https://infisical.com/docs/documentation/platform/access-controls/additional-privileges)
- [Infisical permission subjects, actions and conditions](https://github.com/Infisical/infisical/blob/main/backend/src/ee/services/permission/project-permission.ts)
- [NetRatel Infisical provider implementation](https://github.com/BostonTechnologies/netratel/blob/main/src/NetRatel/NetRatel.Infrastructure/Secrets/InfisicalSecretProvider.cs)
