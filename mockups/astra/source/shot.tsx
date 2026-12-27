import type { ShotKind } from "./stacks-data";
/** A drawn stand-in for the screenshot an agent takes of the web app it is changing. */
const ALBUMS = { lake: ["Lake trail", "12 Oct"], ice: ["Ice fields", "3 Nov"], dune: ["Dunes", "28 Aug"] } as const;
function Photo({ kind }: { kind: keyof typeof ALBUMS }) {
  return (
    <svg className={"photo " + kind} viewBox="0 0 90 54" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="90" height="54" className="sky" />
      <circle cx={kind === "ice" ? 22 : 66} cy="15" r="6" className="sun" />
      <path
        d={kind === "dune" ? "M0 34Q25 16 48 32T90 26V54H0Z" : "M0 38 20 17l14 14 17-21 39 32V54H0Z"}
        className="far"
      />
      <path d={kind === "dune" ? "M0 44Q34 28 60 44T90 40V54H0Z" : "M0 42h90v12H0Z"} className="near" />
    </svg>
  );
}
function Grid({ order }: { order: (keyof typeof ALBUMS)[] }) {
  return (
    <div className="grid-3">
      {order.map((k) => (
        <div key={k}>
          <Photo kind={k} />
          <b>{ALBUMS[k][0]}</b>
          <small>{ALBUMS[k][1]}</small>
        </div>
      ))}
    </div>
  );
}
export function Shot({ kind, after, mark }: { kind: ShotKind; after?: boolean; mark?: boolean }) {
  const hit = (rest: string) => (
    <span>
      {mark && after ? <mark>Lake</mark> : "Lake"}
      {rest}
    </span>
  );
  return (
    <div className={"shot" + (kind === "dark" && after ? " night" : "")} aria-hidden>
      <div className="shot-bar">
        <b>Fieldbook</b>
        <span className="field">{kind === "search" ? "lake" : kind === "captions" ? "heron" : "Search photos"}</span>
        {kind === "search" && !after && !mark && <span className="go">Search</span>}
      </div>
      <div className="shot-body">
        {(kind === "sort" || kind === "dark" || kind === "search") && (
          <Grid order={kind === "sort" && !after ? ["dune", "ice", "lake"] : ["ice", "lake", "dune"]} />
        )}
        {kind === "search" && (after || mark) && (
          <div className="drop">
            {[
              [" trail", "128"],
              [" house", "32"],
              ["side picnic", "47"],
            ].map(([a, n]) => (
              <div key={a}>
                {hit(a)}
                <small>{n} photos</small>
              </div>
            ))}
          </div>
        )}
        {kind === "captions" &&
          (after ? (
            <div className="grid-3">
              {(["lake", "ice", "dune"] as const).map((k, i) => (
                <div key={k}>
                  <Photo kind={k} />
                  <small>{["Heron at dawn", "Heron, far bank", "Two herons"][i]}</small>
                </div>
              ))}
            </div>
          ) : (
            <p className="none">No photos found</p>
          ))}
        {(kind === "resume" || kind === "progress") && (
          <div className="up">
            <Photo kind="lake" />
            <div>
              <b>Lake trail</b>
              {kind === "progress" && !after ? (
                <small>Uploading…</small>
              ) : (
                <>
                  <span className="bar">
                    <i style={{ width: after ? "64%" : "0%" }} />
                  </span>
                  <small>
                    {kind === "progress"
                      ? "30 of 84 files left"
                      : after
                        ? "Resuming at 64%"
                        : "Upload failed. Starting again."}
                  </small>
                </>
              )}
            </div>
          </div>
        )}
        {kind === "trash" && (
          <div className="up">
            <Photo kind="dune" />
            <div>
              <b>Trash</b>
              <small>
                {after ? "Photos stay here until you empty the trash." : "Photos are deleted after 30 days."}
              </small>
              <span className="go">{after ? "Empty trash" : "Restore all"}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
