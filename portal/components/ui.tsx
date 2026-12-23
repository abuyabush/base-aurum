import { useId, type ReactNode } from "react";
import Link from "next/link";
import { ACCEPT } from "@/lib/files";
import type { Field } from "@/lib/model";
import { day } from "@/lib/records";
import type { Doc } from "@/lib/types";

export function Input({ name, label, hint, value, long, options, required, type = "text", auto, max }: {
  name: string; label: string; hint?: string; value?: string; long?: boolean; options?: readonly string[] | [string, string][];
  required?: boolean; type?: string; auto?: string; max?: number;
}) {
  const id = useId(); // one page can hold several forms with the same fields
  const p = { id, name, defaultValue: value ?? "", required, "aria-describedby": hint ? `${id}-hint` : undefined };
  return (
    <div className={long ? "field wide" : "field"}>
      <label htmlFor={id}>
        {label}
        {!required && <small> optional</small>}
      </label>
      {options ? (
        <select {...p}>
          <option value="">Choose…</option>
          {options.map((o) => {
            const [v, l] = typeof o === "string" ? [o, o] : o;
            return (
              <option key={v} value={v}>
                {l}
              </option>
            );
          })}
        </select>
      ) : long ? (
        <textarea {...p} rows={3} maxLength={max ?? 3000} />
      ) : (
        <input {...p} type={type} autoComplete={auto} maxLength={max ?? 200} />
      )}
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
    </div>
  );
}

export const Fields = ({ fields, values = {}, relaxed = false }: { fields: Field[]; values?: Record<string, string>; relaxed?: boolean }) =>
  fields.map((f) => (
    <Input key={f.key} name={`p_${f.key}`} label={f.label} hint={f.hint} long={f.long} options={f.options} required={!relaxed && f.required} value={values[f.key]} />
  ));

export const Facts = ({ fields, values }: { fields: Field[]; values: Record<string, string> }) => (
  <dl className="facts">
    {fields.map((f) => (
      <div key={f.key}>
        <dt>{f.label}</dt>
        <dd>{values[f.key] || <span className="none">Not given</span>}</dd>
      </div>
    ))}
  </dl>
);

const TONE: Record<string, string> = {
  approved: "good", accepted: "good", passed: "good", open: "good", interested: "good", done: "good", active: "good", closed: "off",
  declined: "bad", rejected: "bad", failed: "bad", suspended: "bad", stopped: "off", na: "off",
};
export const Badge = ({ s, children }: { s: string; children: ReactNode }) => <span className={`badge ${TONE[s] ?? "wait"}`}>{children}</span>;

export const Head = ({ title, lead, back, children }: { title: ReactNode; lead?: ReactNode; back?: [string, string]; children?: ReactNode }) => (
  <header className="head">
    <div>
      {back && (
        <Link className="back" href={back[0]}>
          ← {back[1]}
        </Link>
      )}
      <h1>{title}</h1>
      {lead && <p>{lead}</p>}
    </div>
    {children && <div className="head-side">{children}</div>}
  </header>
);

export const Card = ({ title, id, side, children, className = "" }: { title?: ReactNode; id?: string; side?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={`card ${className}`} id={id}>
    {title && (
      <div className="card-top">
        <h2>{title}</h2>
        {side}
      </div>
    )}
    {children}
  </section>
);

export const Empty = ({ children }: { children: ReactNode }) => <p className="empty">{children}</p>;

export function UploadFields({ kinds, deal }: { kinds: string[]; deal?: boolean }) {
  const id = useId();
  return (
  <>
    <Input name="kind" label="Kind of document" options={kinds} required />
    <Input name="expires" label="Expiry date" type="date" />
    <div className="field wide">
      <label htmlFor={id}>File</label>
      <input id={id} name="file" type="file" accept={ACCEPT} required />
      <p className="hint">PDF, JPG, PNG, Word or Excel, up to 10 MB.</p>
    </div>
    {deal && (
      <label className="tick wide">
        <input type="checkbox" name="shared" value="1" /> Share with everyone in this deal
      </label>
    )}
  </>
  );
}

export function Expiry({ d }: { d: Doc }) {
  if (!d.expires) return <>—</>;
  const left = (Date.parse(d.expires) - Date.now()) / 86_400_000;
  return left < 0 ? <Badge s="failed">Expired {day(d.expires)}</Badge> : left < 45 ? <Badge s="wait">Expires {day(d.expires)}</Badge> : <>{day(d.expires)}</>;
}
export const DOC_STATUS = { received: "Being reviewed", accepted: "Accepted", rejected: "Send another copy" };
