// Everything that is drawn: suits, icons, faces and the woven pattern on the card backs.
const Art = (() => {
  const svg = (inner, box = 24, cls = "") => `<svg viewBox="0 0 ${box} ${box}" class="${cls}" aria-hidden="true">${inner}</svg>`;

  const SUITS = {
    H: '<path d="M12 21C5 15 2 11.5 2 7.8 2 4.9 4.2 3 6.8 3 9 3 11 4.3 12 6.3 13 4.3 15 3 17.2 3 19.8 3 22 4.9 22 7.8 22 11.5 19 15 12 21Z"/>',
    D: '<path d="M12 1.5 20.5 12 12 22.5 3.5 12Z"/>',
    S: '<path d="M12 2C16 7 21.5 10 21.5 14.2c0 2.7-2 4.6-4.5 4.6-1.6 0-3-.7-3.9-2 .1 2.2.8 4 2.4 5.2h-7c1.6-1.2 2.3-3 2.4-5.2-.9 1.3-2.3 2-3.9 2-2.5 0-4.5-1.9-4.5-4.6C2.5 10 8 7 12 2Z"/>',
    C: '<circle cx="12" cy="6.8" r="4.7"/><circle cx="6.7" cy="13.5" r="4.7"/><circle cx="17.3" cy="13.5" r="4.7"/><path d="M10 9h4c-.3 6 .6 11 2.6 13H7.4C9.400 20 10.300 15 10 9Z"/>',
    J: '<path d="M4 17.500C3 12 1.500 9.500 1.800 7c2.700.2 4.700 1.400 6 3.600C8.300 7 9.800 4.400 12 2.800c2.200 1.600 3.700 4.200 4.200 7.800 1.300-2.200 3.300-3.400 6-3.600.3 2.500-1.200 5-2.200 10.500Z"/><path d="M4.300 19h15.400v2.500H4.300Z"/><circle cx="2" cy="6" r="1.700"/><circle cx="22" cy="6" r="1.700"/><circle cx="12" cy="2.200" r="1.700"/>',
  };
  const suit = (s) => svg(SUITS[s]);

  const line = (d) => svg(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`);
  const ICONS = {
    friends: line("M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2.500 19.500c.4-3.600 3-5.300 6.500-5.300s6.100 1.700 6.500 5.300M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14.700c2 .8 3.200 2.400 3.500 4.800"),
    home: line("M4 11l8-7 8 7v9h-5v-6H9v6H4Z"),
    shop: line("M5 8h14l1 12H4ZM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500"),
    profile: line("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.500 20.500c.5-4 3.500-6 7.500-6s7 2 7.500 6"),
    say: line("M4 5h16v11h-8l-5 4v-4H4ZM8.500 10.500h.1M12 10.500h.1M15.500 10.500h.1"),
    more: line("M5 7h14M5 12h14M5 17h14"),
    share: line("M12 15V4M8 7.500 12 3.500l4 4M5 12v8h14v-8"),
    lock: line("M6 11h12v9H6ZM8.500 11V8a3.500 3.500 0 0 1 7 0v3"),
    back: line("M15 5l-7 7 7 7"),
    options: line("M4 7h9M19 7h1M4 17h1M11 17h9M16 4.500v5M8 14.500v5"),
    rules: line("M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3ZM9 9h6M9 13h6"),
    sound: line("M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM16 9a4.500 4.500 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"),
    mute: line("M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM16 9.500l5 5M21 9.500l-5 5"),
  };

  // Faces. The white felt cap is the plis.
  const FACES = [
    { bg: "#d9a441", skin: "#e9b58d", hair: "#3a2a20", shirt: "#8f1d2a", cap: true, tash: true },
    { bg: "#c9505a", skin: "#f0c3a0", hair: "#5b2f1b", shirt: "#f3ead7", long: true },
    { bg: "#4f86a6", skin: "#dba37a", hair: "#1f1a18", shirt: "#26333d", beard: true },
    { bg: "#6c9a6b", skin: "#f0c3a0", hair: "#c9c4bb", shirt: "#3a3f46", cap: true, tash: true, old: true },
    { bg: "#e2c48d", skin: "#c98f66", hair: "#241a16", shirt: "#1d6a63", long: true, scarf: "#b3202f" },
    { bg: "#8d6fa8", skin: "#e9b58d", hair: "#8a5a2b", shirt: "#e5b83f", short: true },
    { bg: "#d98254", skin: "#f3cfb2", hair: "#1f1a18", shirt: "#4a3b78", long: true, glasses: true },
    { bg: "#7d8b94", skin: "#dba37a", hair: "#4a3325", shirt: "#b3202f", short: true, glasses: true, beard: true },
    { bg: "#a8442f", skin: "#ecc4a4", hair: "#d9d5cd", shirt: "#201c1c", long: true, scarf: "#f7f3ea", old: true },
    { bg: "#2f6f63", skin: "#dba37a", hair: "#1f1a18", shirt: "#f0e6d0", short: true, sun: true, tash: true },
    { bg: "#e0b23c", skin: "#b87a52", hair: "#16110f", shirt: "#7a1f2c", curls: true },
    { bg: "#23202b", skin: "#e9b58d", hair: "#3a2a20", shirt: "#a51d2b", cap: true, beard: true, sash: true },
    { bg: "#3f6fb5", skin: "#e9b58d", hair: "#2a1f19", shirt: "#f2f2ef", short: true, buds: true },
    { bg: "#e58f8a", skin: "#f0c3a0", hair: "#3b2318", shirt: "#2c3e50", long: true, bun: true },
    { bg: "#57a08a", skin: "#dba37a", hair: "#1f1a18", shirt: "#e0702f", short: true, visor: "#1d2733" },
    { bg: "#b79ad1", skin: "#f3cfb2", hair: "#b9773a", shirt: "#1f1f24", long: true, hoops: true },
  ];
  function face(i) {
    const f = FACES[i] || FACES[0];
    const p = [`<rect width="64" height="64" fill="${f.bg}"/>`];
    if (f.long) p.push(`<path d="M15 50V29a17 17 0 0 1 34 0v21Z" fill="${f.hair}"/>`);
    p.push(`<path d="M8 66c0-12 9-18 24-18s24 6 24 18Z" fill="${f.shirt}"/><path d="M26 40h12v9c-2 4-10 4-12 0Z" fill="${f.skin}" stroke="#0002" stroke-width="1"/>`);
    p.push(`<ellipse cx="32" cy="31" rx="12.500" ry="14.500" fill="${f.skin}"/>`);
    if (f.beard) p.push(`<path d="M19.500 31c1 3 3 4.500 5 4.500 3-2 12-2 15 0 2 0 4-1.500 5-4.500 1 10-5 17-12.500 17S18.500 41 19.500 31Z" fill="${f.hair}"/>`);
    if (f.short || f.beard) p.push(`<path d="M18.500 30C17 17 24 12.500 33 13c9 .5 14 6 12.500 17-1.500-5-3-7.500-5-9-6 2-13 1.500-17-.5-2.500 2-4 5-5 9.500Z" fill="${f.hair}"/>`);
    if (f.long) p.push(`<path d="M19 30c0-10 5-15 13-15s13 5 13 15c-3-3-6-6-8-9-4 5-11 7-18 9Z" fill="${f.hair}"/>`);
    if (f.curls) p.push(`<g fill="${f.hair}"><circle cx="21" cy="23" r="6"/><circle cx="26" cy="17" r="6.500"/><circle cx="34" cy="15.500" r="7"/><circle cx="42" cy="20" r="6.500"/><circle cx="45" cy="27" r="4.500"/><circle cx="19" cy="29" r="4"/></g>`);
    if (f.bun) p.push(`<circle cx="32" cy="10" r="7" fill="${f.hair}"/>`);
    if (f.visor) p.push(`<path d="M18.500 25C18 14 24 9.500 32 9.500S46 14 45.500 25c-8-3-19-3-27 0Z" fill="${f.visor}"/><path d="M19 24.500c8-3.500 22-3.500 31 1.500-8-1-22-1.500-31-1.500Z" fill="#0b1016"/>`);
    if (f.buds) p.push('<path d="M17 31C15 13 49 13 47 31" fill="none" stroke="#14181d" stroke-width="2.600"/><rect x="15" y="27" width="5.500" height="10" rx="2.700" fill="#14181d"/><rect x="43.500" y="27" width="5.500" height="10" rx="2.700" fill="#14181d"/>');
    if (f.hoops) p.push('<g fill="none" stroke="#e0a52e" stroke-width="1.600"><circle cx="19.500" cy="39" r="3"/><circle cx="44.500" cy="39" r="3"/></g>');
    if (f.scarf) p.push(`<path d="M17.500 27C17 15 24 11 32 11s15 4 14.500 16c-4-6-9-8-14.500-8s-10.500 2-14.500 8Z" fill="${f.scarf}"/>`);
    if (f.cap) p.push(`<path d="M19 27v6M45 27v6" stroke="${f.hair}" stroke-width="3"/><path d="M18 25C17 13 23 8 32 8s15 5 14 17c-8-3.500-20-3.500-28 0Z" fill="#fbf8f0"/><path d="M18 25c8-3.500 20-3.500 28 0" fill="none" stroke="#d8d0bf" stroke-width="1.500"/>`);
    p.push('<g fill="#231a15"><circle cx="27" cy="30.500" r="1.500"/><circle cx="37" cy="30.500" r="1.500"/></g>');
    p.push(`<path d="M24 27.300q3-1.700 5.500 0M34.500 27.300q3-1.700 5.500 0" fill="none" stroke="${f.hair}" stroke-width="1.700" stroke-linecap="round"/>`);
    if (f.glasses) p.push('<g fill="#fff3" stroke="#231a15" stroke-width="1.400"><circle cx="26.800" cy="30.500" r="4"/><circle cx="37.200" cy="30.500" r="4"/><path d="M30.800 30.500h2.400"/></g>');
    if (f.tash) p.push(`<path d="M32 36.500c-2-2-7-1.500-9.500 2.500 4 1 7.500.5 9.500-1 2 1.500 5.500 2 9.500 1-2.500-4-7.500-4.500-9.500-2.500Z" fill="${f.hair}"/>`);
    p.push(`<path d="M28.500 ${f.tash ? 41 : 39}q3.500 2.500 7 0" fill="none" stroke="${f.beard ? "#f0c9b0" : "#8d3b32"}" stroke-width="1.600" stroke-linecap="round"/>`);
    if (f.sun) p.push('<path d="M21.500 27.500h9v4a4 4 0 0 1-9 0ZM33.500 27.500h9v4a4 4 0 0 1-9 0ZM30 28.500h4" fill="#171310" stroke="#171310" stroke-width="1.200"/>');
    if (f.sash) p.push('<path d="M14 54 40 66h-9L10 57Z" fill="#e0a52e"/>');
    if (f.old) p.push('<path d="M22 34q1 1.500 2.500 2M42 34q-1 1.500-2.500 2" fill="none" stroke="#0003" stroke-width="1"/>');
    return svg(p.join(""), 64, "face");
  }

  // Stepped diamonds, like on a woven qilim. One 16 by 16 tile that repeats.
  const BACKS = {
    red: { r: "#a51d2b", k: "#1b1512", i: "#f4ead4", g: "#e0a52e" },
    blue: { r: "#1f4e79", k: "#10202f", i: "#eef1ea", g: "#d9503f" },
    green: { r: "#1f6a4a", k: "#0f2a20", i: "#f4ead4", g: "#e0a52e" },
    black: { r: "#2a2422", k: "#a51d2b", i: "#e9dcc0", g: "#e0a52e" },
    sea: { r: "#1f7f86", k: "#0d3b45", i: "#f6efdc", g: "#e2725b" },
    plum: { r: "#5b2a5e", k: "#24102a", i: "#f3e3d3", g: "#e39a3b" },
    gold: { r: "#d39a2b", k: "#3a2410", i: "#fff6dc", g: "#a51d2b" },
    crown: { r: "#14110f", k: "#d8a437", i: "#f4ead4", g: "#a51d2b", square: true },
  };
  const STEPS = " gkiirrkrrikrkgg";
  function weave(name) {
    const colours = BACKS[name] || BACKS.red;
    const rows = [];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const dx = Math.abs(x - 7.5), dy = Math.abs(y - 7.5);
      // The crown pattern uses squares inside diamonds.
      const key = colours.square ? (dx + dy < 4 ? "g" : Math.max(dx, dy) === 4.5 ? "k" : dx + dy === 11 ? "i" : dx + dy > 13 ? "k" : "r") : STEPS[dx + dy];
      if (key !== "r") rows.push(`<path fill="${colours[key]}" d="M${x} ${y}h1v1h-1z"/>`);
    }
    const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="${colours.r}" d="M0 0h16v16H0z"/>${rows.join("")}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(tile)}")`;
  }

  const coin = svg('<circle cx="12" cy="12" r="11" fill="#b87d17"/><circle cx="12" cy="11.300" r="10" fill="#ffd86b"/><path d="M12 5l5 6.300-5 6.300-5-6.300Z" fill="#a51d2b"/>', 24, "coin");

  return { coin, suit, face, weave, ICONS, faces: FACES.length, backs: Object.keys(BACKS) };
})();
