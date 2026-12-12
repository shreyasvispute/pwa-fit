/**
 * Native iOS haptic feedback wrapper. Gracefully no-ops on web (PWA / dev server)
 * since iOS Safari doesn't support the Vibration API. On a Capacitor build the
 * native Taptic Engine fires.
 */
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Capacitor } from '@capacitor/core';

const isNative = Capacitor.isNativePlatform();

function safe(fn: () => Promise<unknown>) {
  if (!isNative) return;
  fn().catch(() => {
    /* swallow — haptics are non-critical */
  });
}

export const haptic = {
  /** A subtle tick — use for navigation, dot pager taps, theme toggle. */
  light() {
    safe(() => Haptics.impact({ style: ImpactStyle.Light }));
  },
  /** A firm bump — use for marking a set done, finishing a rep. */
  medium() {
    safe(() => Haptics.impact({ style: ImpactStyle.Medium }));
  },
  /** A heavy thud — use for "BAM!" style moments (PR, workout finish). */
  heavy() {
    safe(() => Haptics.impact({ style: ImpactStyle.Heavy }));
  },
  /** Triple-tap success pattern — use on workout completion. */
  success() {
    safe(() => Haptics.notification({ type: NotificationType.Success }));
  },
  /** Warning pattern — use on rest-timer 3-2-1 countdown finish. */
  warning() {
    safe(() => Haptics.notification({ type: NotificationType.Warning }));
  }
};
