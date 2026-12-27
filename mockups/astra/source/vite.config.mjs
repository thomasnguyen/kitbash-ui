import { defineConfig } from "vite";
import tailwind from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = import.meta.dirname;
export default defineConfig(({ mode }) => {
  const relay = mode !== "folio";
  const fonts = relay
    ? ["fonts/space-grotesk.txt", "fonts/geist-mono.txt"]
    : [
        "fonts/fraunces.txt",
        ...["sans", "mono"].map((name) => "../../../node_modules/@fontsource/ibm-plex-" + name + "/LICENSE"),
      ];
  const licenses = ["../../../LICENSE", ...fonts].map((file) => readFileSync(resolve(root, file), "utf8")).join("\n");
  return {
    root,
    publicDir: false,
    plugins: [
      react(),
      tailwind(),
      viteSingleFile(),
      {
        name: "notices",
        transformIndexHtml: {
          order: "post",
          handler: (html) =>
            html.replace("</body>", '<script type="text/plain" id="licenses">' + licenses + "</script></body>"),
        },
      },
    ],
    resolve: { alias: { "@": resolve(root, "../../../src") } },
    build: {
      outDir: resolve(root, ".."),
      emptyOutDir: false,
      rollupOptions: {
        input: resolve(
          root,
          { relay: "1-relay.html", folio: "2-folio.html", stacks: "3-relay-stacks.html" }[mode] ?? "1-relay.html",
        ),
      },
    },
  };
});
