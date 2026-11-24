---
title: Local encrypted storage
description: Store tenant secrets in NetRatel and prepare the API key ring for external-provider credentials.
---

Use **Local** to keep tenant secrets in NetRatel's own database. It's available as the initial default connection. Values use the API's Data Protection key ring, so the database and the keys form one recovery set.

The [secret-provider overview](/docs/guides/secrets-and-credentials/) explains preview availability, permissions and the boundary between protected job inputs and account switching.

## Create a Local secret

1. Open **Fleet → Tenants**, choose **Edit Tenant**, then **Secrets & credentials**.
2. Select **Local** in **Connection** and open **Secrets**.
3. Select **Create secret**. Enter **Secret name**, an optional **Description**, and **Secret value**.
4. Select **Save secret**. The name appears in the list without revealing its value.
5. Use **Secret details** to inspect metadata, or select the entry from a job's secret picker.

To rotate the value, select **Edit secret**, enable **Replace the stored value**, enter the replacement and save. A value replacement creates a new history version. Edits check the current revision before writing.

Deleting a Local entry also removes its Local version history. NetRatel checks saved consumers before removal and asks you to review the operation. Rebind dependent jobs and profiles before removing an entry they use.

## Protect the API key ring

Connections that use client secrets or AppRole credentials need NetRatel to retain their authentication securely. Outside the Development environment, saving that authentication requires an RSA wrapping certificate for the API key ring. Configure this before adding an Azure client secret, OpenBao AppRole credentials or Infisical client secret. Azure managed identity doesn't store a client secret and is exempt from this enrollment check.

| API setting | Value |
| --- | --- |
| `DataProtection__KeysDirectory` | Persistent, writable key directory shared by all API replicas |
| `DataProtection__ApplicationName` | The same existing application name on every API replica |
| `DataProtection__WrappingCertificatePath` | Absolute path to a PKCS#12 certificate file containing its RSA private key |
| `DataProtection__WrappingCertificatePasswordFile` | Absolute path to a separate password file, if the certificate is password-protected |

Obtain the wrapping certificate through your deployment's certificate process. Make both files readable by the API service account. Keep them separate from PostgreSQL storage. Retain the existing key directory and application name when adding wrapping to an installation.

### Check which services share the keys

The enrollment steps below require a key ring used only by API replicas. Check the key-directory mounts for **api** and **web** before applying them.

The standard image Compose bundle currently mounts the same `web-keys` volume into both services. The API supports wrapping-certificate settings, but the web service doesn't load those certificates. Wrapping that shared ring can leave the web service unable to open its keys. A shared web/API ring therefore needs a supported deployment change before using certificate enrollment. This guide doesn't provide a migration for that layout.

Local and Hybrid sign-in also share a protected cookie between API and Web. Changing a volume name or copying keys into separate volumes isn't a supported fix for that dependency.

For Compose, inspect your resolved configuration from the extracted bundle directory:

```sh
docker compose --env-file .env -f compose.images.yaml config
```

Include every overlay and project-name option used by your deployment. Compare the volume source mounted at the configured key-directory path in each service. Continue only when the API's existing ring is isolated from the web service and shared consistently by the API replicas. Don't replace it with an empty ring, because existing encrypted data depends on its keys.

### Configure the certificate

For an already isolated API ring, pass these settings into the **api** service. Adding arbitrary variables to the Compose interpolation `.env` file doesn't pass them to the container. Save a deployment-owned override such as `compose.api-keyring.yaml` to mount the certificate and password:

```yaml
services:
  api:
    environment:
      DataProtection__WrappingCertificatePath: /run/netratel-keyring/wrapping.pfx
      DataProtection__WrappingCertificatePasswordFile: /run/netratel-keyring/wrapping-password
    volumes:
      - /srv/netratel/wrapping.pfx:/run/netratel-keyring/wrapping.pfx:ro
      - /srv/netratel/wrapping-password:/run/netratel-keyring/wrapping-password:ro
```

Replace the host paths with the files you prepared. Keep the API's existing persistent key-volume mount and application-name setting in the combined Compose configuration. The image runs as UID/GID `1654`, so its account must be able to read the mounted files.

### Enroll an existing key ring

1. Complete the [key-ring sharing check](#check-which-services-share-the-keys), then stop every API replica that shares the isolated API ring.
2. Back up the database and original key-directory files with access restricted to your deployment operators.
3. Load the API's existing key-directory and application-name settings, together with the wrapping-certificate settings.
4. For a native installation, run this from the API installation directory under the API service account:

```sh
dotnet NetRatel.API.dll --wrap-data-protection-keys
```

For an already isolated Compose API ring, run this from the extracted bundle directory instead:

```sh
docker compose --env-file .env \
  -f compose.images.yaml -f compose.api-keyring.yaml \
  run --rm --no-deps api --wrap-data-protection-keys
```

Include the same overlays and project-name option used to start the deployment. Use the deployed API image and its existing key-volume mount. The image entrypoint invokes `dotnet NetRatel.API.dll` and passes the enrollment argument to it. A successful run prints `Enrolled` and the count of existing keys, then exits.

5. Start the API replicas with the wrapping settings. Startup validates that the saved keys can be opened.
6. Check a previously saved Local secret and a protected historical job run, then save and test the external provider connection.

The enrollment command wraps existing key descriptors in place and preserves their IDs. It can be rerun after an interruption. Keep the pre-enrollment backup protected as plaintext key material.

### Rotate a wrapping certificate

Mount the previous certificate and configure `DataProtection__PreviousWrappingCertificates__0__Path`. If it has a password, also set `DataProtection__PreviousWrappingCertificates__0__PasswordFile`. Additional certificates use numbered entries.

Set the replacement as the active wrapping certificate on each API replica. New keys use it. Retain the private certificates and passwords needed to open the oldest database and key-ring backup you might restore.

## Verify and recover

A successful Local connection test reports **Metadata listed**. It confirms metadata access, so use an explicitly authorized reveal or a small protected-input job to verify value recovery.

If the API reports protection keys unavailable, restore the matching key files and wrapping certificates. Creating an empty key directory doesn't recover previously encrypted data. Back up the database, key ring, wrapping certificates and separate passwords as one recoverable set.

## Related pages

- [Secrets and credential profiles](/docs/guides/secrets-and-credentials/)
- [Backup and restore](/docs/guides/backup-and-restore/)
- [Docker Compose](/docs/deployment/docker-compose/)
- [Configuration](/docs/reference/configuration/)

## Resources

- [NetRatel API key-ring configuration](https://github.com/BostonTechnologies/netratel/blob/main/docs/deployment/CONFIGURATION.md#api-key-ring-protection)
- [NetRatel Local secret provider](https://github.com/BostonTechnologies/netratel/blob/main/src/NetRatel/NetRatel.Infrastructure/Secrets/LocalSecretProvider.cs)
