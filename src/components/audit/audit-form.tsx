'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldError } from '@/components/ui/field-error';
import { auditInputSchema, type AuditInputDto } from '@/lib/audit/schema';
import { TOOL_CATALOG } from '@/lib/audit/catalog';
import { ToolRow } from './tool-row';

const USE_CASE_OPTIONS: Array<{ value: AuditInputDto['useCase']; label: string }> = [
  { value: 'coding', label: 'Coding — shipping software' },
  { value: 'writing', label: 'Writing — content, docs, marketing' },
  { value: 'research', label: 'Research — synthesis, long context' },
  { value: 'data', label: 'Data — analysis, SQL, notebooks' },
  { value: 'mixed', label: 'Mixed — a little of everything' },
];

const STORAGE_KEY = 'stackaudit.form.v1';

/**
 * Default form values used for both SSR and the initial client render.
 *
 * IMPORTANT: everything returned here must be deterministic across server
 * and client. Do NOT call crypto.randomUUID() or Date.now() — those produce
 * different values on each side and trigger hydration errors. We use stable
 * string ids derived from the index; RHF's useFieldArray only needs unique
 * ids across rows, not globally unique ones.
 */
function defaultValues(): AuditInputDto {
  return {
    items: [
      {
        uid: 'row-0',
        toolId: 'copilot',
        planId: 'enterprise',
        monthlySpend: 39 * 3,
        seats: 3,
      },
      {
        uid: 'row-1',
        toolId: 'chatgpt',
        planId: 'plus',
        monthlySpend: 20,
        seats: 1,
      },
      {
        uid: 'row-2',
        toolId: 'claude',
        planId: 'pro',
        monthlySpend: 20,
        seats: 1,
      },
    ],
    teamSize: 3,
    useCase: 'coding',
  };
}

function cryptoId(): string {
  // Only called on the client in response to user actions (adding a row),
  // so non-determinism is fine here.
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Math.random().toString(36).slice(2, 10)}`;
}

export function AuditForm() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const methods = useForm<AuditInputDto>({
    resolver: zodResolver(auditInputSchema),
    defaultValues: defaultValues(),
    mode: 'onBlur',
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = methods;

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  // Hydrate from localStorage on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as AuditInputDto;
      // Validate softly — if storage is corrupt, skip.
      const check = auditInputSchema.safeParse(parsed);
      if (check.success) reset(check.data);
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist on change.
  const watched = methods.watch();
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(watched));
    } catch {
      // ignore
    }
  }, [watched]);

  const onSubmit = async (values: AuditInputDto) => {
    setSubmitError(null);
    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? 'Audit failed. Please try again.');
      }
      const data = (await res.json()) as { auditId: string };
      router.push(`/audit/${data.auditId}`);
    } catch (err) {
      setSubmitError((err as Error).message);
    }
  };

  const addTool = () => {
    // Default each new row to a tool not already in the stack where possible.
    const usedIds = new Set(fields.map((f) => f.toolId));
    const candidate = Object.values(TOOL_CATALOG).find((t) => !usedIds.has(t.id));
    const tool = candidate ?? TOOL_CATALOG.claude;
    const defaultPlan =
      tool.plans.find((p) => p.pricePerSeat > 0) ?? tool.plans[0];
    append({
      uid: cryptoId(),
      toolId: tool.id,
      planId: defaultPlan.id,
      monthlySpend: defaultPlan.pricePerSeat,
      seats: 1,
    });
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-10" noValidate>
        <section>
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                Your AI stack
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Add every AI tool you&apos;re paying for this month. Skip the
                free ones.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={addTool}
              disabled={fields.length >= 20}
            >
              <Plus className="h-4 w-4" />
              Add tool
            </Button>
          </div>

          <div className="mt-5 space-y-3">
            {fields.map((field, index) => (
              <ToolRow
                key={field.id}
                index={index}
                canRemove={fields.length > 1}
                onRemove={() => remove(index)}
              />
            ))}
          </div>
          {errors.items?.root && (
            <FieldError message={errors.items.root.message as string} />
          )}
          {typeof errors.items?.message === 'string' && (
            <FieldError message={errors.items.message} />
          )}
        </section>

        <section className="rounded-xl border border-white/[0.06] bg-card/40 p-6 backdrop-blur-sm">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            A little about your team
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            We use these to decide which recommendations apply to you.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="teamSize">Team size</Label>
              <Input
                id="teamSize"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                invalid={Boolean(errors.teamSize)}
                {...register('teamSize', { valueAsNumber: true })}
              />
              <FieldError message={errors.teamSize?.message as string | undefined} />
            </div>
            <div>
              <Label htmlFor="useCase">Primary use case</Label>
              <select
                id="useCase"
                className="mt-0 flex h-10 w-full items-center justify-between rounded-md border border-input bg-background/60 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                {...register('useCase')}
              >
                {USE_CASE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <FieldError message={errors.useCase?.message as string | undefined} />
            </div>
          </div>
        </section>

        {submitError && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive-foreground">
            {submitError}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            We never ask for billing access. Your data is encrypted in transit.
          </p>
          <Button type="submit" size="lg" disabled={isSubmitting} className="btn-glow">
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Auditing your stack...
              </>
            ) : (
              <>
                Run audit
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
