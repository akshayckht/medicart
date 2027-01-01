import { useSyncExternalStore } from 'react'

function subscribeToClock(onTick: () => void) {
  const timer = setInterval(onTick, 500)
  return () => clearInterval(timer)
}

// Whole seconds until a moment in time (in milliseconds), and 0 once it has passed.
// The clock is outside React, so useSyncExternalStore is the hook made for reading it.
export function useSecondsLeft(until: number): number {
  return useSyncExternalStore(subscribeToClock, () =>
    Math.max(0, Math.ceil((until - Date.now()) / 1000)),
  )
}
