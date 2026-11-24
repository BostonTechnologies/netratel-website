---
title: Connect OpenBao
description: Configure AppRole and a scoped KV v2 policy, then connect OpenBao to a NetRatel tenant.
---

Connect OpenBao through its KV v2 API to keep passwords in a self-hosted vault. NetRatel uses AppRole authentication and a configured base path. Each reference selects an entry and one of its scalar fields, such as `password`.

## Before you begin

Prepare an initialized, unsealed OpenBao service with HTTPS, a KV v2 mount and an AppRole authentication mount. Install the [OpenBao CLI](https://openbao.org/docs/install/) on your administration machine and authenticate using your normal operator method. The commands below run there, not inside a NetRatel job.

The NetRatel API must reach OpenBao and trust its TLS certificate. Complete the [API key-ring setup](/docs/integrations/secret-providers/local-encrypted-storage/#protect-the-api-key-ring) before saving AppRole credentials. Your NetRatel account needs `secret.provider.admin` for the tenant. These provider controls are available in the preview channel.

The example uses mount `secret`, base path `netratel/team-a` and authentication mount `approle`. Replace those names consistently with the scope you intend to expose.

## Prepare the mount and a read policy

Point the CLI at your OpenBao service and inspect the mounts:

```sh
export BAO_ADDR="https://bao.example.com"
bao secrets list -detailed
bao auth list
```

If the required mounts don't exist, create them:

```sh
bao secrets enable -path=secret -version=2 kv
bao auth enable -path=approle approle
```

An existing KV v1 mount isn't suitable. Choose or prepare a KV v2 mount before continuing.

Save this read-through policy as `netratel-read.hcl` on your administration machine:

```hcl
path "secret/metadata/netratel/team-a" {
  capabilities = ["list", "read"]
}

path "secret/metadata/netratel/team-a/*" {
  capabilities = ["list", "read"]
}

path "secret/subkeys/netratel/team-a/*" {
  capabilities = ["read"]
}

path "secret/data/netratel/team-a/*" {
  capabilities = ["read"]
}
```

NetRatel needs `metadata` to browse entries and their history, `subkeys` to list field names without values, and `data` to resolve the selected field. A policy that grants only `data` read can authenticate but won't support the picker.

Load the policy and create a dedicated AppRole:

```sh
bao policy write netratel-read netratel-read.hcl
bao write auth/approle/role/netratel-team-a \
  token_policies=netratel-read \
  token_ttl=15m \
  token_max_ttl=1h \
  token_num_uses=0 \
  secret_id_ttl=720h \
  secret_id_num_uses=0

bao read -field=role_id auth/approle/role/netratel-team-a/role-id
bao write -f -field=secret_id auth/approle/role/netratel-team-a/secret-id
```

Keep the returned Role ID and Secret ID for the connection form. In this example the Secret ID expires after 30 days and permits repeated logins. Choose a lifetime that fits your rotation process. A one-use Secret ID will stop working when NetRatel needs to authenticate again after a token expires or an API replica restarts.

Create a disposable entry inside the allowed path to verify browsing:

```sh
bao kv put -mount=secret netratel/team-a/netratel-check value=example-only
```

## Allow a private OpenBao origin

For an OpenBao service on a private address, add its exact HTTPS origin to every NetRatel API replica. In a deployment-owned Compose override:

```yaml
services:
  api:
    environment:
      SecretProviders__PrivateOrigins__0: "https://bao.example.com"
```

Include a nondefault port if your service uses one, for example `https://bao.example.com:8200`. The form and allowlist must match. Use further numbered entries for other approved private origins. Recreate the API containers with the override applied.

Install your private CA in the API host or container trust store. An origin allowlist doesn't replace certificate validation. Plain HTTP is supported only for an isolated Development fixture using `SecretProviders__DevelopmentHttpOrigins__0`.

## Add the connection in NetRatel

Open **Fleet → Tenants**, choose **Edit Tenant**, then **Secrets & credentials**. Select the plus icon labelled **Add provider connection** and enter:

| Field | Example or source |
| --- | --- |
| **Provider type** | **OpenBao KV v2** |
| **Connection name** | `Team A OpenBao` |
| **HTTPS origin** | `https://bao.example.com` |
| **KV v2 mount** | `secret` |
| **Allowed base path** | `netratel/team-a` |
| **AppRole authentication mount** | `approle` |
| **AppRole Role ID** | The Role ID returned by OpenBao |
| **AppRole Secret ID** | The Secret ID issued for that role |

Enter the origin without `/v1` or a secret path. Enter the mount without `/data`, and the authentication mount without `auth/` or `/login`. NetRatel builds the API paths from these separate fields.

Select **Save connection**, then **Test connection**. Expect **Metadata listed**. Select **Browse provider secrets** and open `netratel-check`. Its locator is relative to the allowed base path, so it appears as `netratel-check`, not `secret/data/netratel/team-a/netratel-check`.

## Verify a protected input

In a [job's secret picker](/docs/guides/secrets-and-credentials/#use-a-secret-in-a-job), choose this connection, select `netratel-check`, then choose the `value` field. Leave **Version selection** on **Latest at execution** and run the input-check job.

For a username/password entry, store the values in distinct scalar fields and choose the required field in each reference. NetRatel accepts string, number and boolean field values. Nested objects and arrays aren't selectable secret values.

Use **Pinned version** and an OpenBao version number when you need a particular history entry. Keep that version available in OpenBao. Deleted or destroyed history can't satisfy a pinned reference.

## Allow writes when needed

Keep the read policy above for pass-through use. To let NetRatel manage entries as well, replace its `secret/data/netratel/team-a/*` rule with:

```hcl
path "secret/data/netratel/team-a/*" {
  capabilities = ["read", "create", "update"]
}
```

Add this rule for the deletion action:

```hcl
path "secret/delete/netratel/team-a/*" {
  capabilities = ["update"]
}
```

Reload the edited policy with `bao policy write netratel-read netratel-read.hcl`, or use a separately named management policy and role. The NetRatel operator also needs `secret.manage`.

**Edit secret** merges the changed fields with the selected entry and uses OpenBao's compare-and-set write. Refresh and review an entry if another writer has changed it. **Delete secret** soft-deletes the exact current version reviewed in the confirmation. It doesn't destroy all historical versions or grant metadata-delete access.

## Rotate the AppRole Secret ID

Issue another Secret ID for the same role. In NetRatel, select **Configure connection**, enter it in **AppRole Secret ID**, save and test. Leave **AppRole Role ID** empty to retain the stored value. Verify the replacement before revoking the old Secret ID in OpenBao.

Changing the origin, mount, base path or authentication mount requires a new connection. Update saved references to use it explicitly.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| **Authentication failed** | Check the AppRole mount, Role ID, Secret ID expiry and use limit |
| **Metadata listing denied** | Check the `metadata` rules, including the exact base path used for the first list |
| The entry is listed but its fields won't open | Grant `read` on its `subkeys` path and confirm that the server supports the KV v2 subkeys endpoint |
| **Metadata listing unverified** | Create an entry inside the allowed base path. OpenBao can return no list result for an empty or missing path |
| A private origin is rejected | Match the origin and port in `SecretProviders__PrivateOrigins`, then check API DNS, connectivity and CA trust |
| A write reports a conflict | Refresh the entry and review the new version before applying your field changes |

## Related pages

- [Secrets and credential profiles](/docs/guides/secrets-and-credentials/)
- [API key-ring setup](/docs/integrations/secret-providers/local-encrypted-storage/)
- [Azure Key Vault](/docs/integrations/secret-providers/azure-key-vault/)
- [Infisical](/docs/integrations/secret-providers/infisical/)

## Resources

- [OpenBao AppRole configuration](https://openbao.org/docs/auth/approle/)
- [OpenBao KV v2 setup and policies](https://openbao.org/docs/secrets/kv/kv-v2/)
- [OpenBao KV v2 API](https://openbao.org/docs/api/secret/kv/kv-v2/)
- [NetRatel OpenBao provider implementation](https://github.com/BostonTechnologies/netratel/blob/main/src/NetRatel/NetRatel.Infrastructure/Secrets/OpenBaoSecretProvider.cs)
