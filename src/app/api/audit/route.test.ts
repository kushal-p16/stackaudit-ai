import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { POST } from './route';

// Mock dependencies
vi.mock('@/lib/audit/engine', () => ({
  runAudit: vi.fn(),
}));

vi.mock('@/lib/ai/summary', () => ({
  generateAuditSummary: vi.fn(),
}));

vi.mock('@/lib/supabase/audits', () => ({
  saveAudit: vi.fn(),
}));

vi.mock('@/lib/rate-limit', () => ({
  ipFromHeaders: vi.fn(() => '127.0.0.1'),
  rateLimit: vi.fn(() => ({ ok: true })),
}));

import { runAudit } from '@/lib/audit/engine';
import { generateAuditSummary } from '@/lib/ai/summary';
import { saveAudit } from '@/lib/supabase/audits';
import { rateLimit } from '@/lib/rate-limit';

describe('POST /api/audit — validation and error handling', () => {
  const validPayload = {
    items: [
      {
        uid: 'test-1',
        toolId: 'cursor' as const,
        planId: 'pro',
        monthlySpend: 20,
        seats: 1,
      },
    ],
    teamSize: 1,
    useCase: 'coding' as const,
  };

  const mockAuditResult = {
    id: 'audit-123',
    createdAt: new Date().toISOString(),
    input: validPayload,
    totals: {
      currentMonthly: 20,
      optimizedMonthly: 20,
      monthlySavings: 0,
      annualSavings: 0,
      savingsPct: 0,
    },
    recommendations: [],
    verdict: 'optimized' as const,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(runAudit).mockReturnValue(mockAuditResult);
    vi.mocked(generateAuditSummary).mockResolvedValue({
      text: 'Your stack is optimized.',
      source: 'ai',
    });
    vi.mocked(saveAudit).mockResolvedValue();
    vi.mocked(rateLimit).mockReturnValue({ ok: true, remaining: 9, resetAt: Date.now() + 60000 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 400 for invalid JSON body', async () => {
    const request = new Request('http://localhost:3000/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'invalid-json',
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid JSON body');
  });

  it('returns 400 for missing required fields', async () => {
    const request = new Request('http://localhost:3000/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [] }), // missing teamSize and useCase
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Validation failed');
    expect(data.issues).toBeDefined();
  });

  it('returns 400 for empty items array', async () => {
    const request = new Request('http://localhost:3000/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [],
        teamSize: 1,
        useCase: 'coding',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Validation failed');
  });

  it('returns 400 for invalid tool/plan combination', async () => {
    const request = new Request('http://localhost:3000/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [
          {
            uid: 'test-1',
            toolId: 'cursor',
            planId: 'invalid-plan',
            monthlySpend: 20,
            seats: 1,
          },
        ],
        teamSize: 1,
        useCase: 'coding',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Validation failed');
  });

  it('returns 429 when rate limit is exceeded', async () => {
    vi.mocked(rateLimit).mockReturnValue({ ok: false, remaining: 0, resetAt: Date.now() + 60000 });

    const request = new Request('http://localhost:3000/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(429);
    expect(data.error).toContain('Too many audits');
    expect(response.headers.get('Retry-After')).toBe('60');
  });

  it('succeeds with valid payload', async () => {
    const request = new Request('http://localhost:3000/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.auditId).toBe('audit-123');
    expect(data.summarySource).toBe('ai');
    expect(runAudit).toHaveBeenCalledWith(validPayload);
    expect(saveAudit).toHaveBeenCalledWith(mockAuditResult, 'Your stack is optimized.');
  });

  it('gracefully handles missing ANTHROPIC_API_KEY', async () => {
    vi.mocked(generateAuditSummary).mockResolvedValue({
      text: 'Your AI spend totals $20/month. [Fallback template]',
      source: 'fallback',
    });

    const request = new Request('http://localhost:3000/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.summarySource).toBe('fallback');
  });
});
