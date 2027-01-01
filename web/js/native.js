// The parts that differ between the web page and the phone app. In the page this falls back to what the browser has.
const Native = (() => {
  const app = Boolean(window.Capacitor?.isNativePlatform?.());
  const plugin = (name) => (app ? window.capacitorExports.registerPlugin(name) : null);
  const App = plugin("App"), Haptics = plugin("Haptics"), Share = plugin("Share"), Splash = plugin("SplashScreen");
  const quiet = (promise) => promise?.catch?.(() => {});

  return {
    app,
    canBuzz: app || "vibrate" in navigator,
    buzz(strong) {
      if (app) quiet(strong ? Haptics.notification({ type: "SUCCESS" }) : Haptics.impact({ style: "LIGHT" }));
      else try { navigator.vibrate?.(strong ? [60, 60, 120] : 30); } catch { /* not allowed here */ }
    },
    // Answers "shared", "copied" or "no".
    async share(text) {
      try {
        if (app) { await Share.share({ text }); return "shared"; }
        if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ text }); return "shared"; }
      } catch (error) { if (error?.name === "AbortError" || /cancel/i.test(error?.message)) return "no"; }
      try { await navigator.clipboard.writeText(text); return "copied"; } catch { return "no"; }
    },
    start({ back, pause, resume }) {
      document.addEventListener("visibilitychange", () => (document.hidden ? pause() : resume()));
      if (app) {
        App.addListener("backButton", () => { if (!back()) quiet(App.exitApp()); });
        quiet(Splash.hide());
      } else if (location.protocol === "https:" && window.top === window && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
    },
  };
})();
