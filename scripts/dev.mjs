// Starts the shop API and the website together. Extra arguments go to Vite.
import { spawn } from "node:child_process";

const run = (args) => spawn(process.execPath, args, { stdio: "inherit" });
const children = [
  run(["--env-file-if-exists=.env", "--watch", "server/index.js"]),
  run(["node_modules/vite/bin/vite.js", ...process.argv.slice(2)]),
];
const stop = () => children.forEach((child) => child.kill());
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
children[1].on("exit", (code) => {
  stop();
  process.exit(code ?? 0);
});
