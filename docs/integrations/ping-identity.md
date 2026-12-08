---
sidebar_position: 18
title: Ping Identity
description: Connect LangGuard to Ping Identity (PingOne) for identity governance and user enrichment
---

# Ping Identity Integration

[Ping Identity](https://www.pingidentity.com) provides PingOne, a cloud identity and access management service. LangGuard integrates with PingOne to enrich trace data with user information and support identity governance. The integration is read-only: it never changes data in PingOne.

## Overview

The Ping Identity integration enables LangGuard to:

- **Enrich traces with user identity** — Map emails and PingOne user IDs in traces to real users
- **Track user-level AI usage** — See which users are using which AI tools
- **Group-based access analysis** — Understand AI usage by group and department
- **Support identity governance** — See the account status of each user

:::info SSO vs Identity Integration
This integration is for **user enrichment and governance**. To use PingOne or PingFederate for **Single Sign-On (login)**, see [SSO Settings](/settings/sso).
:::

## Prerequisites

- A PingOne organization, and the ID of the environment that holds your users
- The region of that environment
- PingOne admin access to create a Worker application and grant it a role
- LangGuard admin role

## Setup

### Step 1: Find the Region and the Environment ID

1. Sign in to the PingOne admin console
2. Look at the domain of the console URL. It gives the region:

   | Console domain | Region |
   |----------------|--------|
   | `console.pingone.com` | North America |
   | `console.pingone.eu` | Europe |
   | `console.pingone.ca` | Canada |
   | `console.pingone.com.au` | Australia |
   | `console.pingone.sg` | Singapore |
   | `console.pingone.asia` | Asia-Pacific |

3. Open the environment that holds your users
4. Go to **Settings** > **Environment Properties** and copy the **Environment ID**

### Step 2: Create a Worker Application

1. In the environment, go to **Applications** > **Applications** and click **+**
2. Name it "LangGuard directory sync"
3. Select the application type **Worker** and click **Save**
4. Open the **Configuration** tab and copy the **Client ID** and the **Client Secret**
5. Keep **Token Endpoint Authentication Method** at **Client Secret Basic**. LangGuard also accepts **Client Secret Post**.
6. Turn the application on with the toggle at the top

If you create the Worker application in a different environment (for example the Administrators environment), also copy the ID of that environment.

### Step 3: Grant the Role

A Worker application has no roles when you create it in the console.

1. Open the Worker application and go to the **Roles** tab
2. Click **Grant Roles**, then **Administrator Roles**
3. Select **Identity Data Read Only**
4. Limit the role to the environment that holds your users. You can limit it to populations instead.
5. Click **Save**

The role gives read access to users, groups, group membership, populations and schema attributes. It gives no write access.

:::tip Smallest set of permissions
Instead of **Identity Data Read Only**, you can create a custom role with only these permissions: `dir:read:user`, `dir:read:group`, `dir:read:groupMembership`, `dir:read:population` and `dir:read:schema`.

If you create the Worker application with the PingOne API, set `"assignActorRoles": false`, so that the application does not get the roles of its creator.
:::

### Step 4: Add Integration in LangGuard

1. Navigate to **Integrations** in the sidebar
2. Click **Add Integration**
3. Select **Identity Platforms** > **Ping Identity**
4. Enter:
   - **Region**: The region from Step 1
   - **Environment ID**: The environment from Step 1
   - **Client ID**: The Worker application client ID
   - **Client Secret**: The Worker application client secret
   - **Worker app environment ID (optional)**: Only if the Worker application is in a different environment
5. Set the sync options (see below)
6. Click **Test Connection**
7. Click **Save**

The connection test gets a new token, reads one user and, when **Sync group membership** is on, reads one group.

## Sync Options

| Option | Default | Effect |
|--------|---------|--------|
| **Population IDs** | All populations | Sync only users in these populations. Separate IDs with commas. Copy the IDs from **Directory** > **Populations**. |
| **Include disabled users** | Off | Also sync users whose PingOne account is disabled. |
| **Sync group membership** | On | Read the groups of each user, including nested and dynamic groups. |
| **Sync manager** | On | Read the manager of each user from the manager attribute. |
| **Manager attribute** | `manager` | The attribute that holds the manager: the manager's email, user ID or username. |
| **Department attribute** | `department` | The attribute that holds the department. |

### Manager and Department Attributes

PingOne has no standard manager or department attribute. Add them as custom attributes under **Directory** > **User Attributes**, or enter the names of the attributes that you already use.

- Attribute names are case-sensitive
- For a JSON or complex attribute, use a dot path, for example `employment.department`
- For an attribute with more than one value, LangGuard uses the first value

## What Gets Captured

### User Information

| Field | Description |
|-------|-------------|
| **Display Name** | Formatted name, else given and family name, else username |
| **Email** | Email address, else the username when it is an email address |
| **Job Title** | Title from the PingOne profile |
| **Department** | From the department attribute |
| **Manager** | Reporting manager, from the manager attribute (if set) |
| **Account Status** | Enabled or disabled |
| **PingOne Details** | PingOne user ID, username, population, user type, created time and last sign-on time |

### Group Memberships

- The PingOne groups the user belongs to, including nested and dynamic groups
- If the environment has more than 1000 groups, LangGuard reads the groups of each user instead of the members of each group

### Shared Email Addresses

PingOne does not require a unique email, and a username can be another user's email. When more than one user has the same address, LangGuard gives the address to the one user that the sync includes (it passes the disabled and population filters). If the sync includes no user with that address, the one user of any kind gets it. Otherwise no user gets it.

A user is synced only when it owns its email. For example, if `jdoe@corp.com` is the email of the enabled user `jdoe` and of a disabled former account, and **Include disabled users** is off, LangGuard syncs `jdoe`. If **Include disabled users** is on, both users are included, so neither owns the address and neither is synced.

Users that have no email address are not synced.

### How Enrichment Works

LangGuard matches users from PingOne to AI activity by:

1. Mapping email addresses from trace metadata to PingOne users
2. Resolving PingOne user IDs in traces to their users
3. Looking up a user in PingOne when a trace shows an email or a user ID that the sync did not include. Users that your sync options leave out, for example a disabled user, are found and marked with the option that leaves them out.

The synced **department** shows in the **Directory** details of each person in the
[Data Catalog](/features/data-catalog), and in the user card of a trace. Account
status feeds [Identity Governance](/features/identity).

## Rate Limits and Tokens

- PingOne limits the request rate for each license. When PingOne answers `429` with a `Retry-After` time, LangGuard waits and tries again, up to 3 times.
- An access token is valid for 60 minutes by default. During a long sync, LangGuard gets a new token when PingOne refuses the old one.

## Troubleshooting

### PingOne Rejected the Client ID or Client Secret

1. Verify the **Client ID** and **Client Secret** from Step 2
2. Check that the **Region** matches the domain of your PingOne admin console

### The PingOne Worker Application Is Disabled

Turn on the Worker application with the toggle at the top of its page (**Applications** > **Applications**).

### Unsupported Token Authentication Method

Set **Token Endpoint Authentication Method** to **Client Secret Basic** or **Client Secret Post** (Step 2).

### Environment Not Found in the Region

The **Environment ID** is wrong, or the environment is in a different region.

### The Worker Application Cannot Read Users

Grant the **Identity Data Read Only** role on the environment (Step 3).

### The Worker Application Can Read Users but Not Groups

The role does not include group read. Grant **Identity Data Read Only**, or turn off **Sync group membership**.

### Population IDs Are Not Valid

A **Population IDs** value is not a population ID. Copy the IDs from **Directory** > **Populations**.

### PingOne Correlation ID

When PingOne refuses the token request, the message ends with a PingOne correlation ID. Give this ID to Ping support if you need help.

---

## Next Steps

- [Integrations Overview](/integrations) — See all available integrations
- [Identity Governance](/features/identity) — Govern human and non-human identities
- [Discovery](/features/discovery) — View user access summaries
- [SSO Settings](/settings/sso) — Configure Ping Identity for login
