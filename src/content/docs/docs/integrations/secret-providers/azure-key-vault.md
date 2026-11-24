---
title: Connect Azure Key Vault
description: Add an Azure Key Vault connection with an application credential or an approved user-assigned managed identity.
---

Connect a tenant to Azure Key Vault to select existing secrets for jobs or manage their values from NetRatel. NetRatel supports public-cloud vault addresses ending in `.vault.azure.net` and authenticates with an application client secret or an explicitly allowed user-assigned managed identity.

## Before you begin

Prepare an Azure Key Vault and an identity allowed to access its secrets. The NetRatel API must reach the vault and Microsoft Entra over HTTPS. For a client-secret connection, complete the [API key-ring setup](/docs/integrations/secret-providers/local-encrypted-storage/#protect-the-api-key-ring) first.

In NetRatel, use an account with `secret.provider.admin` for the tenant. Add `secret.browse` to inspect entries and the [other permissions](/docs/guides/secrets-and-credentials/#before-you-begin) needed for your job or secret-management task. Provider connections are part of the preview feature set.

## Prepare the Azure identity

Use a dedicated Entra application for this connection, or use the [managed identity option](#use-a-managed-identity) below.

1. In the Microsoft Entra admin center, open **App registrations → New registration** and register an application in the directory that owns the vault.
2. From the application's overview, record its **Application (client) ID** and **Directory (tenant) ID**.
3. Open **Certificates & secrets → Client secrets → New client secret**. Set its expiry and copy the new secret's **Value**. The secret ID isn't the authentication value.
4. In the Azure portal, open the vault's **Access control (IAM)** and assign the application the data-plane role that matches the connection's purpose.

| Purpose | Azure RBAC role |
| --- | --- |
| Browse and read existing secret values | **Key Vault Secrets User**, scoped to this vault |
| Create, read, update and delete secrets | **Key Vault Secrets Officer**, scoped to this vault |
| Metadata inspection only | **Key Vault Reader**. This doesn't allow a job to read a secret value |

**Key Vault Contributor** manages the Azure resource but doesn't grant secret-value access. Assign the role to the application's service principal, not only to the person doing setup. For a vault using access policies instead of Azure RBAC, configure equivalent secret `Get` and `List` permissions for read-through use, adding `Set` and `Delete` only when needed.

The vault's firewall and private-network rules must allow the API's actual network path. An Azure role assignment alone doesn't establish that path.

## Add the connection in NetRatel

Open **Fleet → Tenants**, choose **Edit Tenant**, then select **Secrets & credentials**. Select the plus icon labelled **Add provider connection** and fill in:

| Field | What to enter |
| --- | --- |
| **Provider type** | **Azure Key Vault** |
| **Connection name** | A recognizable name, such as `Production application vault` |
| **Vault name or HTTPS URI** | Your vault name, or `https://example-app-vault.vault.azure.net/` |
| **Use explicitly configured managed identity** | Leave clear for application client-secret authentication |
| **Entra directory tenant ID** | The directory ID from the app registration |
| **Application client ID** | The application ID from the app registration |
| **Client secret** | The secret's value from **Certificates & secrets** |

Enter the vault origin, without `/secrets/...`, a query string or a secret version. Sovereign-cloud vault domains and arbitrary proxy hostnames aren't accepted by this provider.

Select **Save connection**, then **Test connection**. Expect **Metadata listed**. Select **Browse provider secrets** to inspect entries. Azure search applies to the current result page, so use **More results** to continue through a larger vault.

## Use a managed identity

Use this option when the API runs on Azure compute that can acquire tokens for a user-assigned managed identity.

1. Attach the user-assigned identity to the API's Azure compute resource and grant it the vault role described above.
2. Add its client ID to the API deployment's explicit allowlist:

```yaml
services:
  api:
    environment:
      SecretProviders__AzureManagedIdentityClientIds__0: "11111111-2222-3333-4444-555555555555"
```

Replace the example UUID with the identity's client ID. Additional allowed identities use `__1`, `__2` and so on. Apply the setting to every API replica and recreate the affected containers with your normal Compose files and overrides.

3. Add a new Azure connection. Enable **Use explicitly configured managed identity** and enter that client ID in **Application client ID**.
4. Save and test the connection. This mode doesn't ask for an Entra directory ID or client secret.

The checkbox selects an identity that the deployment already supports. It doesn't create or attach an Azure identity, and it doesn't fall back to a developer's Azure CLI sign-in. System-assigned identities, certificate credentials and workload federation aren't options in this connection editor.

## Verify a value read

Create a disposable Azure secret such as `netratel-check`, with a harmless test value. If the connection is read-only, create it using your normal Azure management account.

In NetRatel, browse to that secret and open **Secret details**. Select it for a [protected job input](/docs/guides/secrets-and-credentials/#use-a-secret-in-a-job), then run the small input-check job. **Metadata listed** alone doesn't prove that the identity can read a value.

Choose **Latest at execution** to follow future value rotations on new runs. Use **Pinned version** and the Azure version identifier when a job must retain a particular value.

## Manage values and rotate authentication

With `secret.manage` and suitable Azure permissions, **Create secret** and value replacement create Azure secret versions. Metadata-only edits change the selected version's properties. Azure secret names contain letters, digits and hyphens.

Edits check the metadata NetRatel observed before writing. Azure writes aren't an atomic compare-and-swap operation, so refresh an entry if another operator has changed it. **Delete secret** starts Azure's recoverable deletion process.

To rotate the application's credential, create its replacement in Entra, select **Configure connection** in NetRatel, paste the new **Client secret**, save, and test. Leave the field empty to retain the existing value. Changing the directory, application identity or vault requires a new connection and explicit reference updates.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| **Authentication failed** | Check the directory ID, application ID, secret value and expiry. For managed identity, check the compute attachment and API allowlist |
| **Metadata listing denied** | Grant a data-plane role or equivalent secret list permission to the connection's identity. Check vault network access too |
| Browsing works but a job read fails | Grant secret-value read access and check that the selected version is enabled and within its validity dates |
| The API says the managed identity isn't enabled | Add that exact user-assigned client ID to `SecretProviders__AzureManagedIdentityClientIds` on each replica |
| A private-endpoint vault is rejected or unreachable | Keep the normal `.vault.azure.net` URI. Verify private DNS, routing and API trust. If the origin resolves privately, add that exact HTTPS origin to `SecretProviders__PrivateOrigins__0` |
| A save reports protection keys unavailable | Follow the [key-ring deployment check](/docs/integrations/secret-providers/local-encrypted-storage/#check-which-services-share-the-keys) before enrolling an existing ring |

## Related pages

- [Secrets and credential profiles](/docs/guides/secrets-and-credentials/)
- [API key-ring setup](/docs/integrations/secret-providers/local-encrypted-storage/)
- [Jobs](/docs/guides/jobs/)
- [OpenBao KV v2](/docs/integrations/secret-providers/openbao/)

## Resources

- [Register an application in Microsoft Entra](https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app)
- [Add application credentials](https://learn.microsoft.com/en-us/entra/identity-platform/how-to-add-credentials)
- [Grant Key Vault access with Azure RBAC](https://learn.microsoft.com/en-us/azure/key-vault/general/rbac-guide)
- [NetRatel Azure provider implementation](https://github.com/BostonTechnologies/netratel/blob/main/src/NetRatel/NetRatel.Infrastructure/Secrets/AzureKeyVaultSecretProvider.cs)
