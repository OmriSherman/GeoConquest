import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Country } from '../types';
import { fetchCountries } from './countryData';
import { rollStamp } from './stamps';
import StampDropOverlay from '../components/StampDropOverlay';

const HOLD_AFTER_STAMP_MS = 3000; // after tapping to continue: the usual between-question pause, so "Learn" is still reachable

/**
 * Mid-quiz stamp drops. Call onCorrect(cca2) on every correct answer; render {overlay}; route the "go to next question" step through
 * afterStamp(fn) so the quiz waits (no timer runs, nothing advances) while a stamp moment is showing, then runs fn
 * HOLD_AFTER_STAMP_MS after the tap. onResume(ms) tells the screen how long the pause lasted so elapsed-time clocks can be shifted.
 */
export function useStampDrop(onResume?: (pausedMs: number) => void, holdMs = HOLD_AFTER_STAMP_MS) {
  const [stamp, setStamp] = useState<Country | null>(null);
  const showing = useRef<Country | null>(null);
  const pending = useRef(0);
  const holding = useRef(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queued = useRef<(() => void) | null>(null); // single slot: auto-advance and a skip tap must not both advance
  const shownAt = useRef(0);
  const resumeRef = useRef(onResume);
  resumeRef.current = onResume;

  const flush = useCallback(() => {
    if (pending.current > 0 || showing.current || holding.current) return;
    const fn = queued.current;
    queued.current = null;
    fn?.();
  }, []);

  useEffect(() => () => { if (holdTimer.current) clearTimeout(holdTimer.current); }, []);

  const onCorrect = useCallback((cca2: string) => {
    pending.current++;
    rollStamp(cca2)
      .then(async (dropped) => {
        if (!dropped) return;
        const c = (await fetchCountries()).find((x) => x.cca2 === cca2);
        if (!c) return;
        showing.current = c;
        shownAt.current = Date.now();
        setStamp(c);
      })
      .catch(() => {})
      .finally(() => { pending.current--; flush(); });
  }, [flush]);

  /** skip=true (player tapped to move on): during the post-stamp hold, advance now instead of waiting it out. */
  const afterStamp = useCallback((fn: () => void, skip = false) => {
    if (skip && holding.current && !showing.current && pending.current === 0) {
      if (holdTimer.current) clearTimeout(holdTimer.current);
      holding.current = false;
      queued.current = null;
      fn();
    } else if (pending.current > 0 || showing.current || holding.current) queued.current = fn;
    else fn();
  }, []);

  const close = useCallback(() => {
    resumeRef.current?.(Date.now() - shownAt.current);
    showing.current = null;
    setStamp(null);
    if (holdMs <= 0) { flush(); return; }
    holding.current = true;
    holdTimer.current = setTimeout(() => { holding.current = false; flush(); }, holdMs);
  }, [flush, holdMs]);

  return { onCorrect, afterStamp, overlay: <StampDropOverlay country={stamp} onClose={close} /> };
}
