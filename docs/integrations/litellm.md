---
sidebar_position: 7
title: LiteLLM
description: Connect LangGuard to LiteLLM for unified LLM proxy observability
---

# LiteLLM Integration

[LiteLLM](https://litellm.ai) is a unified LLM proxy that provides a single interface to call 100+ LLM APIs. LangGuard integrates with LiteLLM to monitor all model traffic flowing through your proxy.

## Overview

The LiteLLM integration enables LangGuard to:

- **Discover MCP servers, MCP tools, and identities** (teams and users) on your LiteLLM proxy, and which teams and users can reach which servers and tools
- **Monitor all LLM calls** routed through your LiteLLM proxy, when the proxy
  [forwards its traces with OpenTelemetry](#forward-traces-with-opentelemetry)
- **Track usage per model and provider** across your organization
- **Capture request/response data** for policy evaluation
- **Analyze costs and performance** across models
- **Enforce policies in real time** by auto-installing guardrails into your proxy

The integration itself polls your proxy for its inventory. It does not pull traces from the proxy.
Traces reach LangGuard only when you set up OpenTelemetry forwarding on the proxy.

## Prerequisites

- A running LiteLLM proxy instance
- A LiteLLM master key or virtual key. To install guardrails, use a key with admin access to the proxy.
- LangGuard admin role

## Setup

### Step 1: Get Your Credentials

From your LiteLLM deployment:

1. Locate the base URL of your proxy (e.g., `https://litellm.yourcompany.com`)
2. Copy your **master key** or a **virtual key** (it starts with `sk-`)

LangGuard uses this key to poll the proxy for discovery. If you select **Install LangGuard
guardrails**, LangGuard also uses it as the bearer token for the proxy admin API, so use a
key with admin access in that case.

### Step 2: Add Integration in LangGuard

1. Navigate to **Integrations** in the sidebar
2. Click **Add Integration**
3. Under **AI Gateways**, select **LiteLLM**
4. Enter:
   - **Connection Name** (optional): A friendly name (e.g., "Production LiteLLM Proxy")
   - **LiteLLM Virtual Key**: Your LiteLLM master key or virtual key
   - **Proxy Base URL**: Your LiteLLM proxy endpoint (see
     [Proxy URL requirements](#proxy-url-requirements))
   - **Poll Interval (seconds)** (optional): How often LangGuard polls the proxy for
     discovery. The default is 300. The minimum is 30. Enter a whole number.
   - **Install LangGuard guardrails on this LiteLLM proxy** (optional): Auto-install
     real-time policy enforcement (see [Real-time guardrails](#real-time-guardrails))
5. Click **Connect LiteLLM**

The dialog has no separate **Test Connection** or **Save** button. When you click
**Connect LiteLLM**, LangGuard tests the connection first. If the test fails, the dialog shows
the error and LangGuard does not save the integration. To test the connection again later,
open the menu of the integration and select **Test Connection**.

The dialog also has a collapsible **OpenTelemetry forwarding setup** section. See
[Forward traces with OpenTelemetry](#forward-traces-with-opentelemetry).

## Forward traces with OpenTelemetry

LiteLLM sends traces to LangGuard through its OpenTelemetry callback. Set it up on the proxy.
The **OpenTelemetry forwarding setup** section of the LiteLLM dialog shows these settings with
your LangGuard address filled in.

1. Enable the OTEL callback in your LiteLLM `config.yaml`. LiteLLM reads this setting only from
   the file. It has no environment variable for it.

   ```yaml
   litellm_settings:
     success_callback: ["otel"]
   ```

2. Set the exporter settings. Use one of the two ways below. In both, replace
   `<your-langguard-address>` with the address you use to open LangGuard, and `YOUR_API_KEY`
   with an ingest API key.

   **In `config.yaml`**, in an `environment_variables` block. You can add it to the same file as
   the callback:

   ```yaml
   environment_variables:
     OTEL_EXPORTER_OTLP_ENDPOINT: "https://<your-langguard-address>"
     OTEL_EXPORTER_OTLP_PROTOCOL: "http/protobuf"
     OTEL_EXPORTER_OTLP_HEADERS: "Authorization=Bearer YOUR_API_KEY"
     OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: "https://<your-langguard-address>/v1/traces"
     OTEL_EXPORTER_OTLP_TRACES_PROTOCOL: "http/protobuf"
     OTEL_EXPORTER_OTLP_TRACES_HEADERS: "Authorization=Bearer YOUR_API_KEY"
   ```

   The file then contains the ingest API key. Limit who can read it.

   **As environment variables** of the proxy process:

   ```bash
   export OTEL_EXPORTER_OTLP_ENDPOINT="https://<your-langguard-address>"
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_HEADERS="Authorization=Bearer YOUR_API_KEY"
   export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="https://<your-langguard-address>/v1/traces"
   export OTEL_EXPORTER_OTLP_TRACES_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_TRACES_HEADERS="Authorization=Bearer YOUR_API_KEY"
   ```

3. Restart the LiteLLM proxy.

:::note
Configure these settings before the proxy starts. The LiteLLM admin API cannot apply callback
changes at runtime, so LangGuard cannot set them for you.
:::

## Proxy URL requirements

LangGuard connects to your proxy from its own network. The requirements depend on where LangGuard runs.

| Where LangGuard runs | Proxy URL requirements |
|---|---|
| LangGuard cloud | The URL must use `https://`. The host name must resolve to public addresses only. The URL must not contain a user name or a password. |
| Private install | The proxy can be on your private network. `http://` and private addresses are accepted. |

On LangGuard cloud, these URLs are refused:

- `http://localhost:4000` and other `http://` addresses
- A private address, for example `https://10.0.0.5`
- A host name that resolves to a private address
- A host name that does not resolve

If the URL is refused, the connection test and each sync fail with the message "LiteLLM base URL must be an https address of a public host."

The **Proxy Base URL** field shows `http://localhost:4000` as its placeholder and example. That
address works only on a private install.

To connect a proxy that is not reachable from the internet, use one of these options:

- Publish the proxy at a public `https://` address and limit access with the master key and your network controls.
- Use a [private install](/private-install/helm) of LangGuard on the same network as the proxy.

## What Gets Captured

### Discovered Inventory

LangGuard polls the proxy on the **Poll Interval** and records:

| Item | Description |
|------|-------------|
| **MCP servers** | The MCP servers registered on the proxy |
| **MCP tools** | The tools of those servers |
| **Identities** | The teams and users of the proxy |
| **Access** | Which teams and users can reach which servers and tools |

A failed poll keeps the previous inventory.

### Model Requests

When the proxy [forwards its traces with OpenTelemetry](#forward-traces-with-opentelemetry),
all requests proxied through LiteLLM are captured:

| Field | Description |
|-------|-------------|
| **Model** | The model called (e.g., `gpt-4`, `claude-3-sonnet`) |
| **Provider** | The upstream provider |
| **Input/Output Tokens** | Token counts |
| **Latency** | Response time |
| **Cost** | Per-request cost |
| **Status** | Success or error |
| **User** | The LiteLLM user or API key that made the request |

### Proxy Metadata

- Virtual model mappings (which model alias mapped to which provider)
- Rate limit and budget tracking per key
- Fallback and retry events

## Real-time guardrails

Beyond monitoring, LangGuard can **enforce policies on LiteLLM traffic in real time**
by installing guardrails into your LiteLLM proxy.

When you select **Install LangGuard guardrails on this LiteLLM proxy** during setup, LangGuard:

1. Mints a LangGuard API key for the proxy. The key can only authenticate the guardrail
   callback of the proxy. It cannot call the LangGuard admin API. It expires after 90 days.
2. Registers one guardrail for each mode in your LiteLLM configuration, through the proxy
   admin API: `pre_call`, `post_call`, `pre_mcp_call`, and `post_mcp_call`. If your LiteLLM
   version does not support a mode, LangGuard skips that mode.
3. Routes each call through LangGuard policy evaluation, which can allow, flag, or
   block the request

The install runs only when LangGuard creates the integration. If you select the option when
you edit an existing integration, LangGuard does not install guardrails.

MCP tool calls through the LiteLLM MCP gateway follow the
[Enforcement Mode](/settings/enforcement-mode). In Shadow mode (the default) LangGuard
never returns a block for an MCP tool call. It records what Enforce mode would do. Chat
requests do not use this setting. Shadow mode controls the LangGuard result only. If
LangGuard does not answer (a timeout, a request that is too large, or an internal
error), the `unreachable_fallback: fail_closed` setting that LangGuard installs makes
LiteLLM block the call. The MCP servers and tools that LiteLLM offers to agents follow
the mode too: in Enforce mode a server or tool set to **Block** on the MCP Enforcement
page is not offered, and in Shadow mode it is, with one exception (see
[The AI Gateway tool list](/settings/enforcement-mode#the-ai-gateway-tool-list)).

### If the automatic install fails

If LangGuard can't reach the LiteLLM admin API, or the API refuses the request, LangGuard still
creates the integration. It then shows the **Finish installing LangGuard guardrails** dialog,
which contains:

- The reason the **Admin API push failed**
- A **One-time LangGuard API key**. LangGuard shows this key only once. Copy it now.
- A **`config.yaml` snippet** with the `pre_call` and `post_call` guardrails

To finish the install by hand:

1. Set the key as `LANGGUARD_API_KEY` in the environment of your LiteLLM proxy.
2. Paste the snippet into the `config.yaml` of the proxy, under a top-level `guardrails:` key.
   The snippet already contains the LangGuard address and
   `unreachable_fallback: fail_closed`.
3. Restart the proxy.

If the automatic install works, LangGuard shows no dialog and you do not need to do anything more.

## Troubleshooting

### No Traces Appearing

The integration does not pull traces from the proxy. A manual sync of a LiteLLM integration
records 0 items, and the traces arrive later when the proxy sends them. If no traces appear:

1. Check that [OpenTelemetry forwarding](#forward-traces-with-opentelemetry) is set up: the
   OTEL callback is on, the exporter variables are set, and you restarted the proxy after you set them
2. Check that the ingest API key in `OTEL_EXPORTER_OTLP_HEADERS` is valid
3. Check that the proxy can reach your LangGuard address
4. Ensure your LiteLLM proxy is logging requests (check LiteLLM settings)

### No Servers, Tools, or Identities Appearing

1. Verify your proxy URL is accessible from LangGuard
2. Check that your key has the correct permissions
3. Wait for the next poll. The **Poll Interval** sets how often LangGuard polls the proxy.

### "Discovery service is not available"

The connection test fails with "Discovery service is not available. LiteLLM integration requires a
running discovery service." The service that polls the proxy is not running. On a private install,
ask the administrator of the install to check it.

### "LiteLLM base URL must be an https address of a public host"

On LangGuard cloud, the proxy URL must use `https://` and resolve to public addresses. See [Proxy URL requirements](#proxy-url-requirements).

### Connection Timeout

1. Confirm the proxy URL is correct and includes the protocol (`https://`)
2. Check network connectivity between LangGuard and your proxy
3. Verify your proxy is running and healthy

---

## Next Steps

- [Integrations Overview](/integrations) — See all available integrations
- [Trace Explorer](/features/trace-explorer) — Analyze captured traces
- [Cost Estimates](/settings/cost-estimates) — Configure cost-per-token rates
