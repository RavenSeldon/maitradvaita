// One response can sit beside the first phrase, never rewrite it.
export const BEATS = 8;
const state = (phase, A, B) => Object.freeze({ phase, A, B });
const row = (values = []) => Object.freeze(values);

export const newScore = () => state("a", row(), row());

export function scoreStep(score, action) {
  const { phase, A, B } = score;
  if (action === "answer") return phase === "handoff" ? state("b", A, B) : score;
  if (action === "reset") return phase === "done" ? newScore() : score;
  if ((action !== "mark" && action !== "rest") || (phase !== "a" && phase !== "b")) return score;
  const beat = action === "mark";
  if (phase === "a") return state(A.length + 1 === BEATS ? "handoff" : "a", row([...A, beat]), B);
  return state(B.length + 1 === BEATS ? "done" : "b", A, row([...B, beat]));
}

export function scoreTotals({ phase, A, B }) {
  if (phase !== "done") return null;
  const both = A.filter((v, i) => v && B[i]).length;
  const different = A.filter((v, i) => v !== B[i]).length;
  return { both, different, neither: BEATS - both - different };
}
