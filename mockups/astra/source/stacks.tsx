import { land } from "./motion";
import { memo, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  createToaster,
  h,
  isoBox,
  isoConveyor,
  isoCritter,
  isoFloor,
  isoLabel,
  isoRover,
  isoShed,
  isoStack,
  isoStation,
  isoZone,
  selectTarget,
  type IsoPart,
  type Status,
} from "@/core";
import { Button, Critter, IsoScene, PanZoom, StatusLamp, Toaster } from "@/react";
import { Frame, Icon, workers } from "./common";
import { Shot } from "./shot";
import { PHASE, STACKS, START, type Phase, type Pr } from "./stacks-data";
import "./stacks.css";

const toaster = createToaster({ max: 2 });
const JUDGES = [
  { ...workers[1], role: "Used the app" },
  { ...workers[4], role: "Compared screenshots" },
  { ...workers[5], role: "Read the code" },
];
const label = (p: Pr) => (p.phase === "review" ? "With " + p.reviewer : PHASE[p.phase].label);

/** One PR as one crate. The pile is the stack: what it depends on is what it stands on. */
function crate(p: Pr, at: [number, number, number], index: number): IsoPart {
  const { tone, status } = PHASE[p.phase];
  const box = isoBox({
    key: "pr" + p.id,
    at,
    size: [1.9, 1.5, 0.74],
    tone,
    top: status === "running" ? "hatch" : status === "queued" ? "dots" : "solid",
    left: "tint",
    right: status === "running" ? "hatch" : "solid",
    decals: {
      left: h(
        "text",
        {
          x: 11,
          y: 21,
          fill: "var(--color-ink)",
          "font-size": 15,
          "font-weight": 600,
          "font-family": "var(--font-mono)",
        },
        "#" + p.id,
      ),
    },
  });
  const part: IsoPart = {
    ...box,
    render: (ctx) => h("g", selectTarget(String(p.id), "crate " + p.phase), box.render(ctx)),
  };
  return land(part, index, "parcel");
}

const Floor = memo(function Floor({ prs, inspect }: { prs: Pr[]; inspect: (id: number) => void }) {
  const waiting = prs.some((p) => PHASE[p.phase].status === "blocked");
  const updating = prs.some((p) => p.phase === "updating");
  const gate: Status = waiting ? "blocked" : "running";
  const pile = (stack: string, x: number, y: number) =>
    prs.filter((p) => p.stack === stack).map((p, i) => crate(p, [x, y, 0.12 + i * 0.74], 5 + i * 2));
  return (
    <PanZoom label="Pull request line drawing" className="map">
      <IsoScene
        onSelect={(id) => inspect(Number(id))}
        extent={[12, 10, 0]}
        padding={40}
        unit={42}
        label="Pull requests move from the build hall through verification to a ready check. Two stacks wait in the review yard, and a return belt takes feedback back to the build hall."
        parts={[
          land(isoFloor({ size: [12, 10], thickness: 0.25 }), 0, "draft"),
          land(isoShed({ at: [0.6, 0.7, 0], size: [3.4, 2.4, 1.55], status: "running", code: "B1" }), 1, "draft"),
          isoConveyor({ at: [4, 1.55, 0], length: 1.9, period: 6, items: 2, crateFill: "hatch" }),
          land(
            isoStation({ at: [5.9, 0.7, 0], size: [3.2, 2.4, 2.7], variant: "scanner", status: "running", code: "V2" }),
            3,
            "draft",
          ),
          isoConveyor({
            points: [
              [9.1, 1.9, 0],
              [11.1, 1.9, 0],
              [11.1, 6.3, 0],
              [9.9, 6.3, 0],
            ],
            items: 4,
            period: 16,
            crateFill: "hatch",
          }),
          land(
            isoStation({
              at: [8, 5.4, 0],
              size: [1.9, 1.8, 1.3],
              variant: "gate",
              status: gate,
              reverse: true,
              code: "R3",
            }),
            5,
            "draft",
          ),
          isoConveyor({ at: [6.3, 5.9, 0], length: 1.7, reverse: true, tone: "neutral", period: 6, items: 1 }),
          isoZone({ at: [1.1, 4.7, 0], size: [5.1, 4.5], fill: "dots", tone: "info" }),
          ...pile("uploads", 1.5, 6.7),
          ...pile("search", 4, 5.2),
          // Feedback rides back to the hall. It moves only while a review is being answered.
          isoConveyor({
            points: [
              [0.55, 7, 0],
              [0.55, 3.2, 0],
            ],
            items: updating ? 3 : 0,
            period: 5,
            status: updating ? "running" : "idle",
            tone: "signal",
          }),
          isoZone({ at: [9.5, 7.8, 0], size: [2, 1.7], fill: "hatch", tone: "ok" }),
          land(isoStack({ at: [9.8, 8.1, 0], count: 7, tone: "ok" }), 8, "draft"),
          isoRover({
            route: [
              [6.7, 8.8, 0],
              [9, 8.8, 0],
              [9, 9.55, 0],
              [6.7, 9.55, 0],
            ],
            status: "running",
            carrying: "ok",
            period: 14,
          }),
          land(
            isoCritter({ ...workers[0], status: "running", at: [4.7, 2.6, 0], size: 1.55, pose: "build" }),
            7,
            "draft",
          ),
          ...JUDGES.map((j, i) =>
            land(
              isoCritter({
                ...j,
                status: "running",
                at: [6.5 + i * 1.3, 3.75, 0],
                size: 1.6,
                pose: ["test", "review", "read"][i],
              }),
              8 + i,
              "draft",
            ),
          ),
          land(isoCritter({ ...workers[2], status: gate, at: [8, 7.5, 0], size: 1.6 }), 10, "draft"),
          isoLabel({ at: [2.3, 1.9, 1.9], title: "Build", rise: 26 }),
          isoLabel({ at: [7.5, 1.9, 2.7], title: "Verify", rise: 26 }),
          isoLabel({ at: [7.5, 7.9, 0], title: "Ready check", rise: 26, side: "left" }),
          isoLabel({ at: [10.5, 8.8, 0.9], title: "Merged", rise: 24 }),
        ]}
      />
    </PanZoom>
  );
});

