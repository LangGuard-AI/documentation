---
sidebar_position: 16
title: Codex
description: Connect OpenAI Codex to LangGuard for telemetry, AI Gateway enforcement and governed MCP tools
---

# Codex Integration

[Codex](https://developers.openai.com/codex) is the coding agent of OpenAI. It runs as a CLI,
as an IDE extension and as a desktop app. LangGuard connects to Codex in three ways through
`config.toml`. You can use one, two or all three. To enforce policies on the tool calls of
Codex with hooks, see [Arbiter Deployment](/settings/arbiter-deployment#codex).

## Overview

| Part | What it does | API key scope |
|---|---|---|
| [Telemetry](#send-telemetry) | Codex sends its events as OpenTelemetry logs. LangGuard makes one trace for each Codex conversation: prompts, model calls, tool approvals and tool results. | **Ingest** |
| [AI Gateway](#send-model-calls-through-the-ai-gateway) | Codex sends its model calls to the LangGuard AI Gateway. The gateway applies your policies and guardrails to each call. | **AI Gateway** |
| [MCP gateway](#connect-mcp-servers-through-the-mcp-gateway) | Codex gets the tools of your MCP servers from the LangGuard MCP gateway. LangGuard applies your policies to each tool call. | **AI Gateway** |

## Prerequisites

- Codex installed: the CLI, the IDE extension or the desktop app.
- The LangGuard admin role.
- API keys from **Settings > API Keys**: a key with the **Ingest** scope for telemetry, and a
  key with the **AI Gateway** scope for the AI Gateway and the MCP gateway. In a Databricks
  App, use a Databricks token in place of the Ingest key for telemetry.
- For the AI Gateway: at least one model in **Settings > AI Gateway > Models**. See
  [AI Gateway](/settings/ai-gateway).
- For the MCP gateway: at least one MCP server in **Settings > AI Gateway > MCP Servers**.

The AI Gateway and the MCP gateway are not available when LangGuard runs as a
[Databricks App](/private-install/databricks-app). In that case, use only the telemetry part.

The **Codex** card in **Integrations** shows the telemetry, AI Gateway and all-servers MCP
snippets with the URLs of your workspace filled in. In the card, replace `YOUR_API_KEY` with
the key for that part, and `YOUR_MODEL` with a model alias.

## Where Codex reads its settings

All the settings on this page go in the Codex configuration file:

- macOS and Linux: `~/.codex/config.toml`
- Windows: `%USERPROFILE%\.codex\config.toml`

If the environment variable `CODEX_HOME` is set, Codex reads `config.toml` in that folder
instead. If Codex runs in WSL, it reads `~/.codex/config.toml` in the Linux distribution, not
the Windows file. Otherwise the CLI, the IDE extension and the desktop app use the same file.
Restart Codex after you change it.

In the examples, replace `<workspace>` with the name of your LangGuard workspace. On a private
install, replace `https://<workspace>.app.langguard.ai` with the URL of your install.

## Send telemetry

Add this section to `config.toml`. Replace `YOUR_INGEST_KEY` with a key that has the
**Ingest** scope.

```toml
[otel]
exporter = { otlp-http = { endpoint = "https://<workspace>.app.langguard.ai/v1/logs", protocol = "binary", headers = { "Authorization" = "Bearer YOUR_INGEST_KEY" } } }
```

| Setting | Value |
|---|---|
| `exporter` | Sends the events to the LangGuard OTLP logs endpoint. The `endpoint` is the full URL, including `/v1/logs`. |
| `environment` | Optional. A name for the environment, for example `"prod"`. Codex adds it to each event. |
| `log_user_prompt` | Optional. With `true`, Codex adds the text of each prompt to its events. LangGuard does not show the prompt text, so you do not need this setting. |

Do not set `trace_exporter`. With it, Codex sends its internal timing spans. These spans do not
show agent activity.

To verify, start a Codex conversation and send a prompt. The conversation shows in
**Trace Explorer** after some seconds.

### Databricks App

When LangGuard runs as a Databricks App, Codex sends the events to the OTLP endpoint of your
Databricks workspace. The request needs a Databricks token and the name of the LangGuard logs
table in the `X-Databricks-UC-Table-Name` header. After the setup of the app selects the
catalog and the tables, the **Codex** card shows this snippet with the endpoint and the table
of your workspace. Before that, the card shows the generic snippet.

## Send model calls through the AI Gateway

Add these settings to `config.toml`. Put `model_provider` and `model` at the top of the
file, above the first section. Replace `YOUR_GATEWAY_KEY` with a key that has the
**AI Gateway** scope.

```toml
model_provider = "langguard"
model = "<model-alias>"

[model_providers.langguard]
name = "LangGuard AI Gateway"
base_url = "https://<workspace>.app.langguard.ai/aigateway/v1"
wire_api = "responses"
experimental_bearer_token = "YOUR_GATEWAY_KEY"
```

| Setting | Value |
|---|---|
| `model_provider` | The provider that Codex uses. Put it at the top level of the file, not in a `[profiles.<name>]` table. |
| `model` | The **Model alias** of a model in **Settings > AI Gateway > Models**. |
| `base_url` | The gateway URL, then `/v1`. Codex adds `/responses`. |
| `wire_api` | Must be `"responses"`. Codex uses only the OpenAI Responses API. |
| `experimental_bearer_token` | The API key. |

When a policy blocks a request, the gateway stops the request and the Codex turn ends.

### Models in the desktop app

The desktop app uses `model` from `config.toml` as the default model for a new chat. If you
select another model in its model picker before the first message, or set it as the default,
the app writes that model to `model` in `config.toml`. The CLI and the IDE extension then use
that model too. In a chat that has already started, the selection changes only that chat.

For each model that you select in the app, add a model with the same alias in
**Settings > AI Gateway > Models**. If the alias does not exist, the gateway refuses the
request.

Codex sends the requests of the desktop-app models in a reduced format ("responses lite").
For these requests, the gateway removes the web search tool of Codex before it sends the
request to the provider. Web search is not available for these models through the AI Gateway.

### Keep the key out of the file

Codex can read the key from an environment variable. Use `env_key` in place of
`experimental_bearer_token`:

```toml
[model_providers.langguard]
name = "LangGuard AI Gateway"
base_url = "https://<workspace>.app.langguard.ai/aigateway/v1"
wire_api = "responses"
env_key = "LANGGUARD_API_KEY"
```

The desktop app sees an environment variable only if the variable is set for your user
account before the app starts. If you are not sure, keep the key in the file, and make sure
that only you can read the file.

## Connect MCP servers through the MCP gateway

The gateway puts the server ID and a hyphen before the name of each tool, for example
`github-create_issue`. This applies to both endpoints below.

### All servers

This entry gives Codex the tools of all the MCP servers that the key can reach:

```toml
[mcp_servers.langguard]
url = "https://<workspace>.app.langguard.ai/aigateway/mcp"
http_headers = { "Authorization" = "Bearer YOUR_GATEWAY_KEY" }
```

To read the key from an environment variable, use
`bearer_token_env_var = "LANGGUARD_API_KEY"` in place of `http_headers`.

### One server

To connect one MCP server only, use the endpoint of that server. In
**Settings > AI Gateway > MCP Servers**, open the **⋯** menu of the server and click
**Connection details**. Use the **Endpoint** URL. The `<server-id>` segment in that URL is
also the `<server-id>` in the `x-mcp-<server-id>-authorization` header.

```toml
[mcp_servers.github]
url = "https://<workspace>.app.langguard.ai/aigateway/github/mcp"
http_headers = { "Authorization" = "Bearer YOUR_GATEWAY_KEY" }
```

### Servers that use OAuth

OAuth sign-in does not work through the all-servers endpoint, because one OAuth token cannot
be used for more than one provider. Give each server that uses OAuth its own entry. Send the
LangGuard key in the `x-langguard-api-key` header, so that `Authorization` stays free for the
OAuth token:

```toml
[mcp_servers.jira]
url = "https://<workspace>.app.langguard.ai/aigateway/jira/mcp"
http_headers = { "x-langguard-api-key" = "YOUR_GATEWAY_KEY" }
```

Then sign in to the server:

```bash
codex mcp login jira
```

Sign-in works only when OAuth sign-in through the gateway is turned on for your deployment.
If **Connection details** of the server says that it is not turned on, sign-in cannot work.
See [Connection details](/settings/ai-gateway#connection-details).

### Credentials for each request

If an MCP server needs a credential from the caller, send it in the
`x-mcp-<server-id>-authorization` header. This example reads the value from the environment
variable `GITHUB_MCP_AUTH`, which contains `Bearer <token>`:

```toml
[mcp_servers.github]
url = "https://<workspace>.app.langguard.ai/aigateway/github/mcp"
http_headers = { "Authorization" = "Bearer YOUR_GATEWAY_KEY" }
env_http_headers = { "x-mcp-github-authorization" = "GITHUB_MCP_AUTH" }
```

### Models and MCP tool calls

How Codex gives the MCP tools to the model depends on the value of `model`:

- **A model that Codex knows**, for example a model in the model picker of the desktop app:
  Codex tells the model the name of each MCP entry in `config.toml` (for example
  `mcp__langguard`). The model calls an MCP tool through the `exec` tool of Codex, and Codex
  sends the call to the MCP gateway. The MCP gateway applies your policies to each call.
- **Another name:** Codex logs `Model metadata for <model> not found`. It sends the MCP tools
  to the model in a namespace `mcp__<entry>` and changes each `-` in the tool names to `_`.
  The AI Gateway checks each tool call in the reply of the model. LangGuard cannot match the
  changed tool names to the tools of the MCP server, so MCP Enforcement can block the call.

If Codex must call MCP tools through the MCP gateway, give the model alias in
**Settings > AI Gateway > Models** the name of a model that Codex knows.

For more about the MCP gateway, see [AI Gateway](/settings/ai-gateway#connection-details).

## What Gets Captured

The telemetry gives one trace for each Codex conversation. The AI Gateway and the MCP gateway
also record each model call and each tool call that goes through them.

### Conversations

| Event | Shows in the trace as |
|---|---|
| A conversation starts | **Conversation Starts** |
| The user sends a prompt | **User Prompt** |
| Codex calls the model | **API Request**, then **API Response** with the token counts |
| The first token arrives | **Turn Ttft** |

The trace user is the email of the account signed in to Codex, when Codex sends it. The agent is the name of the
Codex client, for example `codex_exec` for `codex exec`.

### Tool calls

| Event | Shows in the trace as |
|---|---|
| Codex or the user approves or denies a tool call | **Tool Decision: \<tool\> (\<decision\>)** |
| A tool call completes | **Tool: \<tool\>**, with the arguments and the duration. A failed call shows an error status. |

Tool calls include shell commands that Codex runs on the computer, file edits and MCP tool
calls.

### Token usage

LangGuard adds the input and output tokens of all the model calls in the conversation to the
trace.

## Troubleshooting

### No Traces Appearing

1. Make sure that the `[otel]` section is in the file that Codex reads, and restart Codex.
2. Make sure that the `endpoint` ends with `/v1/logs`.
3. Make sure that the key has the **Ingest** scope. A key with the **AI Gateway** scope cannot
   send telemetry.
4. Make sure that the computer can connect to your LangGuard URL.

### Model Calls Fail

- **`Model "<name>" is not available` (403):** the `model` value, or the model that you
  selected in the desktop app, is not a model alias in **Settings > AI Gateway > Models**.
- **`wire_api` error:** set `wire_api = "responses"`. Codex does not support the chat
  completions format.
- **401 Unauthorized:** the key is missing, not correct, or revoked.
- **403 Forbidden** (`This LangGuard API key is not permitted to use the AI Gateway`): the
  scope of the key cannot use the gateway, for example **Ingest**. Use a key with the
  **AI Gateway** scope.
- **The desktop app does not use the gateway:** make sure that `model_provider = "langguard"`
  is at the top level of `config.toml`, not in a profile. If you select a different model
  provider in the desktop app, the app replaces `model_provider` in `config.toml`. Set it back
  to `"langguard"`.

### MCP Tools Do Not Appear

- Run `codex mcp list` to see the servers that Codex loaded.
- Make sure that the key has the **AI Gateway** scope.
- For a server that uses OAuth, use the URL of that server, not `/aigateway/mcp`, and run
  `codex mcp login <name>`.
- If a policy message says that MCP Enforcement blocks `mcp__<entry>__<server-id>_<tool>` (an
  all-servers entry) or `<server-id>_<tool>` (an entry for one server), the tool name does not
  match: Codex changed each `-` in the tool name to `_`. The model alias is not a model that
  Codex knows. See [Models and MCP tool calls](#models-and-mcp-tool-calls).

---

## Next Steps

- [AI Gateway](/settings/ai-gateway) — Models, MCP servers and guardrails
- [Integrations Overview](/integrations) — See all available integrations
- [Claude Code](/integrations/claude-code) — Another coding agent integration
- [Arbiter Deployment](/settings/arbiter-deployment#codex) — Install the Arbiter hooks plugin for Codex
