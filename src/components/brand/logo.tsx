import { cn } from '@/lib/utils';

export function Logo({
  className,
  showWord = true,
}: {
  className?: string;
  showWord?: boolean;
}) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="relative h-7 w-7 rounded-md bg-gradient-to-br from-violet-500 via-fuchsia-500 to-indigo-500 shadow-[0_0_20px_-4px_rgba(168,85,247,0.6)]">
        <div className="absolute inset-[2px] rounded-[5px] bg-background/70 flex items-center justify-center">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            aria-hidden
          >
            <path
              d="M4 18V9l8-5 8 5v9"
              stroke="url(#g)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M4 14l8 5 8-5"
              stroke="url(#g)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="g" x1="0" y1="0" x2="24" y2="24">
                <stop stopColor="#c4b5fd" />
                <stop offset="1" stopColor="#f0abfc" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      {showWord && (
        <span className="font-semibold tracking-tight">
          <span className="text-foreground">Stack</span>
          <span className="text-gradient-brand">Audit</span>
        </span>
      )}
    </div>
  );
}
