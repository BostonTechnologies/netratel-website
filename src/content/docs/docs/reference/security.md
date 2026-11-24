---
title: Security and access model
description: Understand tenant permissions, credential purposes and operation approval.
---

NetRatel checks the caller, permission, tenant, target resource and credential together. Operational tooling can also require a matching MCP policy and an explicit confirmation.

## Accounts and roles

Local accounts and validated OIDC identities have durable NetRatel principal IDs. OIDC identity linking uses issuer and subject, not an email address.

Administrators manage scoped assignments under **Admin → Access** at `/admin/access`. Built-in roles include Instance Administrator, Tenant Administrator, Operator, Observer, Script Editor, Integration Administrator and Publisher. Custom roles use the same permission vocabulary.

A role assigned in one tenant does not grant access in another. The API enforces access for each operation; hiding a navigation item is only a reflection of that access.

## Use the right credential

| Credential | Intended use |
| --- | --- |
| Local session or OIDC browser identity | Interactive access through Web. |
| API-purpose integration credential | CLI, stdio MCP and admitted API operations. |
| HTTP MCP-purpose integration credential | The configured HTTP MCP resource. |
| Native enrolment code and agent credentials | Enrolling and connecting one native client. |

Integration credentials are limited by their explicit grants and the owner's current permissions. Expiry, revocation and account disablement are checked during use. Creating a credential does not grant permissions the account lacks.

## Review operational access

Use [MCP policies](/docs/integrations/operator-policies/) to specify allowed operations, clients and file roots. A matching policy adds a required check; it does not replace tenant permissions.

For a mutation, review the exact target and inputs before confirming. The server checks access again at execution. A saved preview cannot preserve a permission that has since been removed.

File read, write and delete are distinct permissions. Computer-use view/control are also distinct from terminal access. Grant the specific workflow needed by the operator or integration.

## Tenant secrets and account profiles

The preview [tenant vault](/docs/guides/secrets-and-credentials/) separates metadata browsing, secret use, value management, deliberate reveal and provider administration. A successful metadata connection test doesn't grant or prove value-read access. Both the operator's NetRatel permissions and the upstream provider's permissions apply.

Local values and saved provider authentication depend on the API key ring. External references retain the provider connection, locator, field and version policy. Protected job inputs reach compatible clients through the authenticated job stream and a private input pipe. They don't change the client's operating-system account. Saved-account execution remains separate from creating a credential profile.

## Preserve the instance's keys

The Data Protection key ring protects stored application material. The native-agent signing key has a different purpose. Keep both with the matching database and bootstrap state in your [backup set](/docs/guides/backup-and-restore/).

If the key ring uses a wrapping certificate, retain its private certificate, password and any previous certificates required for recovery. Follow the [key-ring enrollment and rotation guide](/docs/integrations/secret-providers/local-encrypted-storage/).

Use HTTPS for public origins and explicitly configure trusted reverse proxies. Browser sessions, API credentials and enrolled-client credentials remain separate paths through the system.

[Access model](https://github.com/BostonTechnologies/netratel/blob/main/docs/operations/rbac.md) · [Deployment configuration](https://github.com/BostonTechnologies/netratel/blob/main/docs/deployment/CONFIGURATION.md)
