'use client';

import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ShareBar({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const onShare = async () => {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({
          title: 'StackAudit: AI stack savings report',
          url,
        });
        return;
      } catch {
        // cancelled — fall through to copy
      }
    }
    onCopy();
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex min-w-0 flex-1 items-center rounded-md border border-white/[0.08] bg-background/40 px-3 py-2">
        <span className="truncate text-xs text-muted-foreground" aria-label="Share URL">
          {url}
        </span>
      </div>
      <Button variant="secondary" size="sm" onClick={onCopy} aria-label="Copy share link">
        {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
        <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
      </Button>
      <Button size="sm" onClick={onShare} aria-label="Share audit">
        <Share2 className="h-4 w-4" />
        <span className="hidden sm:inline">Share</span>
      </Button>
    </div>
  );
}
