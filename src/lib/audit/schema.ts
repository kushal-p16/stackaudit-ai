import { z } from 'zod';
import { ALL_TOOLS, TOOL_CATALOG, type ToolId } from './catalog';

const toolIdSchema = z.enum(
  ALL_TOOLS.map((t) => t.id) as [ToolId, ...ToolId[]],
);

export const useCaseSchema = z.enum(['coding', 'writing', 'research', 'data', 'mixed']);

export const stackItemSchema = z
  .object({
    uid: z.string().min(1),
    toolId: toolIdSchema,
    planId: z.string().min(1),
    monthlySpend: z
      .number({ invalid_type_error: 'Enter a monthly amount' })
      .min(0, 'Must be 0 or more')
      .max(100_000, 'That looks unusually high — double-check?'),
    seats: z
      .number({ invalid_type_error: 'Enter a seat count' })
      .int('Must be a whole number')
      .min(1, 'At least 1 seat')
      .max(10_000, 'That looks unusually high — double-check?'),
  })
  .superRefine((val, ctx) => {
    const tool = TOOL_CATALOG[val.toolId];
    if (!tool) return;
    const plan = tool.plans.find((p) => p.id === val.planId);
    if (!plan) {
      ctx.addIssue({
        path: ['planId'],
        code: z.ZodIssueCode.custom,
        message: 'Pick a plan for this tool',
      });
    }
  });

export const auditInputSchema = z.object({
  items: z
    .array(stackItemSchema)
    .min(1, 'Add at least one AI tool to audit')
    .max(20, 'Max 20 tools per audit'),
  teamSize: z
    .number({ invalid_type_error: 'Enter a team size' })
    .int()
    .min(1, 'At least 1')
    .max(10_000),
  useCase: useCaseSchema,
});

export type AuditInputDto = z.infer<typeof auditInputSchema>;

export const leadCaptureSchema = z.object({
  auditId: z.string().min(1),
  email: z.string().email('Enter a valid email'),
  companyName: z.string().max(120).optional().or(z.literal('')),
  role: z.string().max(80).optional().or(z.literal('')),
  teamSize: z.number().int().min(1).max(10_000).optional(),
  // Honeypot. Should be empty, but we allow any string to avoid validation error.
  website: z.string().optional().or(z.literal('')),
});

export type LeadCaptureDto = z.infer<typeof leadCaptureSchema>;
