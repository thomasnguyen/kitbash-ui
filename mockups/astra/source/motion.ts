import { h, type IsoPart } from "@/core";

// Keep movement inside a part's own coordinate system. Travel and depth sorting
// still belong to Kitbash. Never wrap a moving crate in another moving group.
export function land(part: IsoPart, index: number, arrival = "assemble"): IsoPart {
  return {
    ...part,
    apart: part.apart?.map((p) => land(p, index, arrival)),
    render: (ctx) => h("g", { class: arrival, style: { "--i": String(index) } }, part.render(ctx)),
  };
}
