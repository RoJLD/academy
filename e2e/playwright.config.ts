import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  use: { baseURL: "http://localhost:4173" },
  webServer: {
    // Construit (tests unitaires et validation des paquets compris) puis sert le bundle sous /academy/.
    command: "npm --prefix .. run build && npm --prefix .. run preview",
    url: "http://localhost:4173/academy/",
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
