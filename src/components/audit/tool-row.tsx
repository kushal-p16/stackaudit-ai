'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { Trash2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field-error';
import { ALL_TOOLS, TOOL_CATALOG, type ToolId } from '@/lib/audit/catalog';
import type { AuditInputDto } from '@/lib/audit/schema';

interface Props {
  index: number;
  canRemove: boolean;
  onRemove: () => void;
}

/**
 * Row editor for a single stack item (tool + plan + spend + seats).
 *
 * Changing the tool resets the plan to the tool's first paid plan and
 * auto-fills `monthlySpend` to `pricePerSeat × seats`. The user can
 * override the spend, but we don't leave a stale number that would
 * confuse the engine into reporting $0 savings.
 */
export function ToolRow({ index, canRemove, onRemove }: Props) {
  const {
    control,
    register,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useFormContext<AuditInputDto>();

  const toolId = watch(`items.${index}.toolId`) as ToolId;
  const tool = TOOL_CATALOG[toolId];
  const itemErrors = errors.items?.[index];

  const applyPlanDefaults = (nextToolId: ToolId, nextPlanId: string) => {
    const nextTool = TOOL_CATALOG[nextToolId];
    const nextPlan =
      nextTool.plans.find((p) => p.id === nextPlanId) ?? nextTool.plans[0];
    const seats = Math.max(1, Number(getValues(`items.${index}.seats`) || 1));
    // Always set spend to list × seats on plan change so the engine has a
    // sensible value to reason from. Users can edit after.
    setValue(`items.${index}.monthlySpend`, nextPlan.pricePerSeat * seats, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  return (
    <div className="rounded-xl border border-white/[0.06] bg-card/40 p-4 backdrop-blur-sm transition-colors hover:border-white/[0.1]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-white/[0.06] px-1.5 text-[10px] font-mono">
            {String(index + 1).padStart(2, '0')}
          </span>
          Tool
        </div>
        {canRemove && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRemove}
            aria-label={`Remove ${tool?.name ?? 'tool'} from audit`}
            className="h-8 px-2 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Label htmlFor={`items.${index}.toolId`} className="sr-only">
            Tool
          </Label>
          <Controller
            control={control}
            name={`items.${index}.toolId`}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(v) => {
                  field.onChange(v);
                  // Reset plan to tool's first paid plan and auto-fill spend.
                  const next = TOOL_CATALOG[v as ToolId];
                  const defaultPlan =
                    next.plans.find((p) => p.pricePerSeat > 0) ?? next.plans[0];
                  setValue(`items.${index}.planId`, defaultPlan.id, {
                    shouldValidate: true,
                  });
                  applyPlanDefaults(v as ToolId, defaultPlan.id);
                }}
              >
                <SelectTrigger invalid={Boolean(itemErrors?.toolId)}>
                  <SelectValue placeholder="Pick a tool" />
                </SelectTrigger>
                <SelectContent>
                  {ALL_TOOLS.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}{' '}
                      <span className="text-muted-foreground">· {t.vendor}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError message={itemErrors?.toolId?.message as string | undefined} />
        </div>

        <div>
          <Label htmlFor={`items.${index}.planId`} className="sr-only">
            Plan
          </Label>
          <Controller
            control={control}
            name={`items.${index}.planId`}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(v) => {
                  field.onChange(v);
                  applyPlanDefaults(toolId, v);
                }}
              >
                <SelectTrigger invalid={Boolean(itemErrors?.planId)}>
                  <SelectValue placeholder="Plan" />
                </SelectTrigger>
                <SelectContent>
                  {tool?.plans.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.label}
                      {p.pricePerSeat > 0 && (
                        <span className="ml-1 text-muted-foreground">
                          · ${p.pricePerSeat}/seat
                        </span>
                      )}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError message={itemErrors?.planId?.message as string | undefined} />
        </div>

        <div>
          <Label htmlFor={`items.${index}.monthlySpend`}>Monthly spend ($)</Label>
          <Input
            id={`items.${index}.monthlySpend`}
            type="number"
            inputMode="decimal"
            min={0}
            step={1}
            placeholder="e.g. 40"
            invalid={Boolean(itemErrors?.monthlySpend)}
            {...register(`items.${index}.monthlySpend`, { valueAsNumber: true })}
          />
          <FieldError
            message={itemErrors?.monthlySpend?.message as string | undefined}
          />
        </div>

        <div>
          <Label htmlFor={`items.${index}.seats`}>Seats</Label>
          <Input
            id={`items.${index}.seats`}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            placeholder="e.g. 3"
            invalid={Boolean(itemErrors?.seats)}
            {...register(`items.${index}.seats`, { valueAsNumber: true })}
          />
          <FieldError message={itemErrors?.seats?.message as string | undefined} />
        </div>
      </div>
    </div>
  );
}
