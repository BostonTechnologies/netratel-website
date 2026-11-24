---
title: OIDC provider setup
description: Choose your identity provider's setup guide for application registration, groups, claims and NetRatel role assignments.
---

Start with [OpenID Connect](/docs/identity/oidc/) for the shared NetRatel configuration and access checks. Then follow the guide for your identity provider:

| Provider | Guide covers |
| --- | --- |
| [Authentik](/docs/identity/oidc/providers/authentik/) | Separate applications/providers, sign-in bindings, group scope mappings and application assignments. |
| [Microsoft Entra ID / Azure](/docs/identity/oidc/providers/entra-id/) | Web/API registrations, delegated API scope, group IDs, app-role claims and application assignments. |
| [Other OIDC providers](/docs/identity/oidc/providers/other-providers/) | The required discovery/token contract, claim mappings and a provider-independent assignment procedure. |

## What a group-to-role mapping needs

Record the complete relationship, not just matching names:

| Provider identity | Intended application access |
| --- | --- |
| Trusted issuer + environment-specific administrator group | `InstanceAdministrator`, instance scope. |
| Trusted issuer + tenant operations group | `Operator`, the selected tenant. |
| Trusted issuer + tenant observation group | `Observer`, the selected tenant. |
| Trusted issuer + another approved role group | The selected [catalog role](/docs/identity/users-and-tenants/#choose-a-role) and its explicit scope. |

The catalog applies regardless of provider. Create groups only for roles you use; a group name is not a permission grant.

Select one dedicated administrator group through `OIDC_ADMIN_GROUP_ID`. Assign other application roles to the resolved OIDC principal in **Admin → Access**, or use the [access-administration API](/docs/identity/oidc/#assign-application-roles-to-an-oidc-user). Changing a provider group doesn't remove a separately saved application assignment. Review both when changing access.

[NetRatel #478](https://github.com/BostonTechnologies/netratel/issues/478) tracks configurable provider-to-role mappings. The browser editor manages explicit assignments. It doesn't automatically synchronize arbitrary provider groups.
