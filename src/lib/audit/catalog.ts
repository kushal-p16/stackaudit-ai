/**
 * Pricing catalog for supported AI tools.
 *
 * Prices are in USD/month/seat unless otherwise noted. Snapshots taken from
 * each vendor's public pricing page. See PRICING_DATA.md for URLs + dates.
 *
 * This file is consumed by the audit engine. It is a pure data module — no
 * side effects, no I/O. If you update pricing, update PRICING_DATA.md too.
 */

export type ToolId =
  | 'cursor'
  | 'copilot'
  | 'claude'
  | 'chatgpt'
  | 'anthropic-api'
  | 'openai-api'
  | 'gemini'
  | 'v0';

export type ToolCategory = 'coding' | 'chat' | 'api' | 'ui-gen';

export interface ToolPlan {
  /** Machine id — used for equality checks. */
  id: string;
  /** Human label shown in the UI. */
  label: string;
  /**
   * Published list price per seat per month (USD).
   * For API-billed products we store the typical "starter credit" / baseline
   * package cost; overage is out of scope for this v1 audit.
   */
  pricePerSeat: number;
  /** Minimum seats this plan is designed for. */
  minSeats?: number;
  /** Whether this plan is specifically an enterprise SKU. */
  enterprise?: boolean;
  /** Whether the plan is intended for individuals only. */
  individualOnly?: boolean;
  /** Source URL for this pricing data. */
  source: string;
  /** Short marketing description of fit. */
  fit: string;
}

export interface ToolDefinition {
  id: ToolId;
  name: string;
  vendor: string;
  category: ToolCategory;
  /** A short description for the UI. */
  description: string;
  plans: ToolPlan[];
  /** Tool IDs that this tool can often replace for specific use cases. */
  alternatives?: Array<{ id: ToolId; whenUseCase: string[] }>;
}

/**
 * All prices were verified against the vendors' public pricing pages.
 * Verification dates live in PRICING_DATA.md so the two stay in sync.
 */
