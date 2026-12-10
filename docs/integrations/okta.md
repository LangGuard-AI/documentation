---
sidebar_position: 18
title: Okta
description: Connect LangGuard to Okta for identity governance and user enrichment
---

# Okta Integration

[Okta](https://www.okta.com) is a cloud identity and access management service. LangGuard integrates with Okta to enrich trace data with user information and support identity governance. The integration is read-only: it never changes data in Okta.

## Overview

The Okta integration enables LangGuard to:

- **Enrich traces with user identity** — Map emails and Okta user IDs in traces to real users
- **Track user-level AI usage** — See which users are using which AI tools
- **Group-based access analysis** — Understand AI usage by group and department
- **Support identity governance** — See the account status of each user
- **Govern service apps** — Add your Okta API Services apps as non-human identities (optional)

:::info SSO vs Identity Integration
This integration is for **user enrichment and governance**. To use Okta for **Single Sign-On (login)**, see [SSO Settings](/settings/sso).
:::

## Prerequisites

- An Okta org and its URL, for example `https://acme.okta.com`
- An Okta admin account that can create an app and give it an admin role
- LangGuard admin role

## Setup

### Step 1: Find the Org URL

The org URL is the address of your Okta end-user dashboard, for example `https://acme.okta.com`.

- If you paste the admin console address (`https://acme-admin.okta.com`), LangGuard removes `-admin`.
- LangGuard accepts an `https` URL on `okta.com`, `oktapreview.com`, `okta-emea.com`, `okta-gov.com` or `okta.mil`, with no path and no port.
- If your org has a custom domain, enter its `*.okta.com` URL. Both URLs serve the same API.

### Step 2: Create an API Services App

1. In the Okta admin console, go to **Applications** > **Applications**
2. Click **Create App Integration**
3. Select **API Services** and click **Next**
4. Name it "LangGuard directory sync" and click **Save**
5. Copy the **Client ID**

Okta does not accept a client secret for its management API scopes. The app uses a key pair instead.

### Step 3: Make the Key Pair

1. In LangGuard, navigate to **Integrations** in the sidebar
2. Click **Add Integration**
3. Select **Identity Platforms** > **Okta**
4. Enter the **Org URL** and the **Client ID**
5. Under **Key pair**, keep **Generate key pair** selected and click **Generate key pair**
6. Click **Copy** to copy the **Public key (JWK)**

Your browser makes the key pair. The private key goes to LangGuard only when you save. If you close the form without a save, make a new key pair.

:::tip Use your own key
To use a key that you made, select **Use my own key** and paste an unencrypted PKCS#8 RSA private key of 2048 bits or more (`-----BEGIN PRIVATE KEY-----`). LangGuard shows the public key of that key. If Okta has the key under a different key ID, enter that ID in **Key ID**.
:::

### Step 4: Add the Public Key in Okta

1. In Okta, open the app and go to the **General** tab
2. Under **Client Credentials**, click **Edit** and select **Public key / Private key**
3. Click **Add key**, paste the public key, and click **Done**
4. Click **Save**
5. Make sure that the key is **Active**

A new API Services app requires DPoP (**Require Demonstrating Proof of Possession (DPoP) header in token requests**). Leave this setting as it is. LangGuard supports it.

### Step 5: Grant the Scopes

1. Open the app and go to the **Okta API Scopes** tab
2. Click **Grant** for:
   - `okta.users.read` — Read users
   - `okta.groups.read` — Read groups
   - `okta.apps.read` — Read apps (only for **Sync service apps**)

`okta.groups.read` is necessary when **Sync group membership** is on or **Group IDs** is set. `okta.apps.read` is necessary only when **Sync service apps** is on. LangGuard asks Okta for it only then.

The Okta text for `okta.users.read` says that the scope reads user "credentials". A user read does not return passwords, password hashes or recovery answers. LangGuard keeps only the type of the account source, for example `OKTA` or `ACTIVE_DIRECTORY`.

### Step 6: Give the App an Admin Role

1. Open the app and go to the **Admin roles** tab
2. Click **Edit assignments**, then **Add assignment**
3. Select **Read-Only Administrator** and save

### Step 7: Test and Save in LangGuard

1. Set the sync options (see below)
2. Click **Test Connection**
3. Click **Save**

The connection test gets a new token, checks that the granted scopes include the scopes that your options need, and reads one user. When your options need groups, it also reads one group and checks each group in **Group IDs**. When **Sync service apps** is on, it also reads one app.

## Sync Options

| Option | Default | Effect |
|--------|---------|--------|
| **Group IDs** | All users | Sync only users in these groups. Separate IDs with commas. A group ID starts with `00g` and has 20 characters (in Okta: **Directory** > **Groups**, then the ID in the group's URL). |
| **Include inactive users** | Off | Also sync users whose account is suspended or deactivated. |
| **Sync group membership** | On | Read the groups of each user. |
| **Sync manager** | On | Read the manager of each user from the manager attribute. |
| **Manager attribute** | `managerId` | The profile attribute that holds the manager: the manager's email, Okta user ID, login or employee number. |
| **Department attribute** | `department` | The profile attribute that holds the department. |
| **Sync service apps** | Off | Add the API Services apps of your org as non-human identities. Needs the `okta.apps.read` scope. |

## What Gets Captured

### User Information

| Field | Description |
|-------|-------------|
| **Display Name** | Display name, else first and last name, else login |
| **Email** | Email address, else the login when it is an email address |
| **Job Title** | Title from the Okta profile |
| **Department** | From the department attribute |
| **Office Location** | City and country code |
| **Manager** | Reporting manager (if set) |
| **Account Status** | Enabled or disabled (see below) |
| **Okta Details** | Okta user ID, login, status, user type, account source, created and last login times, employee number, division, cost center and organization |

### Group Memberships

- The Okta groups the user belongs to
- Built-in groups, such as **Everyone**, are not included

### Account Status

| Okta status | Synced | Account enabled |
|-------------|--------|-----------------|
| Active, Provisioned, Recovery, Password expired, Locked out | Yes | Yes |
| Staged | Yes | No |
| Suspended, Deactivated | Only when **Include inactive users** is on | No |

### Shared Email Addresses

Okta does not require a unique email, but a login is unique. When more than one user has the same address, LangGuard gives the address to one user:

1. The user who signs in with it (it is that user's login), when the sync includes that user
2. Else the one user that the sync includes
3. Else no user

A user is synced when it owns its email or its login. For example, if user A signs in with `x@corp.com` and user B has `x@corp.com` only as email, A gets `x@corp.com` and B is synced under its own login.

### Service Apps

When **Sync service apps** is on, LangGuard adds each **API Services** app of your org as a non-human identity. In the [Data Catalog](/features/data-catalog), the app shows as a **Service account**.

| Field | Description |
|-------|-------------|
| **Name** | The app label, else the client ID |
| **Client ID** | Identifies the app in traces. If the app has a custom client ID, its app ID (`0oa...`) identifies it too. |
| **Account Status** | Enabled when the app is active, disabled when it is deactivated. A disabled account shows a **Disabled** chip. |
| **Okta Details** | App ID, status, created and last updated times, grant types, and whether the app requires DPoP |

LangGuard does not add:

- Other OIDC apps (web, single-page and native apps), also when they have the **Client Credentials** grant
- Deleted apps
- App owners. The Okta apps API has no owner field.

An app is not added when its client ID or app ID is already a key of a person, or of an identity from another source. The sync result then shows "Service app with client ID ... was not written". This stops an app with a custom client ID from taking the traces of a person.

When the [Non-Human Identity Violation](/policies/built-in-policies#non-human-identity-violation) policy is on (it is off by default), it flags a deactivated app that still makes AI calls.

### How Enrichment Works

LangGuard matches users from Okta to AI activity by:

1. Mapping email addresses from trace metadata to Okta users
2. Resolving Okta user IDs (`00u` followed by 17 letters and digits) in traces to their users
3. Looking up a user in Okta when a trace shows an email or an Okta user ID that the sync did not include. Users that your sync options leave out, for example a suspended user, are found and marked with the option that leaves them out.
4. With **Sync service apps** on, mapping the client ID of an API Services app in a trace to that app. LangGuard does not look up a client ID in Okta: a new app shows after the next sync.

Account status feeds [Identity Governance](/features/identity).

## Rate Limits

Okta rate limits are for the whole org. When less than 20% of an endpoint's limit is left, LangGuard waits for the limit to reset, so that your other integrations keep a part of it. If Okta answers `429 Too Many Requests`, LangGuard waits for the time that Okta gives and tries again.

The app list (**Sync service apps**) uses the Okta limit of `/api/v1/apps`, which is separate from the user limits. LangGuard reads 200 apps with each request.

Okta also has an **Application Rate Limits** tab on each app. It is an Okta setting, and LangGuard does not depend on it.

## Troubleshooting

### Okta Did Not Accept the Client ID or the Key

1. Verify the **Client ID**
2. Check that the public key is on the app and is **Active**
3. Check that the **Key ID** matches the key in Okta
4. If the key is lost, click **Generate new key pair** and add the new public key in Okta

### A Scope Is Missing

1. Open the app's **Okta API Scopes** tab
2. Grant the scope that the message names
3. To work without `okta.groups.read`, turn off **Sync group membership** and clear **Group IDs**
4. To work without `okta.apps.read`, turn off **Sync service apps**

When **Sync service apps** is on and the app does not have `okta.apps.read`, the sync result shows "Service app sync failed: Failed to fetch apps: 403". The users are still synced. Grant the scope, or turn off **Sync service apps**.

### Give the App the Read-Only Administrator Role

The app has no admin role, so Okta refuses each read. See [Step 6](#step-6-give-the-app-an-admin-role).

### The Admin Role of the App Cannot Read Apps

The role of the app does not let it list apps. The **Read-Only Administrator** role can list apps. See [Step 6](#step-6-give-the-app-an-admin-role).

### Service Apps Not Appearing

1. Check that **Sync service apps** is on and that the app has `okta.apps.read`
2. Check that the app is an **API Services** app. Other app types are not added.
3. Look at the sync result for "Service app with client ID ... was not written" (see [Service Apps](#service-apps))
4. A new app shows after the next sync

### No Okta Org at This URL

Use the URL of your Okta end-user dashboard. See [Step 1](#step-1-find-the-org-url).

### Okta Has No Group With These IDs

A group ID in **Group IDs** does not exist in your org. Correct or remove it.

If a group is deleted in Okta after you save, the sync skips that ID, syncs the users of the other groups, and shows "Okta has no group with ID ..." in the sync result.

### Users Not Appearing

1. Check that the user has an email address
2. Check that the user is in a group in **Group IDs**, if you set them
3. For a suspended or deactivated user, turn on **Include inactive users**
4. If another user has the same email address, see [Shared Email Addresses](#shared-email-addresses)

## Change the Org URL or the Key

- **A different org URL:** LangGuard removes the saved private key, because the key belongs to the app in the old org. Enter the client ID of the app in the new org, make a new key pair (or use your own key), and add the public key to that app.
- **A new key in the same org:** click **Generate new key pair**, add the new public key in Okta, and save. Okta can hold the old and the new key at the same time, so remove the old key after the save.

---

## Next Steps

- [Integrations Overview](/integrations) — See all available integrations
- [Identity Governance](/features/identity) — Govern human and non-human identities
- [Discovery](/features/discovery) — View user access summaries
- [SSO Settings](/settings/sso) — Configure Okta for login
