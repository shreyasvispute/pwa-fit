import { useEffect, useState } from 'react';
import { getExerciseImage } from '../data/workouts';

type Props = {
  slug: string;
  alt: string;
  className?: string;
  /** ms between frame swaps. Set to 0 to disable animation. */
  intervalMs?: number;
  /** Optional override URL (e.g. a real GIF). If set and loads OK, animation is skipped. */
  gifUrl?: string;
  /** How the image fits its container. Defaults to 'contain' so the whole frame is visible. */
  fit?: 'contain' | 'cover';
};

/**
 * Cycles through frame 0 and frame 1 of the free-exercise-db images
 * to fake animation, since the DB only has stills.
 *
 * If `gifUrl` is provided and loads, we just render that instead.
 */
export function AnimatedExerciseImage({
  slug,
  alt,
  className,
  intervalMs = 700,
  gifUrl,
  fit = 'contain'
}: Props) {
  const [frame, setFrame] = useState<0 | 1>(0);
  const [erroredFrames, setErroredFrames] = useState<Set<number>>(() => new Set());
  const [gifFailed, setGifFailed] = useState(false);

  const fitClass = fit === 'cover' ? 'object-cover' : 'object-contain';

  // Animate jpg cycling
  useEffect(() => {
    if (gifUrl && !gifFailed) return;
    if (intervalMs <= 0) return;
    if (erroredFrames.has(1)) return; // only frame 0 exists, no point animating
    const id = window.setInterval(() => {
      setFrame((f) => (f === 0 ? 1 : 0));
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, gifUrl, gifFailed, erroredFrames]);

  // Reset when slug changes
  useEffect(() => {
    setFrame(0);
    setErroredFrames(new Set());
    setGifFailed(false);
  }, [slug, gifUrl]);

  // Try GIF first if provided
  if (gifUrl && !gifFailed) {
    return (
      <img
        src={gifUrl}
        alt={alt}
        loading="lazy"
        onError={() => setGifFailed(true)}
        className={`${fitClass} bg-surface-sunken no-select ${className ?? ''}`}
        draggable={false}
      />
    );
  }

  // All frames errored → placeholder
  if (erroredFrames.has(0) && erroredFrames.has(1)) {
    return (
      <div
        className={`flex items-center justify-center bg-surface-sunken text-ink-muted text-3xl no-select ${className ?? ''}`}
        aria-label={alt}
      >
        🏋️
      </div>
    );
  }

  // If current frame errored, show the other (don't crash)
  const showFrame = erroredFrames.has(frame) ? (frame === 0 ? 1 : 0) : frame;

  return (
    <img
      key={`${slug}-${showFrame}`}
      src={getExerciseImage(slug, showFrame)}
      alt={alt}
      loading="lazy"
      onError={() => {
        setErroredFrames((prev) => {
          const next = new Set(prev);
          next.add(showFrame);
          return next;
        });
      }}
      className={`${fitClass} bg-surface-sunken no-select transition-opacity duration-150 ${className ?? ''}`}
      draggable={false}
    />
  );
}
