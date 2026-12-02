import type { CapacitorConfig } from "@capacitor/cli";

// The iPhone/iPad (and later Android) app: the same static cookbook as omascookbook.app/recipes/,
// bundled inside the app so it opens instantly and reads offline. Built by `npm run build:native`.
const config: CapacitorConfig = {
  appId: "app.omascookbook",
  appName: "Oma's Cookbook",
  webDir: "out",
  backgroundColor: "#fffaf2",
  ios: {
    contentInset: "never",
    // Bundled pages live at capacitor://localhost/... and are routed by ios/App/App/CookbookViewController.swift.
    scheme: "capacitor",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 600,
      backgroundColor: "#7a2e5a",
      showSpinner: false,
    },
  },
};

export default config;
