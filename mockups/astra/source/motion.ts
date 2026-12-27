import { h, type IsoPart } from "@/core";

let entered = false;

// Arm only the original scene.
// A refit or a new render can reapply CSS even to parts that already finished.
export function playEntrance() {
  if (entered) return;
  entered = true;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const scene = document.getElementById("screen")!;
  const parts = Array.from(scene.querySelectorAll(".draft, .assemble, .parcel"));
  // Normalize outline lengths, but trigger CSS with a separate marker. Chromium
  // can defer matching a dynamically added SVG pathLength until a later resize.
  for (const edge of scene.querySelectorAll(".draft :is(polygon,rect,line,polyline,path)")) {
    if (edge.closest("[stroke-dasharray],[data-critter],[style*='animation']")) continue;
    edge.setAttribute("pathLength", "1");
    parts.push(edge);
  }
  for (const part of parts) part.setAttribute("data-entrance", "");
  const entrances = scene
    .getAnimations({ subtree: true })
    .filter((a) => a instanceof CSSAnimation && ["trace", "etch", "seat", "drop-load"].includes(a.animationName));
  void Promise.allSettled(entrances.map((a) => a.finished)).then(() => {
    for (const part of parts) part.removeAttribute("data-entrance");
  });
}

// Keep movement inside a part's own coordinate system. Travel and depth sorting
// still belong to Kitbash. Never wrap a moving crate in another moving group.
export function land(part: IsoPart, index: number, arrival = "assemble"): IsoPart {
  return {
    ...part,
    apart: part.apart?.map((p) => land(p, index, arrival)),
    render: (ctx) => h("g", { class: arrival, style: { "--i": String(index) } }, part.render(ctx)),
  };
}
