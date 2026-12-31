---
sidebar_position: 5
title: Claude Code
description: Integrate Claude Code with LangGuard for AI agent observability
---

# Claude Code Integration

[Claude Code](https://claude.ai/code) is Anthropic's CLI tool for AI-assisted software development. The LangGuard integration captures traces, agent activity, and telemetry via OpenTelemetry.

## Overview

The Claude Code integration enables LangGuard to:

- **Real-time trace ingestion** from Claude Code
- **Agent activity** and conversation monitoring
- **Tool usage** and performance metrics
- **Compatible** with any OTEL collector
- **Seamless integration** with LangGuard's observability platform

:::tip Enforcing policies inside Claude Code
This page covers **observability** via OpenTelemetry. To **enforce** LangGuard policies
on each tool call inside Claude Code, install the Arbiter plugin. See
[Arbiter Deployment](/settings/arbiter-deployment).
:::

## Environment Variable Setup

Configure Claude Code to send OpenTelemetry traces directly to LangGuard by setting the following environment variables.

### Required Variables

| Variable | Value | Description |
|----------|-------|-------------|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | `https://app.langguard.ai` | LangGuard OTLP endpoint |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | `http/json` | Protocol for OTLP export |
| `OTEL_SERVICE_NAME` | `claude-code-agent` | Service name (optional) |

## Installation & Setup

### macOS/Linux

Add the following to your `~/.bashrc` or `~/.zshrc`:

```bash
# Add to ~/.bashrc or ~/.zshrc
export OTEL_EXPORTER_OTLP_ENDPOINT="https://app.langguard.ai"
export OTEL_EXPORTER_OTLP_PROTOCOL="http/json"
export OTEL_SERVICE_NAME="claude-code-agent"
```

Then reload your shell configuration:

```bash
source ~/.bashrc  # or source ~/.zshrc
```

### Windows (PowerShell)

Add the following to your PowerShell profile:

```powershell
# Add to PowerShell profile
$env:OTEL_EXPORTER_OTLP_ENDPOINT="https://app.langguard.ai"
$env:OTEL_EXPORTER_OTLP_PROTOCOL="http/json"
$env:OTEL_SERVICE_NAME="claude-code-agent"
```

:::tip Finding Your PowerShell Profile
Run `$PROFILE` in PowerShell to see the path to your profile file. Create it if it doesn't exist.
:::

## Traces (Beta)

By default Claude Code sends logs. It sends traces only when you turn on the beta flag `CLAUDE_CODE_ENHANCED_TELEMETRY_BETA`. A trace shows one turn of the conversation as a tree of spans: the model calls and the tool calls.

### Turn On Traces

:::warning Send logs or traces, not both
Logs and traces both report each model call. If you send both, LangGuard records every call twice. To use traces, remove `OTEL_LOGS_EXPORTER` (or set it to `none`) before you add these variables.
:::

Set these variables:

| Variable | Value | Description |
|----------|-------|-------------|
| `CLAUDE_CODE_ENABLE_TELEMETRY` | `1` | Turns telemetry on. Traces need it. |
| `CLAUDE_CODE_ENHANCED_TELEMETRY_BETA` | `1` | Turns on trace export (beta) |
| `OTEL_TRACES_EXPORTER` | `otlp` | Sends traces over OTLP |
| `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` | `https://app.langguard.ai/v1/traces` | LangGuard traces endpoint |
| `OTEL_EXPORTER_OTLP_TRACES_PROTOCOL` | `http/protobuf` | Protocol for trace export |
| `OTEL_EXPORTER_OTLP_TRACES_HEADERS` | `Authorization=Bearer YOUR_API_KEY` | Your LangGuard [Ingest API key](/settings/api-keys#otlp-ingestion) |

Set them in one of these places, then restart Claude Code.

**Claude Code settings file (all platforms).** Add the keys to the `env` block of `~/.claude/settings.json`. On Windows the file is `%USERPROFILE%\.claude\settings.json`.

```json
{
  "env": {
    "CLAUDE_CODE_ENABLE_TELEMETRY": "1",
    "CLAUDE_CODE_ENHANCED_TELEMETRY_BETA": "1",
    "OTEL_TRACES_EXPORTER": "otlp",
    "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT": "https://app.langguard.ai/v1/traces",
    "OTEL_EXPORTER_OTLP_TRACES_PROTOCOL": "http/protobuf",
    "OTEL_EXPORTER_OTLP_TRACES_HEADERS": "Authorization=Bearer YOUR_API_KEY"
  }
}
```

**macOS/Linux shell profile.** Add to `~/.bashrc` or `~/.zshrc`:

```bash
export CLAUDE_CODE_ENABLE_TELEMETRY=1
export CLAUDE_CODE_ENHANCED_TELEMETRY_BETA=1
export OTEL_TRACES_EXPORTER=otlp
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="https://app.langguard.ai/v1/traces"
export OTEL_EXPORTER_OTLP_TRACES_PROTOCOL=http/protobuf
export OTEL_EXPORTER_OTLP_TRACES_HEADERS="Authorization=Bearer YOUR_API_KEY"
```

**Windows (PowerShell).** Add to your PowerShell profile:

```powershell
$env:CLAUDE_CODE_ENABLE_TELEMETRY="1"
$env:CLAUDE_CODE_ENHANCED_TELEMETRY_BETA="1"
$env:OTEL_TRACES_EXPORTER="otlp"
$env:OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="https://app.langguard.ai/v1/traces"
$env:OTEL_EXPORTER_OTLP_TRACES_PROTOCOL="http/protobuf"
$env:OTEL_EXPORTER_OTLP_TRACES_HEADERS="Authorization=Bearer YOUR_API_KEY"
```

To turn on traces for every user, put the same `env` block in the Claude Code managed settings file of your organization.

To see these values with your own endpoint filled in, open **Integrations** in the LangGuard sidebar and select **Claude Code**. In a Databricks App, traces go to the spans table of your workspace and logs go to the logs table.

### What a Trace Contains

| Span | What it shows |
|------|---------------|
| `claude_code.interaction` | One user turn. It is the root of the trace. |
| `claude_code.llm_request` | One model call: model, token counts, duration, stop reason |
| `claude_code.tool` | One tool call: tool name and duration |
| `claude_code.tool.blocked_on_user` | The wait for a permission decision, and the decision |
| `claude_code.tool.execution` | The run of the tool itself |

Prompt text is replaced with a placeholder unless `OTEL_LOG_USER_PROMPTS=1` is set. Tool inputs and file paths are included only when `OTEL_LOG_TOOL_DETAILS=1` is set.

:::note
Traces are a beta feature of Claude Code, and the span format can change between Claude Code versions. You can search and open the traces in the [Trace Explorer](/features/trace-explorer).
:::

## Identify Who Ran the Session

Claude Code adds identity attributes to every span and log event. What it sends depends on how the user signs in:

| Sign-in | Identity Claude Code sends |
|---------|----------------------------|
| Claude subscription (claude.ai login) | Email, account ID, organization ID, session ID, and a random device ID |
| API key, Amazon Bedrock, Google Vertex AI, Microsoft Foundry | Session ID and the random device ID only |

The device ID (`user.id`) is created on the first run and stored in `~/.claude.json`. It does not name a person, and it is not the Windows user ID.

### Add the User for API Key, Bedrock, and Vertex AI Sign-Ins

For these sign-ins, add the person yourself with the `OTEL_RESOURCE_ATTRIBUTES` variable:

```bash
OTEL_RESOURCE_ATTRIBUTES=enduser.id=jdoe@example.com,langguard.user.email=jdoe@example.com
```

| Attribute | Value |
|-----------|-------|
| `enduser.id` | A stable ID of the person, such as the user principal name (UPN) |
| `langguard.user.email` | The email address of the person |
| `enduser.directory_id` | Optional. The directory ID, such as the Windows SID |

Rules:

- Claude Code does not expand variables in this value. Write the real value for each user, for example with a sign-in script or your device management tool.
- Values cannot contain spaces. Use the UPN (`jdoe@example.com`) or the SID. Do not use a `DOMAIN\user` name, because of the backslash.
- Set the variable in one place only. A value in the `env` block of the Claude Code settings file replaces a value in the process environment.
- Claude Code adds these attributes to the resource and to every span, log event, and metric point.

**Windows.** This script sets the UPN and the SID of the current user as a user environment variable. Run it once per user, for example from a sign-in script. A computer that is not joined to a domain has no UPN, so the script stops with an error. For that user, put the email address in the first line. The script keeps the other attributes that are already in the variable.

```powershell
$upn = whoami /upn 2>$null
if ($upn -notlike '*@*') { throw 'This user has no UPN. In the first line, set $upn to the email address of the user.' }
$sid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value
$name = 'OTEL_RESOURCE_ATTRIBUTES'
# Keep the other attributes that are already set
$keep = @([Environment]::GetEnvironmentVariable($name, 'User') -split ',' |
  Where-Object { $_ -and $_ -notmatch '^(enduser[.]id|enduser[.]directory_id|langguard[.]user[.]email)=' })
$value = ($keep + "enduser.id=$upn" + "enduser.directory_id=$sid" + "langguard.user.email=$upn") -join ','
[Environment]::SetEnvironmentVariable($name, $value, 'User')
```

Start a new terminal or restart the editor after you run the script, so that Claude Code reads the new value.

How LangGuard uses the attributes:

- On traces, `enduser.id` is the user of the trace.
- On traces and logs, `langguard.user.email` is the email of the user.
- On log events, the user of the event stays the device ID, and the email is attached to it.

:::note
For Amazon Bedrock and Google Vertex AI, the cloud provider also records the calling identity in its own audit log (AWS CloudTrail and Google Cloud Audit Logs). Claude Code does not send that identity to LangGuard.
:::

## What Gets Captured

### Agent Sessions

Each Claude Code session is tracked:

| Event | Description |
|-------|-------------|
| Session start | When Claude Code is launched |
| Session end | When the session completes or is terminated |
| Conversation turns | Each interaction with the agent |

### Tool Usage

All tool invocations are monitored:

- File reads and writes
- Shell command execution
- Code edits and modifications
- Search operations

### Performance Metrics

- Response latency
- Token usage
- Tool execution time
- Error rates

## Troubleshooting

### No Traces Appearing

1. Verify environment variables are set correctly
2. Restart your terminal after adding variables
3. Check network connectivity to the LangGuard endpoint

### Environment Variables Not Loading

**macOS/Linux**:
- Ensure you've sourced your shell config (`source ~/.zshrc`)
- Verify with `echo $OTEL_EXPORTER_OTLP_ENDPOINT`

**Windows**:
- Restart PowerShell after updating profile
- Verify with `echo $env:OTEL_EXPORTER_OTLP_ENDPOINT`

### Connection Errors

1. Check that the endpoint URL is correct
2. Verify your network allows outbound HTTPS connections
3. Contact support if issues persist

---

## Next Steps

- [Integrations Overview](/integrations) - See all available integrations
- [Policies](/policies) - Apply governance rules to agent traces
