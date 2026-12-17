// src/hooks/useAntiCheat.js
import { useEffect, useState, useRef, useCallback } from 'react';

export function useAntiCheat({
  enabled = false,
  maxWarnings = 3,
  onViolation,
  onMaxViolations,
}) {
  const [warnings, setWarnings] = useState(0);
  const [lastViolation, setLastViolation] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Cooldown ref so blur + visibilitychange firing together count as 1 strike
  const lastTriggerRef = useRef(0);

  const registerViolation = useCallback(
    (reason) => {
      if (!enabled) return;

      const now = Date.now();
      if (now - lastTriggerRef.current < 1500) return; // 1.5s debounce
      lastTriggerRef.current = now;

      setWarnings((prev) => {
        const next = prev + 1;
        setLastViolation({ reason, count: next, timestamp: now });
        onViolation?.({ reason, count: next });

        if (next >= maxWarnings) {
          onMaxViolations?.({ reason, count: next });
        }
        return next;
      });
    },
    [enabled, maxWarnings, onViolation, onMaxViolations]
  );

  // Helper to enter fullscreen manually (must be called from a user gesture/click)
  const enterFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      setIsFullscreen(true);
    } catch (err) {
      console.warn('Fullscreen request blocked or unsupported:', err);
    }
  }, []);

  // Helper to exit fullscreen cleanly when sprint ends
  const exitFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
      setIsFullscreen(false);
    } catch (err) {
      console.warn('Exit fullscreen failed:', err);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    // 1. Page Visibility API (tab switch / minimize)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        registerViolation('Tab switched or window minimized');
      }
    };

    // 2. Window Blur Event (clicked outside browser / second monitor)
    const handleWindowBlur = () => {
      registerViolation('Window lost focus (clicked outside the sprint)');
    };

    // 3. Fullscreen API (exited fullscreen via Esc or button)
    const handleFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (!active) {
        registerViolation('Exited fullscreen mode');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [enabled, registerViolation]);

  return {
    warnings,
    maxWarnings,
    lastViolation,
    isFullscreen,
    enterFullscreen,
    exitFullscreen,
    clearLastViolation: () => setLastViolation(null),
  };
}