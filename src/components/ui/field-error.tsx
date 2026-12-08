import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export function FieldError({
  message,
  className,
}: {
  message?: string;
  className?: string;
}) {
  if (!message) return null;
  return (
    <p
      className={cn(
        'mt-1.5 flex items-center gap-1 text-xs text-destructive/90',
        className,
      )}
      role="alert"
    >
      <AlertCircle className="h-3 w-3" aria-hidden />
      {message}
    </p>
  );
}
