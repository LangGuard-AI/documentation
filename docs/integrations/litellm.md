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
by installing guardrails into your LiteLLM proxy. This section describes what the install
does and what the installed guardrails do.

### What the install does

The install runs once, when LangGuard creates the integration, and only if you selected
**Install LangGuard guardrails on this LiteLLM proxy**. It runs after LangGuard saves the
integration. It does not run when you edit an integration, and LangGuard never runs it again for
an integration.

1. **LangGuard creates an API key** with these properties:

   | Property | Value |
   |---|---|
   | Name | `LiteLLM guardrail – <Connection Name>`. If the integration has no name, the name is `LiteLLM guardrail – LiteLLM`. |
   | Scope | `guardrail`. This scope is for the guardrail callback. It is not an admin scope. |
   | Lifetime | 90 days |

   LangGuard stores the ID of the key in the integration.

2. **LangGuard sets the callback address.** It is the application URL of your LangGuard
   deployment (the `APP_URL` setting), followed by `/api/litellm`. The proxy must be able to
   reach this address.

3. **LangGuard sends one request to the proxy for each mode**, in this order: `pre_call`,
   `post_call`, `pre_mcp_call`, `post_mcp_call`. Each request is `POST <Proxy Base URL>/guardrails`.
   It uses the **LiteLLM Virtual Key** as the bearer token and has a timeout of 15 seconds.
   Each request creates one guardrail with these settings:

   | Setting | Value |
   |---|---|
   | `guardrail_name` | `<name>-langguard-<mode>`. `<name>` is the Connection Name in lowercase, with each group of characters that are not letters or digits replaced by `-`. For example: `production-litellm-proxy-langguard-pre_call`. If the integration has no name, `<name>` is `litellm`. |
   | `litellm_params.guardrail` | `generic_guardrail_api` |
   | `litellm_params.mode` | The mode |
   | `litellm_params.api_base` | The callback address |
   | `litellm_params.api_key` | The API key from step 1 |
   | `litellm_params.default_on` | `true` |
   | `litellm_params.unreachable_fallback` | `fail_closed` |

   LangGuard sends these requests through its outbound-request check. The proxy URL must use
   `https://` and resolve to public addresses only, and LangGuard follows no redirects. This
   check also applies on a private install. A proxy that does not pass the check makes the
   install fail (see [If the automatic install fails](#if-the-automatic-install-fails)).

4. **LangGuard reads each answer:**

   | Answer of the proxy | What LangGuard does |
   |---|---|
   | Success (HTTP 2xx) | Counts the mode as installed. |
   | HTTP 500 with a message that contains `Unique constraint failed` and `guardrail_name` | Counts the mode as installed. A guardrail with this name exists already. LangGuard does not change it, so it keeps the key and the settings that it has. |
   | HTTP 400 with a message that contains `not in the supported event hooks` or `not a valid GuardrailEventHooks` | Skips the mode and goes on with the next mode. |
   | Any other answer, a network error, a timeout, or a URL that does not pass the outbound-request check | Stops. LangGuard does not try the modes that remain. |

5. **LangGuard shows the result:**

   | Result | What you see |
   |---|---|
   | At least one mode is installed and there is no failure | Nothing. LangGuard creates the integration. |
   | A failure | The **Finish installing LangGuard guardrails** dialog. The modes that LangGuard installed before the failure stay on the proxy. LangGuard does not remove them. The API key stays valid. |
   | LangGuard skipped every mode | The same dialog, with the reason `No guardrail modes could be installed`. |
   | LangGuard has an internal error, for example when it cannot create the key | Nothing. LangGuard creates the integration and installs no guardrails. |

### What the guardrails do on each call

The proxy sends each call to `<application URL>/api/litellm/beta/litellm_basic_guardrail_api`.
LangGuard handles the call in this order:

1. **Authentication.** LangGuard reads the key from the `Authorization: Bearer` header or the
   `x-api-key` header. It answers HTTP 401 if the key is missing, does not start with `lgr_`, is
   not valid, is expired or revoked, or has a scope that the endpoint does not accept. The scope
   `guardrail` is accepted. The scope `admin` is also accepted, because older installs created
   keys with it, and LangGuard logs a warning for each call that uses it.
2. **Size.** LangGuard refuses a request body that is larger than 10 MB.
3. **Agent quarantine.** If the agent is in [quarantine](/features/agent-quarantine), LangGuard
   answers `BLOCKED` for LLM calls and MCP tool calls.
4. **Per-key opt-out.** If the metadata of the LiteLLM virtual key has `guardrails_enabled` set
   to `false`, LangGuard skips the prompt and response checks of step 5. This opt-out does not
   apply to MCP tool calls.
5. **Policy evaluation.** LangGuard evaluates the call against your enabled policies, as the
   table shows.

| Mode | When it runs | What LangGuard checks |
|---|---|---|
| `pre_call` | Before the proxy sends a request to a model | The request |
| `post_call` | After the model answers | The response, including the tool calls that the response asks for |
| `pre_mcp_call` | Before an MCP tool runs | The tool name and the arguments, with the same decision as the MCP interceptor |
| `post_mcp_call` | After an MCP tool runs | The tool result, with the same decision as the MCP interceptor |

LangGuard handles a call from the MCP gateway of the proxy as an MCP tool call, also when it
arrives as a `pre_call`.

LangGuard answers the proxy with one of two results. It never changes the text of a call.

| LangGuard result | Answer to the proxy |
|---|---|
| Allow, or a violation that LangGuard only records | `NONE`. The call goes on. |
| Block | `BLOCKED`, with a reason that names the blocking policies and their details |
| Escalate (a policy that needs an approval) | `BLOCKED`, with the approval message and its reference. LangGuard creates an approval request. |
| Agent quarantine | `BLOCKED`, with a fixed quarantine reason |

If LangGuard cannot finish the evaluation:

| Case | Answer to the proxy |
|---|---|
| A chat mode, or an MCP mode in Enforce mode | `BLOCKED`, with the reason `Policy evaluation failed` |
| An MCP mode in Shadow mode | `NONE`. LangGuard records what Enforce mode would have done. |
| Any other internal error of the endpoint | HTTP 500 and `BLOCKED`, with the reason `Internal error` |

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

### Key lifetime and removal

- **Expiry.** The API key expires 90 days after the install. After that, LangGuard answers every
  callback with HTTP 401. The guardrails use `unreachable_fallback: fail_closed`, so a callback
  that fails blocks the call. LangGuard has no step that renews the key or installs the
  guardrails again.
- **Delete the integration.** LangGuard revokes the API key. LangGuard does not contact the
  proxy, so the guardrails stay on the proxy and their callbacks fail. Remove the guardrails in
  LiteLLM.

### If the automatic install fails

If LangGuard can't reach the LiteLLM admin API, or the API refuses the request, LangGuard still
creates the integration. It then shows the **Finish installing LangGuard guardrails** dialog,
which contains:

- The reason the **Admin API push failed**. For an HTTP error, the reason is the status code
  and the first 200 characters of the answer. For any other failure, it is the error message.
- A **One-time LangGuard API key**. This is the key from step 1 of
  [What the install does](#what-the-install-does). LangGuard shows it only once. Copy it now.
- A **`config.yaml` snippet**.

The snippet has the `pre_call` and `post_call` guardrails. For each guardrail it sets
`guardrail`, `mode`, `api_base`, `unreachable_fallback: fail_closed`, and
`api_key: os.environ/LANGGUARD_API_KEY`, with the same guardrail names as the automatic install.
The snippet does not set `default_on`, which the automatic install sets to `true`, and it has no
MCP guardrails.

To finish the install by hand:

1. Set the key as `LANGGUARD_API_KEY` in the environment of your LiteLLM proxy.
2. Paste the snippet into the `config.yaml` of the proxy, under a top-level `guardrails:` key.
   The snippet already contains the callback address.
3. Restart the proxy.

If the failure came after LangGuard installed some modes, the proxy already has guardrails with
the names that the snippet uses.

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
