'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, invalid, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-background/60 px-3 py-2 text-sm',
          'ring-offset-background placeholder:text-muted-foreground/60 transition-colors',
          'file:border-0 file:bg-transparent file:text-sm file:font-medium',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          'disabled:cursor-not-allowed disabled:opacity-50',
          invalid && 'border-destructive/60 focus-visible:ring-destructive/60',
          className,
        )}
        ref={ref}
        // Browser form-fill extensions inject attributes onto inputs before
        // React hydrates. Suppress the warning — our rendered output is
        // deterministic.
        suppressHydrationWarning
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';
