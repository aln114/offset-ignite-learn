export const WINDOW = 5;
export const FAILURE_LIMIT = 3;
export const TRIAL_CALLS = 2;

export type BreakerState = "closed" | "open" | "half-open";
export type Outcome = "ok" | "failed" | "refused";

export interface Breaker {
  state: BreakerState;
  /** Results counted in the current state; true means success. */
  recent: boolean[];
  history: Outcome[];
}

export const newBreaker: Breaker = { state: "closed", recent: [], history: [] };

export function call(breaker: Breaker, healthy: boolean): Breaker {
  if (breaker.state === "open") return { ...breaker, history: [...breaker.history, "refused"] };
  const history: Outcome[] = [...breaker.history, healthy ? "ok" : "failed"];
  const recent = [...breaker.recent, healthy].slice(-WINDOW);
  if (breaker.state === "half-open") {
    if (!healthy) return { state: "open", recent: [], history };
    return recent.length >= TRIAL_CALLS ? { state: "closed", recent: [], history } : { ...breaker, recent, history };
  }
  const failures = recent.filter((ok) => !ok).length;
  return failures >= FAILURE_LIMIT ? { state: "open", recent: [], history } : { ...breaker, recent, history };
}

export const endPause = (breaker: Breaker): Breaker =>
  breaker.state === "open" ? { ...breaker, state: "half-open", recent: [] } : breaker;
