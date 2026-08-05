// src/hooks/use-mobile.ts
import * as React from "react";

const MOBILE_BREAKPOINT = 768;

/**
 * Some environments/types may not include the deprecated addListener/removeListener
 * on MediaQueryList. Define a narrow legacy type that extends the standard DOM type.
 */
type LegacyMediaQueryList = MediaQueryList & {
  addListener?: (listener: (this: MediaQueryList, ev: MediaQueryListEvent) => void) => void;
  removeListener?: (listener: (this: MediaQueryList, ev: MediaQueryListEvent) => void) => void;
};

export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = React.useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth < MOBILE_BREAKPOINT;
  });

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const mql: LegacyMediaQueryList = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);

    // Modern handler typed as Event so it can be used as EventListener
    const onChange = (evt: Event): void => {
      // If event looks like a MediaQueryListEvent, use its matches property
      if ("matches" in evt && typeof (evt as MediaQueryListEvent).matches === "boolean") {
        setIsMobile(Boolean((evt as MediaQueryListEvent).matches));
      } else {
        // Fallback: compute from current window innerWidth
        setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
      }
    };

    // Legacy wrapper typed specifically for MediaQueryListEvent
    const legacyListener = (e: MediaQueryListEvent): void => {
      onChange(e as unknown as Event);
    };

    // Use modern addEventListener when available
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
    } else if (typeof mql.addListener === "function") {
      // Legacy: addListener exists on older browsers
      mql.addListener(legacyListener);
    }

    // initialize state from the media query if possible
    try {
      setIsMobile(Boolean(mql.matches));
    } catch {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    }

    return () => {
      if (typeof mql.removeEventListener === "function") {
        mql.removeEventListener("change", onChange);
      } else if (typeof mql.removeListener === "function") {
        mql.removeListener(legacyListener);
      }
    };
  }, []);

  return isMobile;
}
