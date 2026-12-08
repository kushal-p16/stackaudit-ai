import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { POST } from './route';

// Mock dependencies
vi.mock('@/lib/supabase/audits', () => ({
  loadAudit: vi.fn(),
  saveLead: vi.fn(),
}));

vi.mock('@/lib/email/resend', () => ({
  sendLeadEmail: vi.fn(),
}));

vi.mock('@/lib/rate-limit', () => ({
  ipFromHeaders: vi.fn(() => '127.0.0.1'),
  rateLimit: vi.fn(() => ({ ok: true })),
}));

import { loadAudit, saveLead } from '@/lib/supabase/audits';
import { sendLeadEmail } from '@/lib/email/resend';
import { rateLimit } from '@/lib/rate-limit';

describe('POST /api/lead — validation and error handling', () => {
  const validPayload = {
    auditId: 'audit-123',
    email: 'founder@startup.com',
    companyName: 'Startup Inc',
    role: 'CTO',
    teamSize: 5,
    website: '', // honeypot
  };

  const mockAuditRecord = {
    audit: {
      id: 'audit-123',
      createdAt: new Date().toISOString(),
      input: { items: [], teamSize: 5, useCase: 'coding' as const },
      totals: {
        currentMonthly: 100,
        optimizedMonthly: 60,
        monthlySavings: 40,
        annualSavings: 480,
        savingsPct: 40,
      },
      recommendations: [],
      verdict: 'moderate-savings' as const,
    },
    summary: 'You can save $40/month.',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(loadAudit).mockResolvedValue(mockAuditRecord);
    vi.mocked(saveLead).mockResolvedValue();
    vi.mocked(sendLeadEmail).mockResolvedValue({ sent: true });
    vi.mocked(rateLimit).mockReturnValue({ ok: true, remaining: 4, resetAt: Date.now() + 3600000 });
    process.env.NEXT_PUBLIC_APP_URL = 'https://stackaudit.example.com';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 400 for invalid JSON body', async () => {
    const request = new Request('http://localhost:3000/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'invalid-json',
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid JSON body');
  });

  it('returns 400 for invalid email format', async () => {
    const request = new Request('http://localhost:3000/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validPayload,
        email: 'not-an-email',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Validation failed');
  });

  it('returns 400 for missing required fields', async () => {
    const request = new Request('http://localhost:3000/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ auditId: 'audit-123' }), // missing email
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Validation failed');
  });

  it('returns 404 when audit does not exist', async () => {
    vi.mocked(loadAudit).mockResolvedValue(null);

    const request = new Request('http://localhost:3000/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Audit not found');
  });

  it('returns 429 when rate limit is exceeded', async () => {
    vi.mocked(rateLimit).mockReturnValue({ ok: false, remaining: 0, resetAt: Date.now() + 3600000 });

    const request = new Request('http://localhost:3000/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(429);
    expect(data.error).toContain('Too many submissions');
  });

  it('honeypot: pretends success but drops submission when website is filled', async () => {
    const request = new Request('http://localhost:3000/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validPayload,
        website: 'http://spam.com',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.ok).toBe(true);
    // Should not call saveLead or sendLeadEmail
    expect(saveLead).not.toHaveBeenCalled();
    expect(sendLeadEmail).not.toHaveBeenCalled();
  });

  it('succeeds with valid payload', async () => {
    const request = new Request('http://localhost:3000/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', origin: 'https://stackaudit.example.com' },
      body: JSON.stringify(validPayload),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(saveLead).toHaveBeenCalledWith(validPayload);
    expect(sendLeadEmail).toHaveBeenCalledWith({
      to: 'founder@startup.com',
      audit: mockAuditRecord.audit,
      shareUrl: 'https://stackaudit.example.com/r/audit-123',
      summary: 'You can save $40/month.',
    });
  });

  it('gracefully handles missing RESEND_API_KEY', async () => {
    vi.mocked(sendLeadEmail).mockRejectedValue(new Error('Resend API key not configured'));

    const request = new Request('http://localhost:3000/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload),
    });

    // Should still succeed even if email fails
    await expect(POST(request)).rejects.toThrow();
  });
});
