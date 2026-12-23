import { JOB_STAGES } from "@/lib/model";
import { day, when } from "@/lib/records";
import { all } from "@/lib/db";
import { Card } from "./ui";

/** Progress bar and history of one processing job. */
export default function Stages({ job, stage }: { job: number; stage: string }) {
  const events = all<{ id: number; stage: string; note: string; at: string }>("SELECT * FROM job_events WHERE job_id=? ORDER BY id DESC", job);
  const keys = Object.keys(JOB_STAGES);
  const at = keys.indexOf(stage);
  return (
    <>
      <Card title="Progress">
        <ol className="steps five">
          {keys.map((k, i) => (
            <li key={k} className={i <= at ? "ok" : ""}>
              <b>{JOB_STAGES[k]}</b>
              {i <= at ? day(events.findLast((e) => e.stage === k)?.at ?? null) : "To come"}
            </li>
          ))}
        </ol>
      </Card>
      <Card title="Updates">
        <ul className="line">
          {events.map((e) => (
            <li key={e.id}>
              <div>
                <strong>{JOB_STAGES[e.stage]}</strong>
                {e.note && <p>{e.note}</p>}
                <small>{when(e.at)}</small>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
