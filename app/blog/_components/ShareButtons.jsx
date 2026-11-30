'use client';

import { useState } from 'react';
import { playClick } from '@/lib/soundEffects';

export default function ShareButtons({ title, url }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    playClick();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Share this article">
      <button
        type="button"
        onClick={handleCopy}
        className="chip hover:border-sunset-orange cursor-pointer"
      >
        {copied ? 'Link copied' : 'Copy link'}
      </button>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noreferrer noopener"
        className="chip hover:border-sunset-orange"
      >
        LinkedIn
      </a>
      <a
        href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noreferrer noopener"
        className="chip hover:border-sunset-orange"
      >
        WhatsApp
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noreferrer noopener"
        className="chip hover:border-sunset-orange"
      >
        Share on X
      </a>
    </div>
  );
}
