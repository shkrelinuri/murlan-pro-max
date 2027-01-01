// Copies the page into the app and adds the script that connects it to the phone.
const fs = require("node:fs");
const path = require("node:path");
const from = path.join(__dirname, "../web"), to = path.join(__dirname, "www");
fs.rmSync(to, { recursive: true, force: true });
fs.cpSync(from, to, { recursive: true, filter: (file) => !/[\\/](test|sw\.js|manifest\.webmanifest)$/.test(file) });
fs.copyFileSync(path.join(__dirname, "node_modules/@capacitor/core/dist/capacitor.js"), path.join(to, "js/capacitor.js"));
const page = path.join(to, "index.html");
const html = fs.readFileSync(page, "utf8").replace(/ *<link rel="manifest".*\n/, "").replace('<script src="js/config.js"></script>', '<script src="js/capacitor.js"></script>\n  <script src="js/config.js"></script>');
if (!html.includes("js/capacitor.js")) throw new Error("index.html has changed: capacitor.js was not added");
fs.writeFileSync(page, html);
// The version shown in the app comes from package.json.
const config = path.join(to, "js/config.js");
fs.writeFileSync(config, fs.readFileSync(config, "utf8").replace(/version: "[^"]*"/, `version: "${require("./package.json").version}"`));
