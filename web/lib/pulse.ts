/** Tells the visit counter how a form or chat went, never what was written. */
export const pulse = (kind: "form-sent" | "form-problem" | "form-failed" | "chat-open" | "chat-start" | "chat-sent" | "chat-failed", label = "") =>
  window.dispatchEvent(new CustomEvent("ba-pulse", { detail: { kind, label } }));
