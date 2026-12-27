import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  isoShed,
  isoFloor,
  isoStation,
  isoTower,
  isoStack,
  isoConveyor,
  isoCritter,
  isoCrate,
  isoZone,
  isoPipe,
  isoTank,
  type Status,
} from "@/core";
import { IsoScene, StatusLamp, Button, Critter, Dialog } from "@/react";
import { Frame, Icon, workers } from "./common";
import { land } from "./motion";
import "./folio.css";

function Line({ review }: { review: Status }) {
  const shipping = review === "done";
  return (
    <IsoScene
      fit
      label={
        shipping
          ? "Atlas approved. The gate lifts and Zip ships the package."
          : "Atlas is at the release gate. Bolt is waiting for approval. The build hall is processing the next order."
      }
      extent={[9, 7, 0]}
      unit={43}
      padding={9}
      parts={[
        isoFloor({ size: [9, 7], thickness: 0.24, grid: "dots" }),
        land(isoShed({ at: [0.5, 0.7, 0], size: [3.75, 2.45, 1.55], bays: 3, code: "AT", status: "running" }), 0),
        land(isoTower({ at: [4.9, 0.6, 0], size: [1.42, 1.42, 3.2], status: "running", floors: 4, load: 0.75 }), 2),
        land(isoTank({ at: [7, 0.55, 0], radius: 0.74, height: 1.8, status: "idle" }), 3),
        isoPipe({
          points: [
            [6.32, 1.25, 1],
            [7, 1.25, 1],
          ],
          tone: "neutral",
        }),
        isoConveyor({
          points: [
            [4.25, 2.65, 0],
            [7.7, 2.65, 0],
            [7.7, 4.9, 0],
            [6.85, 4.9, 0],
          ],
          items: 4,
          period: 12,
          status: "running",
          crateFill: "hatch",
        }),
        land(
          isoStation({ at: [5.05, 4.1, 0], size: [1.8, 1.6, 1.42], variant: "scanner", reverse: true, status: "done" }),
          5,
        ),
        isoConveyor({
          at: [3.2, 4.55, 0],
          length: 1.85,
          reverse: true,
          items: 1,
          tone: "neutral",
          status: shipping ? "running" : "idle",
        }),
        land(
          isoStation({ at: [1.45, 4.1, 0], size: [1.75, 1.6, 1.2], variant: "gate", reverse: true, status: review }),
          6,
        ),
        isoZone({ at: [0.23, 4.1, 0], size: [1.1, 1.6], fill: "dots", tone: "neutral" }),
        land(isoStack({ at: [0.32, 4.38, 0], count: 5, tone: "neutral" }), 7),
        land(isoCritter({ ...workers[2], at: [2.7, 5.96, 0], size: 1.8, status: review }), 8),
        land(isoCritter({ ...workers[1], at: [5.3, 5.94, 0], size: 1.75, status: "done" }), 9),
        land(isoCritter({ ...workers[0], at: [3.6, 3.31, 0], size: 1.5, status: "done" }), 4),
        isoZone({ at: [7.35, 5.65, 0], size: [1.45, 1.1], fill: "hatch", tone: "signal" }),
        land(isoCrate({ at: [7.46, 5.83, 0], size: 0.55, tone: "signal", fill: "hatch" }), 10, "parcel"),
        land(isoCrate({ at: [8.1, 5.83, 0], size: 0.55, tone: "signal", fill: "hatch" }), 12, "parcel"),
        land(isoCrate({ at: [7.78, 5.83, 0.55], size: 0.55, tone: "signal", fill: "hatch" }), 14, "parcel"),
      ]}
    />
  );
}

function Folio() {
  const [review, setReview] = useState<Status>("blocked");
  const [open, setOpen] = useState(false);
  const shipping = review === "done";
  const stages: { title: string; status: Status; worker: number; summary: string }[] = [
    { title: "Build", status: "done", worker: 0, summary: "4m 12s" },
    { title: "Test", status: "done", worker: 1, summary: "86 tests passed" },
    { title: "Review", status: review, worker: 2, summary: shipping ? "Approved" : "Needs you" },
    { title: "Ship", status: shipping ? "running" : "queued", worker: 5, summary: shipping ? "Deploying" : "Queued" },
  ];
  return (
    <Frame folio>
      <div className="report">
        <div className="spread">
          <div className="brief">
            <h1>Night shift</h1>
            <p className="lead">
              Atlas <span className="num">2.8</span> {shipping ? "is on its way." : "is ready to ship."}
            </p>
            <p className="note">
              {shipping
                ? "Zip is rolling out the new search index. The previous version stays available until the rollout finishes."
                : "Search now finds “café” when you type “cafe”. Pip ran all 86 tests and they passed. Bolt needs your approval to ship the new index."}
            </p>
            <div className="actions" aria-live="polite">
              {shipping ? (
                <StatusLamp status="done" label="Release approved" />
              ) : (
                <Button variant="primary" onClick={() => setOpen(true)}>
                  Review release <Icon name="arrow" size={19} />
                </Button>
              )}
            </div>
          </div>
          <div className="plate">
            <Line review={review} />
          </div>
        </div>
        <section className="route">
          <div className="route-title">
            <h2>Release crew</h2>
            <span className="num">atlas / v2.8.0</span>
          </div>
          <ol>
            {stages.map(({ title, worker, summary, status }) => (
              <li key={title}>
                <Critter {...workers[worker]} size="xl" status={status} />
                <div>
                  <span className="stage">
                    {workers[worker].name} <span>{title}</span>
                  </span>
                  <StatusLamp label={summary} status={status} />
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <Dialog
        title="Release Atlas 2.8?"
        open={open}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Keep on hold
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setReview("done");
                setOpen(false);
              }}
            >
              Approve release
            </Button>
          </>
        }
      >
        <div className="stack">
          <StatusLamp status="done" label="86 of 86 tests passed" />
          <p>
            The new index matches accented words when you type plain letters. Searching for “cafe” now includes “café”.
          </p>
          <p>Zip will switch search traffic to the new index and keep the old one for rollback.</p>
        </div>
      </Dialog>
    </Frame>
  );
}
createRoot(document.getElementById("root")!).render(<Folio />);
