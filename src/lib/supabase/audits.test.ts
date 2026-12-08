import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { saveAudit, saveLead, loadAudit } from './audits';
import type { AuditResult } from '../audit/types';
import type { LeadCaptureDto } from '../audit/schema';

// Mock the server client module
vi.mock('./server', () => ({
  getServerSupabase: vi.fn(),
  isSupabaseConfigured: vi.fn(),
}));

import { getServerSupabase, isSupabaseConfigured } from './server';

describe('persistence layer — Supabase error handling', () => {
  const mockAudit: AuditResult = {
    id: 'test-audit-123',
    createdAt: new Date().toISOString(),
    input: {
      items: [],
      teamSize: 5,
      useCase: 'coding',
    },
    totals: {
      currentMonthly: 100,
      optimizedMonthly: 60,
      monthlySavings: 40,
      annualSavings: 480,
      savingsPct: 40,
    },
    recommendations: [],
    verdict: 'moderate-savings',
  };

  const mockLead: LeadCaptureDto = {
    auditId: 'test-audit-123',
    email: 'test@example.com',
    companyName: 'Test Co',
    role: 'CTO',
    teamSize: 5,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Clear in-memory cache between tests
    const g = globalThis as unknown as { __auditStore?: Map<string, unknown> };
    if (g.__auditStore) {
      g.__auditStore.clear();
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('saveAudit logs structured errors on Supabase failure', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    vi.mocked(isSupabaseConfigured).mockReturnValue(true);
    vi.mocked(getServerSupabase).mockReturnValue({
      from: () => ({
        insert: async () => ({
          error: {
            code: '23505',
            message: 'duplicate key value violates unique constraint',
            details: 'Key (id)=(test-audit-123) already exists.',
          },
        }),
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);

    await saveAudit(mockAudit, 'Test summary');

    expect(consoleErrorSpy).toHaveBeenCalledWith('[supabase] saveAudit failed:', {
      auditId: 'test-audit-123',
      code: '23505',
      message: 'duplicate key value violates unique constraint',
      details: 'Key (id)=(test-audit-123) already exists.',
    });

    consoleErrorSpy.mockRestore();
  });

  it('saveAudit succeeds silently when Supabase is not configured', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    vi.mocked(isSupabaseConfigured).mockReturnValue(false);

    await saveAudit(mockAudit);

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });

  it('loadAudit logs structured errors on Supabase failure', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    vi.mocked(isSupabaseConfigured).mockReturnValue(true);
    vi.mocked(getServerSupabase).mockReturnValue({
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: null,
              error: {
                code: 'PGRST301',
                message: 'Connection timeout',
                details: 'Could not connect to database',
              },
            }),
          }),
        }),
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);

    const result = await loadAudit('test-audit-123');

    expect(result).toBeNull();
    expect(consoleErrorSpy).toHaveBeenCalledWith('[supabase] loadAudit failed:', {
      auditId: 'test-audit-123',
      code: 'PGRST301',
      message: 'Connection timeout',
      details: 'Could not connect to database',
    });

    consoleErrorSpy.mockRestore();
  });

  it('loadAudit returns null when Supabase is not configured', async () => {
    vi.mocked(isSupabaseConfigured).mockReturnValue(false);

    const result = await loadAudit('test-audit-123');

    expect(result).toBeNull();
  });

  it('saveLead logs structured errors on Supabase failure', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    vi.mocked(isSupabaseConfigured).mockReturnValue(true);
    vi.mocked(getServerSupabase).mockReturnValue({
      from: () => ({
        insert: async () => ({
          error: {
            code: '23503',
            message: 'foreign key violation',
            details: 'audit_id does not exist',
          },
        }),
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);

    await saveLead(mockLead);

    expect(consoleErrorSpy).toHaveBeenCalledWith('[supabase] saveLead failed:', {
      auditId: 'test-audit-123',
      email: 'test@example.com',
      code: '23503',
      message: 'foreign key violation',
      details: 'audit_id does not exist',
    });

    consoleErrorSpy.mockRestore();
  });

  it('saveLead logs info message when Supabase is not configured', async () => {
    const consoleInfoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});

    vi.mocked(isSupabaseConfigured).mockReturnValue(false);

    await saveLead(mockLead);

    expect(consoleInfoSpy).toHaveBeenCalledWith(
      '[supabase] Supabase not configured; lead captured in-memory only.',
    );

    consoleInfoSpy.mockRestore();
  });
});
