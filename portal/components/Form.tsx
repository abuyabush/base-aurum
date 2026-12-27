"use client";

import { startTransition, useActionState, useEffect, useRef, type ReactNode } from "react";
import type { FormState } from "@/lib/types";

/**
 * A form that keeps what was typed when something needs fixing, and shows the
 * message next to the button. `clear` empties it after a success.
 */
export default function Form({
  action, children, submit, className = "form", clear = false, done, quiet = false,
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  children: ReactNode;
  submit: string;
  className?: string;
  clear?: boolean;
  /** Shown instead of the form once it has worked. */
  done?: ReactNode;
  quiet?: boolean;
}) {
  const [state, send, busy] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && clear) ref.current?.reset();
    // For Admin > Insights: whether forms work for people, never what they wrote.
    if (state) dispatchEvent(new CustomEvent("ba-pulse", { detail: state.ok ? { kind: "form-sent", label: submit } : { kind: "form-problem", label: `${submit}: ${state.error}` } }));
  }, [state, clear, submit]);
  if (state?.ok && done) return <>{done}</>;
  return (
    <form
      ref={ref}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        if (!busy) startTransition(() => send(data));
      }}
    >
      {children}
      <div className="form-end">
        <button className={quiet ? "btn line" : "btn"} aria-disabled={busy}>
          {busy ? "One moment…" : submit}
        </button>
        <span role="status" className={state?.error ? "msg bad" : "msg"}>
          {state?.error ?? state?.ok}
        </span>
      </div>
    </form>
  );
}
