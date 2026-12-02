---
sidebar_position: 1
title: Settings Overview
description: Configure your LangGuard workspace, security, and integrations
---

# Settings Overview

LangGuard settings allow you to configure your workspace, manage users, and control platform behavior. Access settings via the **gear icon** in the bottom of the navigation sidebar or from the user menu.

:::info Admin Required
Most settings require the **admin** role. Members and viewers have read-only access to settings unless otherwise noted.
:::

## Settings Sections

### [General](/settings/general)
Configure your workspace name and display settings. On a private install, also set how LangGuard sends email.

---

### [API Keys](/settings/api-keys)
Generate and manage API keys for programmatic access and OTLP trace ingestion.

---

### [MCP Server](/settings/mcp-server)
Connect AI agents to LangGuard's governance control plane over the Model Context Protocol.

---

### [Arbiter Management](/settings/arbiter-management)
See every machine running the Arbiter daemon, its enforcement mode and verdict traffic, and relabel, remote-control, deactivate, or forget devices.

---

### [Arbiter Deployment](/settings/arbiter-deployment)
Install Arbiter hooks in Claude Code, Codex, Cursor, and Google Antigravity, connect to a remote daemon, or deploy Arbiter to Google Cloud or Azure.

---

### [Webhooks](/settings/webhooks)
Set up outbound webhooks to receive notifications when events occur in LangGuard.

---

### [Slack](/settings/slack)
Get approval requests in Slack, and quarantine or release agents with the `/langguard` command.

---

### [Microsoft Teams](/settings/teams)
Get approval requests in Microsoft Teams, and quarantine or release agents with commands.

---

### [Custom Checks](/settings/custom-checks)
Reusable Rego checks that gate workflow lifecycle stages.

---

### [Tags](/settings/tags)
Create and manage tags for organizing AI assets across Discovery and Data Catalog.

---

### [Audit Log](/settings/audit-log)
View all user and system actions, and configure SIEM forwarding.

---

### [Single Sign-On (SSO)](/settings/sso)
Configure SSO with Microsoft Entra ID, Google Workspace, or SAML 2.0, and set up role mapping.

---

### [Session Settings](/settings/session)
Configure session timeout and idle timeout durations.

---

### [User Management](/settings/user-management)
Invite users, assign roles, and manage workspace membership.

---

### [Cost Estimates](/settings/cost-estimates)
Configure cost-per-token rates for different models to power cost metrics in Trace Explorer and Monitoring.

---

### [Trace Retention](/settings/trace-retention)
Set what happens to traces as they get older: compress, archive to your object storage, or delete. Add rules that give different traces a different lifecycle.

---

### [Data Sources](/settings/data-sources)
Let a policy read a list or a JSON document that LangGuard gets from one of your systems on a schedule, for example a threat blocklist.

---

### [Enforcement Mode](/settings/enforcement-mode)
Switch the MCP gateway between Shadow mode, which does not block for a policy verdict and records what Enforce mode would do, and Enforce mode, which blocks your MCP tool calls.

---

### [AI Gateway](/settings/ai-gateway)
Route LLM calls and MCP tool calls through the LangGuard AI Gateway. Add models with your own provider keys, register MCP servers, and get the connection details for your agents.

- [Entra SSO for Copilot Cowork](/settings/ai-gateway/entra-cowork-plugin): let Microsoft Copilot Cowork call your governed MCP tools with each signed-in user's Microsoft Entra token, and generate the plugin package it installs.