function Proof({
  pr,
  all,
  updated,
  act,
  close,
}: {
  pr: Pr;
  all: Pr[];
  updated: boolean;
  act: (choice?: string) => void;
  close: () => void;
}) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus({ preventScroll: true }), [pr.id]);
  const stack = all.filter((p) => p.stack && p.stack === pr.stack);
  const proven = pr.phase === "ready" || pr.phase === "review";
  const passed = proven ? pr.steps.length : pr.phase === "verifying" ? 2 : 0;
  const question = pr.phase === "question";
  const name = STACKS.find((s) => s.id === pr.stack)?.title;
  return (
    <section className="proof" aria-labelledby="proof-title" onKeyDown={(e) => e.key === "Escape" && close()}>
      <button className="back" onClick={close}>
        <Icon name="next" size={15} />
        Floor
      </button>
      <header>
        <div>
          <p className="where">
            <span className="num">#{pr.id}</span>
            {name && (
              <span>
                {name}, {stack.indexOf(pr) + 1} of {stack.length}
              </span>
            )}
            <StatusLamp size="sm" status={PHASE[pr.phase].status} label={label(pr)} />
          </p>
          <h1 id="proof-title" ref={head} tabIndex={-1}>
            {question ? "How long should deleted photos stay?" : pr.title}
          </h1>
          <p className="summary">{pr.summary}</p>
        </div>
        {pr.phase === "ready" && (
          <Button variant="primary" onClick={() => act()}>
            Mark ready for review
          </Button>
        )}
      </header>
      {updated && pr.stack === "uploads" && (
        <div className="feedback">
          <strong>Mina on #412</strong>
          <p>“Can we also keep the progress if someone closes the tab?”</p>
          <p>
            {pr.id === 412 ? "Progress is now saved in the browser." : "Updated on top of the new #412."}{" "}
            {proven ? "All checks ran again and passed." : "Checks are running again."}
          </p>
        </div>
      )}
      {pr.shot && (
        <div className="shots">
          {[false, true].map((after) => (
            <figure key={String(after)}>
              {after && !proven && !question ? (
                <div className="pending">
                  <span className="tx-hatch" />
                  <p>{pr.phase === "updating" ? "Waiting for the update" : "Taking a new screenshot"}</p>
                </div>
              ) : (
                <Shot kind={pr.shot!} after={after} mark={pr.id === 410} />
              )}
              <figcaption>
                <b>{question ? (after ? "Option B" : "Option A") : after ? "After" : "Before"}</b>
                {after ? pr.after : pr.before}
              </figcaption>
              {question && (
                <Button variant={after ? "secondary" : "primary"} onClick={() => act(after ? pr.after : pr.before)}>
                  {after ? "Keep until emptied" : "Delete after 30 days"}
                </Button>
              )}
            </figure>
          ))}
        </div>
      )}
      {question ? (
        <div className="verdict">
          <Critter {...workers[3]} size="lg" status="blocked" />
          <div>
            <strong>Spool would pick A</strong>
            <p>
              It keeps storage from growing without limit, and 30 days leaves time to undo a mistake. Nothing else is
              waiting on this PR.
            </p>
          </div>
        </div>
      ) : (
        <div className="evidence">
          <div>
            <h2>What it tried</h2>
            <ol>
              {pr.steps.map((s, i) => {
                const status: Status =
                  i < passed ? "done" : i === passed && pr.phase === "verifying" ? "running" : "queued";
                return (
                  <li key={s}>
                    <StatusLamp hideLabel size="sm" status={status} />
                    {s}
                  </li>
                );
              })}
            </ol>
          </div>
          <div>
            <h2>What the judges say</h2>
            {JUDGES.map((j, i) => (
              <div className="judge" key={j.name}>
                <Critter name={j.name} traits={j.traits} size="md" status={proven ? "done" : "queued"} />
                <div>
                  <strong>{j.role}</strong>
                  <p>{proven ? pr.judges[i] : "Waiting for the run to finish."}</p>
                </div>
              </div>
            ))}
          </div>
          <div>
            <h2>Ready check</h2>
            <div className="judge">
              <Critter {...workers[2]} size="md" status={proven ? "done" : "queued"} />
              <div>
                <strong>{proven ? "Bolt says it’s ready" : "Bolt hasn’t checked it yet"}</strong>
                <p>{proven ? pr.ready : "This stays a draft until the proof is complete."}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Row({ pr, current, open }: { pr: Pr; current: boolean; open: () => void }) {
  return (
    <button className="pr" data-pr={pr.id} data-phase={pr.phase} aria-current={current || undefined} onClick={open}>
      <StatusLamp hideLabel size="sm" status={PHASE[pr.phase].status} label={label(pr)} />
      <span className="num">#{pr.id}</span>
      <span className="name">{pr.title}</span>
      <span className="state" aria-hidden>
        {label(pr)}
      </span>
    </button>
  );
}

function App() {
  const [prs, setPrs] = useState(START);
  const [current, setCurrent] = useState<number>();
  const [demo, setDemo] = useState<"idle" | "playing" | "done">("idle");
  const [note, setNote] = useState("");
  const timers = useRef<number[]>([]);
  const opener = useRef<HTMLElement | null>(null);
  const set = (id: number, phase: Phase) => setPrs((all) => all.map((p) => (p.id === id ? { ...p, phase } : p)));
  const needs = prs
    .filter((p) => PHASE[p.phase].status === "blocked")
    .sort((a, b) => Number(b.phase === "ready") - Number(a.phase === "ready"));
  const pr = prs.find((p) => p.id === current);
  useEffect(() => {
    document.title = (needs.length ? "(" + needs.length + ") " : "") + "Kitbash · Relay for PRs";
  }, [needs.length]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  function open(id: number) {
    if (!current) opener.current = document.activeElement as HTMLElement;
    setCurrent(id);
  }
  function close() {
    setCurrent(undefined);
    requestAnimationFrame(() =>
      (opener.current?.isConnected ? opener.current : document.querySelector<HTMLElement>(".rail button"))?.focus({
        preventScroll: true,
      }),
    );
  }
  function play() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (demo === "done") {
      setPrs(START);
      setDemo("idle");
      setNote("");
      toaster.get().forEach((t) => toaster.dismiss(t.id));
      return;
    }
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    setDemo("playing");
    setCurrent(undefined);
    setNote("Mina left feedback on #412");
    // The base and everything standing on it start right away, bottom to top.
    [412, 413, 414, 415].forEach((id, i) => at(500 + i * 220, () => set(id, "updating")));
    at(1500, () => setNote("Updating #412 and the three PRs above it"));
    [412, 413, 414].forEach((id, i) => at(4200 + i * 500, () => set(id, "verifying")));
    at(4400, () => setNote("Checking all of them again"));
    at(5400, () => set(415, "building"));
    at(7600, () => set(412, "review"));
    at(8100, () => set(413, "review"));
    at(9000, () => {
      set(414, "ready");
      setNote("Stack updated. #414 is ready for you");
      setDemo("done");
      toaster.push({
        title: "#414 is ready for you",
        detail: "5 steps passed and all 3 judges agree.",
        status: "blocked",
        duration: 8,
      });
    });
  }
  function act(choice?: string) {
    if (!pr) return;
    set(pr.id, choice ? "building" : "review");
    toaster.push(
      choice
        ? { title: "#" + pr.id + " is moving again", detail: choice + ".", status: "running" }
        : {
            title: "#" + pr.id + " sent to " + (pr.reviewer ?? "Mina"),
            detail: "It’s no longer a draft.",
            status: "done",
          },
    );
    close();
  }
  const [first, ...rest] = needs;
  const singles = prs.filter((p) => !p.stack && !needs.includes(p));
  const updated = (demo !== "idle" && prs.find((p) => p.id === 412)!.phase !== "review") || demo === "done";
  return (
    <Frame>
      <div className={"console" + (pr ? " reading" : "")}>
        <div className="drawing">
          <div className="stage" inert={!!pr}>
            <div className="caption">
              <h1>{prs.length} open PRs</h1>
              <p role="status">{note || "7 merged today"}</p>
            </div>
            <Floor prs={prs} inspect={open} />
            <Button className="demo" disabled={demo === "playing"} onClick={play}>
              {demo !== "done" && <Icon name="play" size={14} />}
              {demo === "playing" ? "Updating the stack" : demo === "done" ? "Reset demo" : "Play review feedback"}
            </Button>
          </div>
          {pr && <Proof pr={pr} all={prs} updated={updated} act={act} close={close} />}
        </div>
        <aside className="rail" aria-label="Pull requests">
          <section className="needs">
            <h2>
              Needs you <span className="num">{needs.length}</span>
            </h2>
            {first ? (
              <div className="first" key={first.id}>
                <Critter {...workers[first.phase === "question" ? 3 : 2]} size="lg" status="blocked" />
                <div>
                  <strong>{first.title}</strong>
                  <span className="num">#{first.id}</span>
                  <p>
                    {first.phase === "ready"
                      ? first.steps.length + " steps passed, 3 of 3 judges agree"
                      : "A design question is holding this up"}
                  </p>
                </div>
                <Button variant={pr ? "secondary" : "primary"} onClick={() => open(first.id)}>
                  {first.phase === "ready" ? "See the proof" : "Answer"}
                </Button>
              </div>
            ) : (
              <p className="clear">Nothing right now. You’ll get a ping when the next PR is ready.</p>
            )}
            {rest.map((p) => (
              <Row key={p.id} pr={p} current={p.id === current} open={() => open(p.id)} />
            ))}
          </section>
          {STACKS.map((s) => (
            <section className="stack-list" key={s.id}>
              <h3>{s.title}</h3>
              {prs
                .filter((p) => p.stack === s.id)
                .reverse()
                .map((p) => (
                  <Row key={p.id} pr={p} current={p.id === current} open={() => open(p.id)} />
                ))}
            </section>
          ))}
          {singles.length > 0 && (
            <section className="singles">
              <h3>On their own</h3>
              {singles.map((p) => (
                <Row key={p.id} pr={p} current={p.id === current} open={() => open(p.id)} />
              ))}
            </section>
          )}
        </aside>
      </div>
      <Toaster toaster={toaster} />
    </Frame>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
