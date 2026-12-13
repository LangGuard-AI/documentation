---
sidebar_position: 1
title: Features Overview
description: Explore LangGuard's comprehensive AI governance and observability features
---

# Features Overview

LangGuard provides a comprehensive suite of features for AI governance and observability. This section covers all the capabilities available in the platform.

## Core Capabilities

### Discovery & Inventory

Automatically discover and catalog all AI assets across your organization:

- **Agent Discovery** - Identify all AI agents from trace data
- **Model Tracking** - Track which models are in use
- **Tool Inventory** - Catalog all tools and APIs used by agents
- **Dependency Mapping** - Understand relationships between components

[Learn more about Discovery →](/features/discovery)

---

### Real-time Monitoring

Monitor your AI operations with comprehensive dashboards:

- **Health Metrics** - Success rates, error rates, latency
- **Cost Tracking** - Token usage and cost analysis
- **Volume Analytics** - Request patterns and trends
- **Alerting** - Get notified of issues (coming soon)

[Learn more about Monitoring →](/features/monitoring)

---

### Trace Explorer

Deep-dive into individual traces with powerful analysis tools:

- **Advanced Search** - Full-text search across all trace data
- **Rich Filtering** - Filter by status, agent, time, and custom attributes
- **Detail View** - Complete trace information including spans and metadata
- **Comparison** - Compare multiple traces side-by-side

[Learn more about Trace Explorer →](/features/trace-explorer)

---

### Agent Quarantine

Stop all activity of one agent at once, and release it with one action:

- **One action** - Quarantine from the app, the REST API, the LangGuard MCP server, Slack or Microsoft Teams
- **Inference and tools** - Blocks LLM calls, MCP tool calls and Arbiter hook events
- **Devices** - Blocks new prompts and tool calls on Arbiter devices in cooperative and strict mode
- **Visible** - A banner, a badge and the agent panel show each quarantined agent

[Learn more about Agent Quarantine →](/features/agent-quarantine)

---

### Data Catalog

Browse and manage discovered entities:

- **Hierarchical View** - Navigate catalogs, schemas, and tables
- **Metadata Management** - View and edit entity metadata
- **Lineage Tracking** - Understand data dependencies
- **Search** - Find entities across your data estate

[Learn more about Data Catalog →](/features/data-catalog)

---

### Workflow Governance

Govern the lifecycle of your AI assets with policy-gated approvals:

- **Lifecycle Kanban** - Move assets through stages on a drag-and-drop board
- **Gated Promotion** - OPA-evaluated checks must pass before an asset advances
- **Custom Workflow Checks** - Define the rules that gate each stage
- **Activity Timeline** - Track how assets progressed over time

[Learn more about Workflow Governance →](/features/workflow-governance)

---

## Quick Links

- [Discovery](/features/discovery) - Discover and inventory your AI assets
- [Monitoring](/features/monitoring) - Real-time dashboards and metrics
- [Trace Explorer](/features/trace-explorer) - Search and analyze traces
- [Data Catalog](/features/data-catalog) - Browse discovered entities
- [Workflow Governance](/features/workflow-governance) - Manage AI asset lifecycle
- [AI Registry](/features/ai-registry) - Governance dashboard for sanctioned AI
- [Identity Governance](/features/identity) - Govern human and non-human identities
