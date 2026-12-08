import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-white/[0.08] text-foreground',
        primary:
          'border-transparent bg-primary/15 text-primary-foreground/90 ring-1 ring-primary/30',
        success:
          'border-transparent bg-success/15 text-success ring-1 ring-success/30',
        warning:
          'border-transparent bg-yellow-400/15 text-yellow-300 ring-1 ring-yellow-400/30',
        outline: 'text-foreground border-white/[0.12]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
