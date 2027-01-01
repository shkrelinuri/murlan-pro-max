// Everything is loaded: open the saved game and the first screen.
loadPlayer();
show(location.hash.slice(1));
Native.start({
  // The back button on Android. Returns false when there is nothing to go back to.
  back() {
    const dialog = document.querySelector("dialog[open]");
    if (dialog) { if (dialog.id !== "end") dialog.close(); else leaveGame(); return true; }
    if (screen === "home") return false;
    if (screen === "game") leaveGame();
    else if (wasGame && ["rules", "options"].includes(screen)) goTo("game");
    else goTo("home");
    return true;
  },
  pause() { clearTimeout(timer); save(); },
  resume() { if (screen === "home") drawHome(); if (screen === "game") run(); },
});
