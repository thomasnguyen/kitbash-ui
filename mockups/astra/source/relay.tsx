import { land } from "./motion";
import { useState, memo, useLayoutEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  isoFloor,
  isoTank,
  isoShed,
  isoStack,
  isoTower,
  isoMast,
  isoRack,
  isoCrane,
  isoCritter,
  isoStation,
  isoPipe,
  isoConveyor,
  isoZone,
  isoRover,
  type Status,
} from "@/core";
import { Button, Critter, Dialog, Input, IsoScene, Meter, PanZoom, Sparkline, StatusLamp } from "@/react";
import { Frame, Icon, workers } from "./common";
import "./relay.css";

const orders: {
  title: string;
  id: number;
  status: Status;
  progress?: number;
  detail: string;
  worker: number;
  step: string;
}[] = [
  {
    id: 318,
    title: "Rebuild search index",
    status: "running",
    progress: 0.72,
    worker: 0,
    step: "Build",
    detail: "Rivet is indexing the archive in batches. The next step is a search latency test.",
  },
  {
    id: 317,
    title: "Verify image uploads",
    status: "running",
    progress: 0.46,
    worker: 1,
    step: "Test",
    detail: "Pip is checking file types, thumbnail sizes and interrupted transfers.",
  },
  {
    id: 316,
    title: "Publish release notes",
    status: "blocked",
    worker: 2,
    step: "Review",
    detail:
      "Bolt drafted these notes for the release. “Photo uploads now resume automatically if you lose your connection.”",
  },
  {
    id: 319,
    title: "Cache API responses",
    status: "queued",
    worker: 3,
    step: "Intake",
    detail: "Spool will start when the build station is free.",
  },
];
const Factory = memo(function Factory({ gate, inspect }: { gate: Status; inspect: (id: number) => void }) {
  const floor = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // Normalize SVG outline lengths so small windows and long walls finish together.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const edge of floor.current!.querySelectorAll(".draft :is(polygon,rect,line,polyline,path)")) {
      if (!edge.closest("[stroke-dasharray],[data-critter],[style*='animation']")) edge.setAttribute("pathLength", "1");
    }
  }, []);
  return (
    <div className="drawing" ref={floor}>
      <div className="caption">
        <div className="row">
          <h1>
            Line <span className="num">01</span>
          </h1>
          <StatusLamp label="Running" status="running" />
        </div>
      </div>
      <PanZoom label="Assembly line drawing" className="map">
        <IsoScene
          onSelect={(id) => inspect(Number(id))}
          extent={[12, 10, 0]}
          padding={52}
          unit={42}
          label="West plant, line one. Rivet works at the build hall and Pip runs the scanner. Bolt is at the release gate and Spool is at intake."
          parts={[
            land(isoFloor({ size: [12, 10], thickness: 0.25 }), 0, "draft"),
            land(isoShed({ at: [0.65, 1.6, 0], size: [3.7, 2.5, 1.55], status: "running", code: "B1" }), 2, "draft"),
            land(
              isoTower({
                at: [4.9, 0.65, 0],
                size: [1.45, 1.45, 3.6],
                floors: 5,
                load: 0.8,
                status: "running",
                code: "K",
              }),
              3,
              "draft",
            ),
            isoPipe({
              points: [
                [3.7, 1.6, 0.82],
                [3.7, 0.8, 0.82],
                [4.9, 0.8, 0.82],
              ],
              tone: "signal",
              flow: true,
            }),
            land(isoTank({ at: [7, 0.55, 0], radius: 0.8, height: 2.3, level: 0.72, status: "queued" }), 4, "draft"),
            land(isoTank({ at: [8.85, 0.55, 0], radius: 0.8, height: 1.55, level: 0.35, status: "idle" }), 5, "draft"),
            isoPipe({
              points: [
                [6.35, 1.5, 1],
                [7, 1.5, 1],
              ],
              tone: "info",
            }),
            land(isoMast({ at: [10.8, 1.6, 0], height: 2.9, status: "running", traffic: 0.32 }), 6, "draft"),
            isoConveyor({ at: [4.35, 2.85, 0], length: 2.25, period: 6, items: 2, crateFill: "hatch" }),
            land(
              isoStation({ at: [6.6, 2.4, 0], size: [1.9, 1.6, 1.6], variant: "press", status: "running", code: "P2" }),
              5,
              "draft",
            ),
            isoConveyor({
              points: [
                [8.5, 3.2, 0],
                [10.35, 3.2, 0],
                [10.35, 6.9, 0],
                [9, 6.9, 0],
              ],
              items: 4,
              period: 16,
              crateFill: "hatch",
            }),
            land(
              isoStation({
                at: [7, 6, 0],
                size: [2, 1.8, 1.45],
                variant: "scanner",
                status: "running",
                reverse: true,
                code: "T3",
              }),
              7,
              "draft",
            ),
            isoConveyor({ at: [4.65, 6.55, 0], length: 2.35, reverse: true, tone: "neutral", period: 6, items: 2 }),
            land(
              isoStation({
                at: [2.85, 6, 0],
                size: [1.8, 1.8, 1.3],
                variant: "gate",
                status: gate,
                reverse: true,
                code: "R4",
              }),
              8,
              "draft",
            ),
            land(
              isoRack({ at: [0.5, 5, 0], axis: "y", bays: 5, count: 11, levels: 3, tone: "info", status: "queued" }),
              1,
              "draft",
            ),
            isoZone({ at: [0.4, 7.95, 0], size: [2.5, 1.7], fill: "dots", tone: "info" }),
            land(isoStack({ at: [0.62, 8.25, 0], count: 7 }), 2, "draft"),
            land(isoStack({ at: [1.7, 8.25, 0], count: 4 }), 3, "draft"),
            isoCrane({
              at: [4.95, 4.15, 0],
              span: 4.6,
              width: 1.48,
              height: 2.55,
              status: "running",
              carrying: "signal",
              period: 6,
            }),
            isoRover({
              route: [
                [2, 4.9, 0],
                [9.55, 4.9, 0],
                [9.55, 9.28, 0],
                [2, 9.28, 0],
              ],
              status: "running",
              carrying: "signal",
              period: 20,
            }),
            isoZone({ at: [10.2, 7.9, 0], size: [1.5, 1.6], fill: "hatch", tone: "signal" }),
            land(isoStack({ at: [10.5, 8.2, 0], count: 5, tone: "signal" }), 9, "draft"),
            land(
              isoCritter({
                ...workers[0],
                select: String(orders[0].id),
                status: "running",
                at: [2.65, 4.18, 0],
                size: 1.53,
                pose: "build",
              }),
              10,
              "draft",
            ),
            land(
              isoCritter({
                ...workers[1],
                select: String(orders[1].id),
                status: "running",
                at: [8.7, 8.0, 0],
                size: 1.55,
                pose: "scan",
              }),
              11,
              "draft",
            ),
            land(
              isoCritter({ ...workers[2], select: String(orders[2].id), status: gate, at: [4.1, 8.2, 0], size: 1.45 }),
              8,
              "draft",
            ),
            land(
              isoCritter({
                ...workers[3],
                select: String(orders[3].id),
                status: "queued",
                at: [1.21, 6.1, 0],
                size: 1.5,
              }),
              9,
              "draft",
            ),
          ]}
        />
      </PanZoom>
      <div className="pace">
        <Sparkline
          label="Orders shipped each hour today"
          height={38}
          tone="neutral"
          data={[0, 1, 1, 0, 1, 2, 1, 3, 2, 2, 3, 1, 3, gate === "done" ? 5 : 4]}
        />
        <span>
          <b className="num">{gate === "done" ? 25 : 24}</b> shipped today
        </span>
      </div>
    </div>
  );
});
function Relay() {
  const [jobs, setJobs] = useState(orders),
    [current, setCurrent] = useState<number>(),
    [creating, setCreating] = useState(false);
  const [updates, setUpdates] = useState(
    [
      "Pip started upload checks",
      "Rivet finished batch 18 of 25",
      "Bolt requested a review",
      "Spool queued order #319",
    ].map((text, i) => ({ text, time: "14:" + (38 - i * 3) })),
  );
  const job = jobs.find((x) => x.id === current);
  function post(text: string) {
    setUpdates(
      [{ text, time: "Now" }, ...updates.map((u) => (u.time === "Now" ? { ...u, time: "14:39" } : u))].slice(0, 4),
    );
  }
  return (
    <Frame>
      <div className="console">
        <Factory inspect={setCurrent} gate={jobs.find((o) => o.id === 316)!.status} />
        <aside>
          <div className="orders">
            <div className="rail-title">
              <h2>Work orders</h2>
              <Button variant="primary" size="sm" onClick={() => setCreating(true)}>
                <Icon name="plus" />
                New order
              </Button>
            </div>
            {jobs.map((o) => (
              <button key={o.id} data-order={o.id} className="job" onClick={() => setCurrent(o.id)}>
                <Critter {...workers[o.worker]} status={o.status} size="lg" />
                <span className="job-info">
                  <span className="order-meta">
                    <span className="num">#{o.id}</span>
                    <span className="label">{o.step}</span>
                    <StatusLamp status={o.status} size="sm" />
                  </span>
                  <strong>{o.title}</strong>
                  <span className="sub">
                    <span>{workers[o.worker].name}</span>
                    {o.progress && (
                      <>
                        <span className="track">
                          <span className="tx-hatch" style={{ width: o.progress * 100 + "%" }} />
                        </span>
                        <span className="num">{Math.round(o.progress * 100)}%</span>
                      </>
                    )}
                  </span>
                </span>
                <Icon name="next" size={16} />
              </button>
            ))}
          </div>
          <div className="activity">
            <h2>
              <Icon name="wave" size={21} />
              Activity
            </h2>
            {updates.map((u, i) => (
              <div key={i}>
                <span className="num">{u.time}</span>
                {u.text}
              </div>
            ))}
          </div>
        </aside>
      </div>
      <Dialog open={creating} onClose={() => setCreating(false)} title="New work order">
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const title = String(new FormData(e.currentTarget).get("title")).trim();
            if (title) {
              const id = 316 + jobs.length;
              setJobs([{ ...orders[3], id, title }, ...jobs]);
              post("Spool queued order #" + id);
              setCreating(false);
              e.currentTarget.reset();
            }
          }}
        >
          <label>
            <span className="label">Task</span>
            <Input required name="title" maxLength={56} pattern=".*\S.*" placeholder="Describe a change" />
          </label>
          <Button type="submit" variant="primary">
            Queue order
          </Button>
        </form>
      </Dialog>
      <Dialog open={!!job} onClose={() => setCurrent(undefined)} title={"Order #" + (current ?? "")}>
        {job && (
          <div className="stack">
            <div className="row">
              <Critter {...workers[job.worker]} status={job.status} size="lg" />
              <strong>{job.title}</strong>
            </div>
            <p>{job.detail}</p>
            {job.progress ? <Meter active label={job.step} value={job.progress} /> : <StatusLamp status={job.status} />}
            {job.status === "blocked" && (
              <Button
                variant="primary"
                onClick={() => {
                  setJobs(
                    jobs.map((o) =>
                      o.id === job.id
                        ? { ...o, step: "Ship", status: "done", detail: "Bolt published the approved release summary." }
                        : o,
                    ),
                  );
                  post("Bolt published the release notes");
                  setCurrent(undefined);
                }}
              >
                Approve notes
              </Button>
            )}
          </div>
        )}
      </Dialog>
    </Frame>
  );
}
createRoot(document.getElementById("root")!).render(<Relay />);