export const TOOL_CATALOG: Record<ToolId, ToolDefinition> = {
  cursor: {
    id: 'cursor',
    name: 'Cursor',
    vendor: 'Anysphere',
    category: 'coding',
    description: 'AI-native code editor built on VS Code.',
    plans: [
      {
        id: 'hobby',
        label: 'Hobby (Free)',
        pricePerSeat: 0,
        individualOnly: true,
        source: 'https://cursor.com/pricing',
        fit: 'Light experimentation, students, weekend projects.',
      },
      {
        id: 'pro',
        label: 'Pro',
        pricePerSeat: 20,
        individualOnly: true,
        source: 'https://cursor.com/pricing',
        fit: 'Full-time individual engineers shipping production code.',
      },
      {
        id: 'business',
        label: 'Business',
        pricePerSeat: 40,
        minSeats: 2,
        source: 'https://cursor.com/pricing',
        fit: 'Teams that need admin controls, privacy mode, centralized billing.',
      },
    ],
  },
  copilot: {
    id: 'copilot',
    name: 'GitHub Copilot',
    vendor: 'GitHub',
    category: 'coding',
    description: 'In-editor AI pair programmer from GitHub.',
    plans: [
      {
        id: 'individual',
        label: 'Individual',
        pricePerSeat: 10,
        individualOnly: true,
        source: 'https://github.com/features/copilot/plans',
        fit: 'Solo developers using VS Code, JetBrains, or Neovim.',
      },
      {
        id: 'business',
        label: 'Business',
        pricePerSeat: 19,
        minSeats: 1,
        source: 'https://github.com/features/copilot/plans',
        fit: 'Engineering teams that need SSO and policy controls.',
      },
      {
        id: 'enterprise',
        label: 'Enterprise',
        pricePerSeat: 39,
        minSeats: 5,
        enterprise: true,
        source: 'https://github.com/features/copilot/plans',
        fit: 'Large orgs with audit logs, repo indexing, and compliance needs.',
      },
    ],
    alternatives: [
      { id: 'cursor', whenUseCase: ['coding', 'mixed'] },
    ],
  },
  claude: {
    id: 'claude',
    name: 'Claude',
    vendor: 'Anthropic',
    category: 'chat',
    description: 'Anthropic\u2019s Claude assistant (claude.ai).',
    plans: [
      {
        id: 'free',
        label: 'Free',
        pricePerSeat: 0,
        individualOnly: true,
        source: 'https://www.anthropic.com/pricing',
        fit: 'Occasional chat usage with rate limits.',
      },
      {
        id: 'pro',
        label: 'Pro',
        pricePerSeat: 20,
        individualOnly: true,
        source: 'https://www.anthropic.com/pricing',
        fit: 'Daily drivers who hit free-tier limits.',
      },
      {
        id: 'team',
        label: 'Team',
        pricePerSeat: 30,
        minSeats: 5,
        source: 'https://www.anthropic.com/pricing',
        fit: 'Teams of 5+ who want central billing and higher usage.',
      },
    ],
  },
  chatgpt: {
    id: 'chatgpt',
    name: 'ChatGPT',
    vendor: 'OpenAI',
    category: 'chat',
    description: 'OpenAI\u2019s ChatGPT consumer and team plans.',
    plans: [
      {
        id: 'free',
        label: 'Free',
        pricePerSeat: 0,
        individualOnly: true,
        source: 'https://openai.com/chatgpt/pricing/',
        fit: 'Casual use with GPT-4o mini and light limits.',
      },
      {
        id: 'plus',
        label: 'Plus',
        pricePerSeat: 20,
        individualOnly: true,
        source: 'https://openai.com/chatgpt/pricing/',
        fit: 'Individuals using frontier models daily.',
      },
      {
        id: 'team',
        label: 'Team',
        pricePerSeat: 30,
        minSeats: 2,
        source: 'https://openai.com/chatgpt/pricing/',
        fit: 'Teams that need a shared workspace and admin console.',
      },
      {
        id: 'enterprise',
        label: 'Enterprise',
        pricePerSeat: 60,
        minSeats: 150,
        enterprise: true,
        source: 'https://openai.com/chatgpt/pricing/',
        fit: 'Large orgs (~150+ seats) with SSO, SCIM, DLP, SOC2.',
      },
    ],
  },
  'anthropic-api': {
    id: 'anthropic-api',
    name: 'Anthropic API',
    vendor: 'Anthropic',
    category: 'api',
    description: 'Direct API access to Claude models (usage-based).',
    plans: [
      {
        id: 'usage',
        label: 'Pay-as-you-go',
        pricePerSeat: 0,
        source: 'https://www.anthropic.com/pricing',
        fit: 'Most teams. You pay only for tokens used.',
      },
    ],
  },
  'openai-api': {
    id: 'openai-api',
    name: 'OpenAI API',
    vendor: 'OpenAI',
    category: 'api',
    description: 'Direct API access to GPT models (usage-based).',
    plans: [
      {
        id: 'usage',
        label: 'Pay-as-you-go',
        pricePerSeat: 0,
        source: 'https://openai.com/api/pricing/',
        fit: 'Most teams. You pay only for tokens used.',
      },
    ],
  },
  gemini: {
    id: 'gemini',
    name: 'Gemini',
    vendor: 'Google',
    category: 'chat',
    description: 'Google\u2019s Gemini assistant (gemini.google.com).',
    plans: [
      {
        id: 'free',
        label: 'Free',
        pricePerSeat: 0,
        individualOnly: true,
        source: 'https://gemini.google/advanced/',
        fit: 'Casual use with Gemini 2.5 Flash.',
      },
      {
        id: 'advanced',
        label: 'Google AI Pro',
        pricePerSeat: 20,
        individualOnly: true,
        source: 'https://gemini.google/advanced/',
        fit: 'Individuals needing Gemini 2.5 Pro + Workspace integrations.',
      },
    ],
  },
  v0: {
    id: 'v0',
    name: 'v0',
    vendor: 'Vercel',
    category: 'ui-gen',
    description: 'Vercel\u2019s AI UI generator for React + shadcn.',
    plans: [
      {
        id: 'free',
        label: 'Free',
        pricePerSeat: 0,
        individualOnly: true,
        source: 'https://v0.app/pricing',
        fit: 'Occasional UI prototyping.',
      },
      {
        id: 'premium',
        label: 'Premium',
        pricePerSeat: 20,
        individualOnly: true,
        source: 'https://v0.app/pricing',
        fit: 'Designers and PMs generating production UI daily.',
      },
      {
        id: 'team',
        label: 'Team',
        pricePerSeat: 30,
        minSeats: 2,
        source: 'https://v0.app/pricing',
        fit: 'Product teams sharing components across projects.',
      },
    ],
  },
};

export const ALL_TOOLS: ToolDefinition[] = Object.values(TOOL_CATALOG);

export function getTool(id: ToolId): ToolDefinition {
  const def = TOOL_CATALOG[id];
  if (!def) throw new Error(`Unknown tool id: ${id}`);
  return def;
}

export function getPlan(toolId: ToolId, planId: string): ToolPlan | undefined {
  return TOOL_CATALOG[toolId]?.plans.find((p) => p.id === planId);
}
