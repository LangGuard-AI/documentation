---
sidebar_position: 8
title: Microsoft Teams
description: Get approval requests in Microsoft Teams, and quarantine or release agents with commands
---

import ThemedImage from '@theme/ThemedImage';

# Microsoft Teams

LangGuard sends approval requests to a Microsoft Teams channel. Approvers select
**Approve** or **Deny** in the card. Admins can also quarantine and release agents with
commands in the channel.

**Navigation:** Settings > Microsoft Teams (`/settings/teams`)

Microsoft Teams is optional. Approval requests always appear on the Monitoring page.

## Select an option

LangGuard has two ways to send to Teams:

| Option | What it does | Inbound access to LangGuard |
|--------|--------------|-----------------------------|
| **The LangGuard app for Teams** | Posts approval requests as cards in one channel. Approvers decide in the card. Admins quarantine and release agents with commands. LangGuard posts quarantine notices. | Required. Microsoft sends Teams events to `https://<your LangGuard address>/api/teams/messages`. |
| **The Microsoft Teams alert destination** | Posts alerts and approval notices to a channel through a Teams Workflows webhook. It is one-way. Its buttons open LangGuard. | Not required. |

If Microsoft cannot reach LangGuard from the internet, use the alert destination. See
[Microsoft Teams destination](/settings/webhooks#microsoft-teams-destination).

The rest of this page is about the LangGuard app for Teams. Your organization registers
its own app in Microsoft Teams, as it does for the [Slack](/settings/slack) app.

## Prerequisites

| Task | LangGuard role | Microsoft role or setting |
|------|----------------|---------------------------|
| Register the app (step 1) | Admin | The Application Developer role in Microsoft Entra ID, or a role with more access, to register an application. |
| Install the app in one team (step 2) | Admin | The org-wide setting for custom apps is on, and the app setup policy of the user has **Upload custom apps** on. A team owner can then upload to the team. A member who is not an owner can upload only if the team also has **Allow members to upload custom apps** on. |
| Install the app for the whole organization (step 2) | Admin | Global Administrator or Teams Administrator, in the Teams admin center. |
| Select the channel (step 3) | Admin | None |
| Approve or deny in Teams | Member or Admin | None. A Viewer cannot decide. |
| Quarantine or release an agent with a command | Admin | None |

The app needs no Microsoft Graph permissions.

## Set up the app

The page shows three steps. Each step shows its state, so you can stop and continue
later.

### 1. Register the app

<ThemedImage
  alt="Microsoft Teams settings, step 1: Register the app"
  sources={{
    light: '/img/settings-teams-register-light.png',
    dark: '/img/settings-teams-register.png',
  }}
/>

1. Click **Open the Teams Developer Portal**. The link opens the Teams Developer Portal
   (`https://dev.teams.microsoft.com/bots`).
2. In the Developer Portal, select **New bot** and give it a name.
3. In LangGuard, copy the **Messaging endpoint**. It has the form
   `https://<your LangGuard address>/api/teams/messages`.
4. In the Developer Portal, paste the messaging endpoint into the endpoint address of
   the app.
5. In the Developer Portal, add a client secret. Copy the secret value, not the secret
   ID.
6. In LangGuard, fill in the fields:
   - **Bot ID**: the ID that the Developer Portal shows for the app.
   - **Directory (tenant) ID**: the ID of your Microsoft Entra directory. If your
     organization signs in to LangGuard with Microsoft, LangGuard fills in this field
     from that setting.
   - **Client secret**: the secret value.
   - **Microsoft cloud**: **Public (worldwide)**, **US Government (GCC)** or
     **US Government (GCC High)**. See [Supported clouds](#supported-clouds).
7. Click **Check and save**. LangGuard asks Microsoft for a token with these values. If
   Microsoft refuses, the page shows the error next to the incorrect field. See
   [Troubleshooting](#troubleshooting).

If the page shows "Microsoft cannot reach this address from the internet", your
LangGuard address is a local or private address. Use the alert destination, or give
LangGuard a public HTTPS address. See [Private installs](#private-installs).

### 2. Install the app in Teams

<ThemedImage
  alt="Microsoft Teams settings, step 2: Install the app in Teams"
  sources={{
    light: '/img/settings-teams-install-light.png',
    dark: '/img/settings-teams-install.png',
  }}
/>

1. Click **Download app package**. LangGuard makes the file `langguard-teams-app.zip`
   for your Bot ID and your LangGuard address.
2. Upload the package in one of two ways:
   - **For one team**: in Teams, open **Apps**, then **Manage your apps**,
     **Upload an app** and **Upload a custom app**. Select the package, then
     **Add to a team**.
   - **For the whole organization**: in the Teams admin center, open **Teams apps**,
     **Manage apps** and **Upload new app**. Alternatively, in the Developer Portal,
     select **Apps** > **Import app**, then **Publish** > **Publish to org**, and
     approve the request in the Teams admin center. Then add the app to a team.
3. Wait for Teams to report the install. The page updates by itself. LangGuard posts a
   card in the team that tells an administrator to finish the setup in LangGuard.

If your organization blocks custom app upload, click
**Copy steps for your Teams administrator**. LangGuard copies a message with the upload
steps and the messaging endpoint. Send the message and the package to your Teams
administrator.

### 3. Select the approval channel

<ThemedImage
  alt="Microsoft Teams settings, step 3: Select the approval channel"
  sources={{
    light: '/img/settings-teams-channel-light.png',
    dark: '/img/settings-teams-channel.png',
  }}
/>

1. The step shows "Added to *team* by *name*". This is the team that installed the
   app. LangGuard uses the team only after an administrator confirms it.
2. Select a **Channel**. Only standard channels are listed. Private and shared channels
   are not.
3. Click **Confirm and use this channel**. LangGuard posts a test card to the channel
   before it saves the channel.

After the first confirmation, the button is **Save channel**. **Send test card** posts
another test card.

LangGuard connects to one team for each organization. If someone adds the app to a
second team, the app replies in that team with the name of the connected team.
LangGuard does not change the connection.

### After the setup

Below the steps, the page shows these sections:

- **Health**: the last card delivered, the last interaction received and the last
  delivery error.
- **Linked approvers**: the Teams accounts that are linked to LangGuard users. An admin
  can unlink an account.
- **Approvals**: the expiry of pending requests and the safe argument preview. These
  settings also apply to Slack.

## What approvers see

An escalation posts one approval card to the channel. The card shows the policy, the
agent, the tool and, if the preview is on, the argument preview.

- **Approve** and **Deny** record the decision with the LangGuard role of the person at
  the time of the click. A Viewer cannot decide.
- The **Remember this decision** toggle makes the approval a standing rule. For a
  critical policy, **Approve** with **Remember this decision** asks for a confirmation
  in the card.
- **Open in LangGuard** opens the request in LangGuard.
- An approval request for an agent in your catalog also has a **Quarantine agent**
  button. It opens the quarantine form in the card.
- LangGuard accepts a click only on the card in the approval channel. It refuses clicks
  from a personal chat or a group chat.
- A decision in LangGuard or in Slack updates the Teams card. A decision in Teams also
  updates the Slack message.
- When a request expires, the card shows that. Expiry never unblocks a call. The next
  attempt asks again.
- LangGuard puts repeated blocked attempts for one request in the thread of its card.
  When many requests arrive in a short time, LangGuard posts one summary card.

A policy can send its approval requests to another channel of the connected team. Set
**Teams channel for approvals** in the enforcement plan of the policy. If LangGuard
cannot post to that channel, it posts to the default channel and writes a note in
**Health**.

## Who can approve

LangGuard must know which LangGuard user clicked **Approve** or **Deny**. It uses the
Microsoft Entra object ID of the person in Teams.

- **Automatic match.** If your organization signs in to LangGuard with Microsoft Entra
  [single sign-on](/settings/sso), in the same Entra directory as Teams, LangGuard
  finds the user with no link step. If more than one LangGuard user matches, LangGuard
  refuses the decision.
- **Link my Teams account.** In all other cases, each approver links once.

To link your Teams account:

1. In LangGuard, open **Settings > Microsoft Teams** and click
   **Link my Teams account**. LangGuard shows **Your code** and the
   **Message to send**. The code works once and expires in 10 minutes.
2. In Teams, open a private chat with the LangGuard app and send `link <code>`.
3. The page shows "Your Teams account is linked."

<ThemedImage
  alt="Link my Teams account, with the code and the message to send"
  sources={{
    light: '/img/settings-teams-link-light.png',
    dark: '/img/settings-teams-link.png',
  }}
/>

:::warning Send the code only in a private chat
The app does not accept a code in a team channel, because everyone in the channel can
see it. LangGuard cancels a code that you send in a channel. Make a new code and send
it in a private chat with the app.
:::

If a person who is not linked clicks a button, Teams shows a reply that only that
person can see. The reply tells them how to link.

## Commands

Mention the app in the team channel, then type the command. The app answers commands
only after an admin confirms the team in step 3. The quarantine commands need a linked
Teams account.

| Command | Result | Who |
|---------|--------|-----|
| `@LangGuard quarantine <agent name>` | Shows a card to [quarantine the agent](/features/agent-quarantine), with a **Reason** and an **Expiry** | Admins |
| `@LangGuard release <agent name>` | Shows a card with a **Release** button for the quarantined agent | Admins |
| `@LangGuard quarantined` | Shows how many agents are quarantined, with an **Open in LangGuard** button | Members and admins |
| `@LangGuard help` | Shows the commands | All people in the team |

LangGuard reads your LangGuard role again on each command and on each click. If your
role is not admin, LangGuard replies "Only LangGuard admins can quarantine or release
an agent."

### Quarantine an agent

1. Send `@LangGuard quarantine <agent name>`.
2. The card shows the agent and the **Identities that will be bound**.
3. Enter the **Reason**.
4. Select the **Expiry**: **Until released**, **1 hour**, **24 hours** or **7 days**.
5. Click **Quarantine**.

LangGuard replies "*name* is quarantined. LangGuard blocks its calls now."

### Release an agent

1. Send `@LangGuard release <agent name>`.
2. Click **Release**, then confirm with **Release**.

A ban-based quarantine has no **Release** button. The card shows "This agent is banned.
Change the approval status in LangGuard to release it." See
[Banned agents](/features/agent-quarantine#banned-agents).

### Quarantine notices {#quarantine-notices}

When an agent is quarantined from any surface, LangGuard posts a notice to the approval
channel. The notice shows the agent, who placed the quarantine and from where, the
time, the expiry, the reason and the identities. An active quarantine has a
**Release** button, except a ban-based one. A change or a release updates the same
card. A released quarantine has a **Quarantine again** button.

## Differences from Slack

- Everyone in the channel sees the replies to commands. Teams has no private reply to a
  mention.
- `quarantined` shows the number of quarantined agents and an **Open in LangGuard**
  button. It does not show the list of agents.
- The quarantine card asks for the reason and the expiry in the card.
- Only standard channels are available. Private and shared channels are not.
- An account link starts in LangGuard with a code.

## Change the client secret

A client secret expires. When Microsoft refuses the secret, the page shows
"Microsoft refused the app client secret", and LangGuard does not post approval
requests to Teams. To change the secret:

1. Click **Enter a new client secret**.
2. Paste the new secret value.
3. Click **Check and save**.

You do not need to install the app again. To change the Bot ID, disconnect Microsoft
Teams first.

## Disconnect Microsoft Teams

Click **Disconnect Microsoft Teams**, then **Disconnect**. LangGuard stops posting
approval requests to Teams. Pending cards change to "Teams approvals are paused", and
LangGuard removes all linked Teams accounts. LangGuard keeps the app registration, so
you can connect a team again. Escalations continue to queue on the Monitoring page.

## Supported clouds {#supported-clouds}

| Cloud | Supported | Registration path |
|-------|-----------|-------------------|
| Public (worldwide) | Yes | Teams Developer Portal |
| US Government (GCC) | Yes | Teams Developer Portal |
| US Government (GCC High) | Yes | Azure Bot in Azure Government |
| US Government (DoD) | No | None |

### Register the app for GCC High

:::caution Not yet confirmed
These steps are not yet confirmed against a GCC High organization. The screen names in
step 1 and step 4 can be different. Azure Government can also require a subscription
with a specific role for the Azure Bot resource.
:::

1. In the Azure Government portal (`portal.azure.us`), create an **Azure Bot**
   resource. Select the single-tenant app type, and create a new app registration in
   your Entra directory.
2. In the Azure Bot resource, open **Configuration**. Set the messaging endpoint to the
   **Messaging endpoint** that LangGuard shows in step 1. Copy the
   **Microsoft App ID**. This is the **Bot ID** in LangGuard.
3. Open the app registration. Copy the **Directory (tenant) ID**. Under
   **Certificates & secrets**, make a client secret and copy its value.
4. In the Azure Bot resource, open **Channels** and add the **Microsoft Teams** channel
   for Government.
5. In LangGuard, select **US Government (GCC High)** as the **Microsoft cloud** and
   save the values.

## Private installs {#private-installs}

On a [private install](/private-install), the setup is the same as on the hosted
product. No operator step is necessary, and the integration needs no new required
environment variable.

- Only `POST /api/teams/messages` needs inbound HTTPS access from Microsoft. The path
  must have a certificate from a public certificate authority. No other LangGuard path
  must be public for the integration.
- LangGuard finds the app registration from the Bot ID, not from the host name. The
  host name of the install does not need a specific form.
- If Microsoft cannot reach LangGuard, use the
  [Microsoft Teams alert destination](/settings/webhooks#microsoft-teams-destination).
- In a [Databricks App](/private-install/databricks-app), the LangGuard app for Teams
  is not available. The page shows "Microsoft Teams is not available on this
  deployment". The alert destination works.

## Troubleshooting {#troubleshooting}

| What the page shows | Cause | What to do |
|---------------------|-------|------------|
| Microsoft does not know this Directory (tenant) ID. Copy it from the app registration. | The Directory (tenant) ID is incorrect. | Copy the directory ID from the Microsoft Entra admin center or from the app registration. |
| Microsoft does not know this Bot ID in this directory. Check the Bot ID and the Directory ID. | The Bot ID is incorrect, or the app is in another directory. | Copy the Bot ID from the Developer Portal. Make sure that the Directory (tenant) ID is the directory of the app. |
| Microsoft refused this client secret. Copy the secret value, not the secret ID. | The client secret is incorrect. | Copy the secret value. If you cannot see it, make a new client secret. |
| This client secret has expired. Make a new client secret for the app and paste it here. | The client secret expired. | Make a new client secret in the Developer Portal and save it. |
| Microsoft refused the app client secret | The saved secret stopped working, usually because it expired. | Click **Enter a new client secret**. See [Change the client secret](#change-the-client-secret). |
| Another organization already uses this Bot ID. Register a new app for this organization. | The Bot ID belongs to another organization in LangGuard. | Register a new app. |
| Microsoft cannot reach this address from the internet, and the app needs inbound HTTPS access to it. | The LangGuard address is a local or private address. | Give LangGuard a public HTTPS address for `/api/teams/messages`, or use the alert destination. |
| Step 2 shows "Waiting for Teams to report the install" and does not change. | Your organization blocks custom app upload, or the app is not in a team yet. | Click **Copy steps for your Teams administrator** and send the steps and the package to your Teams administrator. If you uploaded the package, add the app to a team. If the page still waits, make sure that Microsoft can reach the messaging endpoint. |
| Add the LangGuard app to a team in Microsoft Teams first. | No team has reported an install. | Do step 2. |
| LangGuard cannot post to this channel. Check that the LangGuard app is still in the team. | Someone removed the app from the team, or the app has no access to the channel. | Add the app to the team again, or select another channel. |
| The channel is not in the **Channel** list, or the list is empty. | The channel is private or shared. Only standard channels are listed. | Use a standard channel. |
| Microsoft Teams is busy. Try again in a minute. | Microsoft Teams throttled LangGuard. | Try again after one minute. |

## Next steps

- [Agent Quarantine](/features/agent-quarantine): what a quarantine blocks
- [Webhooks](/settings/webhooks#microsoft-teams-destination): the Microsoft Teams alert destination
- [Single Sign-On](/settings/sso): sign in with Microsoft Entra ID
- [Slack](/settings/slack): approval requests in Slack
