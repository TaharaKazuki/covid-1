export const SUMMARIZE_STYLES = ['concise', 'polite', 'casual', 'cute'] as const
export type SummarizeStyle = (typeof SUMMARIZE_STYLES)[number]

export interface SummarizeInput {
  title: string
  body: string
  style: SummarizeStyle
}

export interface LlmProvider {
  readonly name: string
  summarize(input: SummarizeInput): Promise<string>
}

/**
 * Deterministic provider for local development and tests.
 * Real providers (Gemini first, Workers AI / Ollama as alternatives) land in Phase 4.
 */
export function createFakeProvider(): LlmProvider {
  return {
    name: 'fake',
    async summarize({ title, style }) {
      return `[${style}] ${title} の要約(ダミー)`
    },
  }
}

export type LlmProviderName = 'gemini' | 'workers-ai' | 'ollama' | 'fake'

export function createLlmProvider(env: { LLM_PROVIDER?: string }): LlmProvider {
  const name = (env.LLM_PROVIDER ?? 'fake') as LlmProviderName
  switch (name) {
    case 'fake':
      return createFakeProvider()
    default:
      throw new Error(`LLM provider "${name}" is not implemented yet (planned for Phase 4)`)
  }
}
