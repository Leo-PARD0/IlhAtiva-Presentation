import { fileURLToPath } from "node:url";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

function presentationLanSyncPlugin() {
  return {
    name: "presentation-lan-sync",
    apply: "serve",
    configureServer(server) {
      server.ws.on("ilhativa:state", (state) => {
        if (!state || typeof state !== "object" || Array.isArray(state)) return;
        server.ws.send("ilhativa:state", state);
      });
    },
  };
}

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  plugins: [tanstackRouter({ target: "react" }), react(), presentationLanSyncPlugin()],
});
