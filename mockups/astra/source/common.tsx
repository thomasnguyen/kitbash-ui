import { useState, useEffect, useLayoutEffect, type ReactNode } from "react";
import { playEntrance } from "./motion";
import {
  Button,
  Critter,
  Dialog,
  Input,
  DataTable,
  Panel,
  TrendChart,
  Switch,
  Select,
  Badge,
  StatusLamp,
} from "@/react";
import { render } from "@/react/view";
import { chatMessage, STATUSES, type Status, type TableRow, type TableSort, sortRows, nextSort } from "@/core";

const paths = {
  floor: "M2 8 12 3l10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
  sheet: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  arrow: "M3 12h17m-6-6 6 6-6 6",
  next: "m9 6 6 6-6 6",
  plus: "M4 12h16M12 4v16",
  pause: "M8 5v14M16 5v14",
  play: "m6 4 13 8-13 8z",
  wave: "M2 12h5l3-9 4 18 3-9h5",
  up: "M12 21V3m-7 7 7-7 7 7",
};
export function Icon({ name, size = 17 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Frame({ folio, children }: { folio?: boolean; children: ReactNode }) {
  useLayoutEffect(playEntrance, []);
  const [paused, setPaused] = useState(false);
  const [sheet, setSheet] = useState(location.hash === "#kit");
  useEffect(() => {
    const watch = () =>
      setSheet(document.querySelector("#kit")!.getBoundingClientRect().top < window.innerHeight * 0.4);
    window.addEventListener("scroll", watch);
    watch();
    if (location.hash === "#kit") document.querySelector("#kit")?.scrollIntoView();
    return () => window.removeEventListener("scroll", watch);
  }, []);
  return (
    <div className={paused ? "paused" : ""}>
      <header className="mast">
        <div className="mast-inner">
          <a href="#screen" className="brand">
            {folio ? (
              <svg viewBox="0 0 32 32" width="32" aria-hidden stroke="currentColor" fill="none" strokeWidth="1.6">
                <path d="m16 1 14 8v15l-14 7-14-7V9Z M2 9l14 8 14-8M16 17v14M9 5l14 8v7" />
              </svg>
            ) : (
              <svg viewBox="0 0 36 34" width="35" fill="currentColor" aria-hidden>
                <path d="M2 7 12 2v27L2 34zM15 10 34 0v10L15 20zM15 23l10-5 10 10-10 5z" />
              </svg>
            )}
            Kitbash
          </a>
          <span className="edition label">{folio ? "Folio" : "Relay"}</span>
          <nav aria-label="Page sections">
            <a aria-current={!sheet ? "location" : undefined} href="#screen">
              {!folio && <Icon name="floor" />}
              {folio ? "Shift report" : "Factory floor"}
            </a>
            <a aria-current={sheet ? "location" : undefined} href="#kit">
              {!folio && <Icon name="sheet" />}Kit sheet
            </a>
          </nav>
          <Button
            variant="ghost"
            className="motion"
            onClick={() => setPaused(!paused)}
            aria-label={paused ? "Resume motion" : "Pause motion"}
          >
            <Icon name={paused ? "play" : "pause"} />
            <span>{paused ? "Resume motion" : "Pause motion"}</span>
          </Button>
        </div>
      </header>
      <main>
        <section id="screen">{children}</section>
        <Kit folio={folio} />
      </main>
    </div>
  );
}

export const workers = [
  { name: "Rivet", traits: { plan: "bot", tint: "critter-2" } },
  { name: "Pip", traits: { plan: "sprout", tint: "critter-3" } },
  { name: "Bolt", traits: { plan: "beast", tint: "critter-1" } },
  { name: "Spool", traits: { plan: "crawler", tint: "critter-4" } },
  { name: "Tack", traits: { plan: "pod", tint: "critter-5" } },
  { name: "Zip", traits: { plan: "cart", tint: "critter-6" } },
];
export function Message({ text }: { text: string }) {
  return render(
    chatMessage({ message: { id: "m1", kind: "message", from: "agent", parts: [{ type: "text", text }] } }),
  );
}

const albums: TableRow[] = [
  {
    id: "1",
    cells: {
      album: "Lake trail",
      files: { text: "128", sortValue: 128 },
      state: { text: "Copying", status: "running" },
    },
  },
  {
    id: "2",
    cells: { album: "Tide pools", files: { text: "56", sortValue: 56 }, state: { text: "Waiting", status: "queued" } },
  },
  {
    id: "3",
    cells: { album: "Ice fields", files: { text: "84", sortValue: 84 }, state: { text: "Saved", status: "done" } },
  },
  {
    id: "4",
    cells: { album: "Dunes", files: { text: "216", sortValue: 216 }, state: { text: "Saved", status: "done" } },
  },
];
const history = [18, 21, 23, 22, 28, 32, 35, 34, 39, 38, 40, 44, 46, 49];
function Kit({ folio }: { folio?: boolean }) {
  const [album, setAlbum] = useState("Winter walks"),
    [schedule, setSchedule] = useState("Weekly"),
    [sync, setSync] = useState(true);
  const [open, setOpen] = useState(false),
    [rows, setRows] = useState(albums),
    [sort, setSort] = useState<TableSort>();
  const [notice, setNotice] = useState("");
  function save() {
    const status: Status = "queued";
    setRows([
      {
        id: String(rows.length + 1),
        cells: { album: album.trim(), files: { text: "0", sortValue: 0 }, state: { text: "Waiting", status } },
      },
      ...rows,
    ]);
    setOpen(false);
    setNotice("Added " + album.trim() + " to backups.");
    setAlbum("");
  }
  return (
    <section id="kit" className="sheet">
      <div className="sheet-title">
        <div>
          <h2>Photo backups</h2>
        </div>
        <a className="return" href="#screen">
          Back to {folio ? "report" : "floor"} <Icon name="up" />
        </a>
      </div>
      <div className="samples">
        <Panel className="sample" title="New backup" actions={<Badge>Local</Badge>}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (album.trim()) setOpen(true);
            }}
            className="stack"
          >
            <label>
              <span className="label">Album name</span>
              <Input
                value={album}
                required
                pattern=".*\S.*"
                maxLength={32}
                onChange={(e) => {
                  setAlbum(e.target.value);
                  setNotice("");
                }}
              />
            </label>
            <label>
              <span className="label">Frequency</span>
              <Select value={schedule} onChange={(e) => setSchedule(e.target.value)}>
                <option>Daily</option>
                <option>Weekly</option>
                <option>Monthly</option>
              </Select>
            </label>
            <Switch checked={sync} onChange={setSync}>
              Include edits
            </Switch>
            <div className="row">
              <Button type="submit" variant="primary">
                Add backup <Icon name="plus" />
              </Button>
              <Button
                onClick={() => {
                  setAlbum("Winter walks");
                  setSchedule("Weekly");
                  setSync(true);
                  setNotice("");
                }}
              >
                Reset
              </Button>
            </div>
            <p role="status">{notice}</p>
          </form>
        </Panel>
        <Panel
          className="sample"
          title="Albums"
          actions={
            <Badge tone="info" variant="outline">
              Syncing
            </Badge>
          }
          flush
        >
          <DataTable
            label="Photo albums"
            columns={[
              { id: "album", label: "Album", sortable: true },
              { id: "files", label: "Files", numeric: true, sortable: true },
              { id: "state", label: "Backup" },
            ]}
            rows={sort ? sortRows(rows, sort) : rows}
            sort={sort}
            onSort={(col) => setSort(nextSort(sort ?? { column: "", direction: "asc" }, col))}
          />
        </Panel>
        <Panel
          className="sample"
          title="Storage"
          actions={
            <Badge tone="ok" variant="solid">
              On plan
            </Badge>
          }
        >
          <p className="big num">
            49 <small>GB / 100 GB</small>
          </p>
          <TrendChart
            series={[{ id: "size", label: "Storage", data: history }]}
            height={180}
            xLabels={history.map((_, i) => "Jan " + (i + 1))}
            format={(n) => n + " GB"}
            label="Photo storage over two weeks in gigabytes"
          />
        </Panel>
        <Panel className="sample assistant" title="Library assistant">
          <div className="row">
            <Critter {...workers[1]} size="lg" status="done" />
            <strong>Pip</strong>
            <span className="num text-ink-3">09:42</span>
          </div>
          <Message text="I found **12 duplicate photos** in Lake trail. I’ll keep the highest resolution copy of each in this backup. Your originals stay in the album." />
        </Panel>
        <Panel className="sample cast" title="Critters & status lamps">
          <div className="characters">
            {STATUSES.map((status, i) => (
              <div key={status}>
                <Critter {...workers[i]} label={workers[i].name} size="xl" status={status} />
                <StatusLamp status={status} />
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Add backup?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={save}>
              Confirm
            </Button>
          </>
        }
      >
        <p>
          Back up <strong>{album}</strong> {schedule.toLowerCase()}, {sync ? "including" : "excluding"} edits.
        </p>
        <p className="text-ink-2 mt-3">This preview only updates the album list.</p>
      </Dialog>
    </section>
  );
}
