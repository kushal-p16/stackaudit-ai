'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldError } from '@/components/ui/field-error';
import { leadCaptureSchema, type LeadCaptureDto } from '@/lib/audit/schema';

export function LeadCapture({ auditId }: { auditId: string }) {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LeadCaptureDto>({
    resolver: zodResolver(leadCaptureSchema),
    defaultValues: { auditId, email: '', website: '' },
  });

  const onSubmit = async (values: LeadCaptureDto) => {
    setServerError(null);
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? 'Could not save. Try again.');
      }
      setSent(true);
    } catch (err) {
      setServerError((err as Error).message);
    }
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-success/25 bg-success/5 p-6 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5 text-success" />
          <div className="text-sm">
            <div className="font-medium text-foreground">
              Report sent. Check your inbox.
            </div>
            <div className="text-muted-foreground">
              You&apos;ll occasionally hear from us when a tool in your stack
              changes pricing. Unsubscribe any time.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-card/50 p-6 backdrop-blur-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-violet-500/10 text-violet-300 ring-1 ring-violet-500/20">
          <Mail className="h-4 w-4" />
        </div>
        <div>
          <h3 className="font-medium">Want this report by email?</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Optional. We&apos;ll send the summary to you and ping you when a
            tool in your stack changes pricing.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
        {/* Honeypot field — hidden from users, visible to bots. */}
        <div className="absolute -left-[10000px] h-0 w-0 overflow-hidden" aria-hidden>
          <label>
            Leave this empty
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              {...register('website')}
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="lead-email">Work email</Label>
            <Input
              id="lead-email"
              type="email"
              placeholder="you@company.com"
              required
              invalid={Boolean(errors.email)}
              {...register('email')}
            />
            <FieldError message={errors.email?.message} />
          </div>
          <div>
            <Label htmlFor="lead-company">Company (optional)</Label>
            <Input
              id="lead-company"
              type="text"
              placeholder="Acme Inc."
              {...register('companyName')}
            />
          </div>
          <div>
            <Label htmlFor="lead-role">Role (optional)</Label>
            <Input
              id="lead-role"
              type="text"
              placeholder="Founder, CTO, Ops..."
              {...register('role')}
            />
          </div>
          <div>
            <Label htmlFor="lead-team">Team size (optional)</Label>
            <Input
              id="lead-team"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              placeholder="e.g. 6"
              {...register('teamSize', { valueAsNumber: true })}
            />
          </div>
        </div>

        {serverError && (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive-foreground">
            {serverError}
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            No spam. Unsubscribe any time.
          </p>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              'Email me the report'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
