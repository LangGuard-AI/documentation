import CodeBlock from '@theme/CodeBlock';

import {
  MinimalCard,
  MinimalCardDescription,
  MinimalCardTitle,
} from '@/components/ui/minimal-card';
import {CopyButton} from '@/components/ui/copy-button';
// `!!` skips Docusaurus's MDX fallback loader, which would compile the file.
import prompt from '!!@/data/agent-install-prompt.md?raw';

export function AgentInstallPrompt({platform}: {platform?: string}) {
  const text = platform ? `Platform: ${platform}\n\n${prompt}` : prompt;
  return (
    <MinimalCard className="my-6">
      <MinimalCardTitle>Install with your AI agent</MinimalCardTitle>
      <MinimalCardDescription>
        Copy the prompt and paste it into Claude Code, Cursor or Codex. The agent
        asks you a few questions, then walks you through the install.
      </MinimalCardDescription>
      <CopyButton
        value={text}
        label="Copy agent prompt"
        className="hover-elevate mt-3 inline-flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      />
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-muted-foreground">
          View prompt
        </summary>
        <CodeBlock language="text" className="mt-2 mb-0">
          {text}
        </CodeBlock>
      </details>
    </MinimalCard>
  );
}
