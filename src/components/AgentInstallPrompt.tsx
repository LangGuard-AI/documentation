import {
  MinimalCard,
  MinimalCardDescription,
} from '@/components/ui/minimal-card';
import {CopyButton} from '@/components/ui/copy-button';
// `!!` skips Docusaurus's MDX fallback loader, which would compile the file.
import prompt from '!!@/data/agent-install-prompt.md?raw';

export function AgentInstallPrompt({platform}: {platform?: string}) {
  const text = platform ? `Platform: ${platform}\n\n${prompt}` : prompt;
  return (
    <MinimalCard className="my-6">
      {/* MDX builds the table of contents from markdown headings, so this
          JSX heading stays out of it. */}
      <h3 className="m-0 text-base leading-tight font-semibold text-foreground">
        Install with your AI agent
      </h3>
      <MinimalCardDescription>
        Paste it into Claude Code, Cursor or Codex. The agent asks its questions
        first, lists what you must set up yourself, and waits for your yes
        before it creates anything that costs money. Secrets stay out of the
        chat.
      </MinimalCardDescription>
      <CopyButton
        value={text}
        label="Copy agent prompt"
        className="hover-elevate mt-3 inline-flex min-h-11 items-center gap-2 rounded-md [background:var(--lg-cta)] shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_1px_2px_rgb(0_0_0/0.12)] px-3 py-2.5 text-sm font-semibold text-(--lg-cta-foreground) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-0 sm:py-1.5"
      />
      <p className="mt-2 mb-0 text-sm text-muted-foreground">
        {platform
          ? 'Prefer to install by hand? Follow the steps on this page.'
          : 'Prefer to install by hand? Choose a platform below.'}
      </p>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer py-2 text-muted-foreground">
          View prompt
        </summary>
        <pre
          tabIndex={0}
          aria-label="Agent prompt text"
          className="mt-2 mb-0 max-h-96 overflow-auto rounded-xl border border-border text-xs break-words whitespace-pre-wrap"
        >
          {text}
        </pre>
      </details>
    </MinimalCard>
  );
}
