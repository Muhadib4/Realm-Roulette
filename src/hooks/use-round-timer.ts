"use client";

import { useEffect, useRef, useState } from "react";

export function useRoundTimer(duration: number, paused: boolean, onExpire: () => void) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const expired = useRef(false);

  useEffect(() => {
    if (paused || expired.current) return;
    const timer = window.setInterval(() => {
      setTimeLeft((value) => {
        if (value <= 1) {
          window.clearInterval(timer);
          if (!expired.current) {
            expired.current = true;
            queueMicrotask(onExpire);
          }
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paused, onExpire]);

  return timeLeft;
}
