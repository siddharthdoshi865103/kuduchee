import React from 'react';

export const FALLBACK_CERAMIC_IMG =
  'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=800&q=80';

/**
 * Normalizes known malformed/truncated image URLs and falls back cleanly.
 */
export const safeImageUrl = (url?: string | null, fallback = FALLBACK_CERAMIC_IMG): string => {
  if (!url || !url.trim()) return fallback;
  const trimmed = url.trim();
  // Repair known truncated Unsplash Home Decor category URL in DB
  if (trimmed === 'https://images.unsplash.com/photo-1615485290382-441e4d049') {
    return 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=800&q=80';
  }
  return trimmed;
};

/**
 * Graceful img onError fallback preventing infinite error loops.
 */
export const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = FALLBACK_CERAMIC_IMG;
};
